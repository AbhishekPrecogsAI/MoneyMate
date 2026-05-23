import Papa from 'papaparse';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

const filename = (prefix) => {
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
  return `${prefix}-${stamp}.csv`;
};

export const exportTransactionsCSV = async (transactions) => {
  const rows = transactions.map((t) => ({
    date: t.date.slice(0, 10),
    type: t.type,
    category: t.category_name ?? '',
    amount: t.amount,
    note: t.note ?? '',
  }));
  const csv = Papa.unparse(rows, { columns: ['date', 'type', 'category', 'amount', 'note'] });

  const path = FileSystem.cacheDirectory + filename('moneymate-transactions');
  await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(path, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' });
  }
  return path;
};
