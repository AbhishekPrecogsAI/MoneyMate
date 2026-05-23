import Papa from 'papaparse';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as DB from './db';

const VALID_TYPES = new Set(['income', 'expense', 'transfer']);

export const pickCSVFile = async () => {
  const res = await DocumentPicker.getDocumentAsync({
    type: 'text/comma-separated-values',
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (res.canceled) return null;
  const file = res.assets?.[0];
  if (!file) return null;
  return file;
};

export const parseCSVFile = async (file) => {
  const content = await FileSystem.readAsStringAsync(file.uri, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  const parsed = Papa.parse(content, { header: true, skipEmptyLines: true });
  const rows = (parsed.data ?? []).map((r) => ({
    date: String(r.date ?? r.Date ?? '').trim(),
    type: String(r.type ?? r.Type ?? '').trim().toLowerCase(),
    category: String(r.category ?? r.Category ?? '').trim(),
    amount: Number(r.amount ?? r.Amount ?? 0),
    note: r.note ?? r.Note ?? '',
  }));

  const valid = [];
  const errors = [];
  rows.forEach((r, i) => {
    if (!r.date || isNaN(Date.parse(r.date))) {
      errors.push(`Row ${i + 2}: invalid date "${r.date}"`);
      return;
    }
    if (!VALID_TYPES.has(r.type)) {
      errors.push(`Row ${i + 2}: invalid type "${r.type}"`);
      return;
    }
    if (!r.amount || isNaN(r.amount) || r.amount <= 0) {
      errors.push(`Row ${i + 2}: invalid amount`);
      return;
    }
    valid.push(r);
  });

  return { valid, errors, total: rows.length };
};

export const importTransactions = async (rows) => {
  const categories = await DB.getAllCategories();
  const byName = new Map(categories.map((c) => [c.name.toLowerCase(), c]));

  const toInsert = [];
  for (const r of rows) {
    const cat = byName.get(r.category.toLowerCase());
    toInsert.push({
      type: r.type,
      amount: r.amount,
      category_id: cat?.id ?? null,
      note: r.note || null,
      date: new Date(r.date).toISOString(),
      receipt_uri: null,
      is_recurring: false,
      recur_type: null,
    });
  }
  await DB.bulkInsertTransactions(toInsert);
  return toInsert.length;
};
