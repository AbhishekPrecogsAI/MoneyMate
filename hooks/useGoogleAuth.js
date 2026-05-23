import { useEffect, useRef } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import * as SecureStore from 'expo-secure-store';
import * as DB from '../lib/db';
import { CONFIG } from '../constants/config';

WebBrowser.maybeCompleteAuthSession();

const TOKEN_KEY = 'gdrive_tokens';
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const saveTokens = (tokens) =>
  SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify(tokens));

export const useGoogleAuth = () => {
  const pending = useRef(null);

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: CONFIG.GOOGLE_CLIENT_ID_ANDROID,
    iosClientId: CONFIG.GOOGLE_CLIENT_ID_IOS,
    webClientId: CONFIG.GOOGLE_CLIENT_ID_WEB,
    scopes: SCOPES,
  });

  useEffect(() => {
    if (!response || !pending.current) return;
    (async () => {
      try {
        if (response.type === 'success' && response.authentication) {
          const a = response.authentication;
          const tokens = {
            accessToken: a.accessToken,
            refreshToken: a.refreshToken ?? null,
            expiresAt: Date.now() + (a.expiresIn ?? 3600) * 1000,
            tokenType: a.tokenType ?? 'Bearer',
          };
          await saveTokens(tokens);
          await DB.setSetting('drive_connected', 'true');
          pending.current.resolve(tokens);
        } else if (response.type === 'cancel' || response.type === 'dismiss') {
          pending.current.reject(new Error('Sign-in cancelled'));
        } else {
          pending.current.reject(
            new Error(response.error?.message ?? 'Sign-in failed')
          );
        }
      } finally {
        pending.current = null;
      }
    })();
  }, [response]);

  const signIn = async () => {
    const id = CONFIG.GOOGLE_CLIENT_ID_ANDROID;
    if (!id || id.startsWith('YOUR_')) {
      throw new Error('Set GOOGLE_CLIENT_ID_ANDROID in constants/config.js.');
    }
    if (!request) {
      throw new Error('Google auth not ready yet, try again.');
    }
    return new Promise((resolve, reject) => {
      pending.current = { resolve, reject };
      promptAsync().catch((e) => {
        pending.current = null;
        reject(e);
      });
    });
  };

  return { signIn, ready: !!request };
};
