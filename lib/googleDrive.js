import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import * as DB from './db';
import { CONFIG } from '../constants/config';

WebBrowser.maybeCompleteAuthSession();

const TOKEN_KEY = 'gdrive_tokens';
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];
const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

const getClientId = () => {
  if (Platform.OS === 'ios') return CONFIG.GOOGLE_CLIENT_ID_IOS;
  if (Platform.OS === 'android') return CONFIG.GOOGLE_CLIENT_ID_ANDROID;
  return CONFIG.GOOGLE_CLIENT_ID_WEB;
};

const saveTokens = (tokens) =>
  SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify(tokens));

const readTokens = async () => {
  const raw = await SecureStore.getItemAsync(TOKEN_KEY);
  return raw ? JSON.parse(raw) : null;
};

const clearTokens = () => SecureStore.deleteItemAsync(TOKEN_KEY);

const isExpired = (tokens) =>
  !tokens?.accessToken || !tokens?.expiresAt || Date.now() >= tokens.expiresAt - 60_000;

const refresh = async (refreshToken) => {
  const clientId = getClientId();
  const body = new URLSearchParams({
    client_id: clientId,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  }).toString();
  const res = await fetch(discovery.tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(`Refresh failed: ${res.status}`);
  const data = await res.json();
  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
    refreshToken: data.refresh_token ?? refreshToken,
    tokenType: data.token_type,
  };
};

export const signIn = async () => {
  const clientId = getClientId();
  if (!clientId || clientId.startsWith('YOUR_')) {
    throw new Error('Google client ID not configured. Edit constants/config.js.');
  }
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'moneymate' });
  const request = new AuthSession.AuthRequest({
    clientId,
    scopes: SCOPES,
    redirectUri,
    responseType: AuthSession.ResponseType.Code,
    usePKCE: true,
    extraParams: { access_type: 'offline', prompt: 'consent' },
  });
  const result = await request.promptAsync(discovery);
  if (result.type !== 'success') throw new Error('Sign-in cancelled');
  const tokenRes = await AuthSession.exchangeCodeAsync(
    {
      clientId,
      code: result.params.code,
      redirectUri,
      extraParams: { code_verifier: request.codeVerifier },
    },
    discovery
  );
  const tokens = {
    accessToken: tokenRes.accessToken,
    refreshToken: tokenRes.refreshToken,
    expiresAt: Date.now() + (tokenRes.expiresIn ?? 3600) * 1000,
    tokenType: tokenRes.tokenType,
  };
  await saveTokens(tokens);
  await DB.setSetting('drive_connected', 'true');
  return tokens;
};

export const signOut = async () => {
  await clearTokens();
  await DB.setSetting('drive_connected', 'false');
};

export const getAccessToken = async () => {
  const tokens = await readTokens();
  if (!tokens) return null;
  if (!isExpired(tokens)) return tokens.accessToken;
  if (!tokens.refreshToken) return null;
  const fresh = await refresh(tokens.refreshToken);
  await saveTokens(fresh);
  return fresh.accessToken;
};

const driveFetch = async (path, opts = {}) => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not connected to Google Drive');
  const res = await fetch(`${DRIVE_API}${path}`, {
    ...opts,
    headers: { Authorization: `Bearer ${token}`, ...(opts.headers ?? {}) },
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Drive error ${res.status}: ${txt}`);
  }
  return res;
};

const findFile = async (name) => {
  const q = encodeURIComponent(`name='${name}' and trashed=false`);
  const res = await driveFetch(`/files?q=${q}&fields=files(id,name,modifiedTime,size)&spaces=drive`);
  const data = await res.json();
  return data.files?.[0] ?? null;
};

export const checkBackupExists = async () => {
  const file = await findFile(CONFIG.DRIVE_BACKUP_FILENAME);
  if (!file) return { exists: false, fileId: null, modifiedTime: null, size: null };
  return { exists: true, fileId: file.id, modifiedTime: file.modifiedTime, size: file.size };
};

const buildBackupJSON = async () => {
  const data = await DB.exportAllData();
  return {
    meta: {
      version: 1,
      appVersion: CONFIG.APP_VERSION,
      backupDate: new Date().toISOString(),
      totalTransactions: data.transactions.length,
    },
    data,
  };
};

const multipartUpload = async (fileId, body, name) => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not connected to Google Drive');
  const boundary = `mm-${Date.now()}`;
  const metadata = { name, mimeType: 'application/json' };
  const multipart =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json\r\n\r\n` +
    `${body}\r\n` +
    `--${boundary}--`;
  const url = fileId
    ? `${UPLOAD_API}/files/${fileId}?uploadType=multipart`
    : `${UPLOAD_API}/files?uploadType=multipart`;
  const res = await fetch(url, {
    method: fileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipart,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Upload failed ${res.status}: ${txt}`);
  }
  return res.json();
};

const rotateVersions = async () => {
  const v3 = await findFile('moneymate-backup-v3.json');
  if (v3) await driveFetch(`/files/${v3.id}`, { method: 'DELETE' });
  const v2 = await findFile('moneymate-backup-v2.json');
  if (v2) {
    await driveFetch(`/files/${v2.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'moneymate-backup-v3.json' }),
    });
  }
  const v1 = await findFile(CONFIG.DRIVE_BACKUP_FILENAME);
  if (v1) {
    await driveFetch(`/files/${v1.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'moneymate-backup-v2.json' }),
    });
  }
};

export const backupToDrive = async () => {
  const json = await buildBackupJSON();
  const body = JSON.stringify(json);
  await rotateVersions();
  const result = await multipartUpload(null, body, CONFIG.DRIVE_BACKUP_FILENAME);
  await DB.setSetting('last_backup_at', new Date().toISOString());
  return result;
};

export const restoreFromDrive = async () => {
  const existing = await checkBackupExists();
  if (!existing.exists) throw new Error('No backup found in your Google Drive');
  const res = await driveFetch(`/files/${existing.fileId}?alt=media`);
  const text = await res.text();
  const parsed = JSON.parse(text);
  if (!parsed?.meta || !parsed?.data) throw new Error('Backup file is malformed');
  return parsed;
};

export const confirmRestore = async (backup) => {
  const { transactions, budgets, categories, settings } = backup.data;
  await DB.clearAllData();

  const db = await DB.getDB();
  for (const c of categories ?? []) {
    await db.runAsync(
      'INSERT OR REPLACE INTO categories (id, name, icon, color, type, is_default) VALUES (?, ?, ?, ?, ?, ?)',
      [c.id, c.name, c.icon, c.color, c.type, c.is_default ?? 0]
    );
  }
  for (const t of transactions ?? []) {
    await db.runAsync(
      `INSERT INTO transactions (id, type, amount, category_id, note, date, receipt_uri, is_recurring, recur_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        t.id,
        t.type,
        t.amount,
        t.category_id ?? null,
        t.note ?? null,
        t.date,
        t.receipt_uri ?? null,
        t.is_recurring ?? 0,
        t.recur_type ?? null,
      ]
    );
  }
  for (const b of budgets ?? []) {
    await db.runAsync(
      'INSERT OR REPLACE INTO budgets (id, category_id, amount, month) VALUES (?, ?, ?, ?)',
      [b.id, b.category_id, b.amount, b.month]
    );
  }
  const skipKeys = new Set(['pin', 'biometric_enabled', 'onboarding_done', 'drive_connected']);
  for (const [k, v] of Object.entries(settings ?? {})) {
    if (skipKeys.has(k)) continue;
    await DB.setSetting(k, v);
  }
};
