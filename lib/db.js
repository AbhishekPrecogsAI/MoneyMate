import * as SQLite from 'expo-sqlite';
import { CONFIG } from '../constants/config';
import { DEFAULT_CATEGORIES } from '../constants/categories';

let _db = null;

export const getDB = async () => {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync(CONFIG.DB_NAME);
  return _db;
};

export const initDB = async () => {
  const db = await getDB();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      type TEXT NOT NULL,
      is_default INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category_id INTEGER,
      note TEXT,
      date TEXT NOT NULL,
      receipt_uri TEXT,
      is_recurring INTEGER DEFAULT 0,
      recur_type TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      month TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (category_id, month),
      FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tx_date ON transactions (date);
    CREATE INDEX IF NOT EXISTS idx_tx_category ON transactions (category_id);
    CREATE INDEX IF NOT EXISTS idx_tx_type ON transactions (type);
    CREATE INDEX IF NOT EXISTS idx_budget_month ON budgets (month);
  `);

  await seedDefaults();
};

const DEFAULT_SETTINGS = [
  ['user_name', ''],
  ['currency', 'INR'],
  ['monthly_income', '0'],
  ['pin', ''],
  ['biometric_enabled', 'false'],
  ['drive_connected', 'false'],
  ['last_backup_at', ''],
  ['onboarding_done', 'false'],
  ['tour_done', 'false'],
  ['theme', 'light'],
  ['auto_backup_enabled', 'true'],
];

const seedDefaults = async () => {
  const db = await getDB();

  for (const [key, value] of DEFAULT_SETTINGS) {
    await db.runAsync(
      'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
      [key, value]
    );
  }

  const row = await db.getFirstAsync('SELECT COUNT(*) AS c FROM categories');
  if ((row?.c ?? 0) === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await db.runAsync(
        'INSERT INTO categories (id, name, icon, color, type, is_default) VALUES (?, ?, ?, ?, ?, 1)',
        [cat.id, cat.name, cat.icon, cat.color, cat.type]
      );
    }
  }
};

// --- Settings ---

export const getSetting = async (key) => {
  const db = await getDB();
  const row = await db.getFirstAsync(
    'SELECT value FROM settings WHERE key = ?',
    [key]
  );
  return row?.value ?? null;
};

export const setSetting = async (key, value) => {
  const db = await getDB();
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, String(value)]
  );
};

export const getAllSettings = async () => {
  const db = await getDB();
  const rows = await db.getAllAsync('SELECT key, value FROM settings');
  return rows.reduce((acc, r) => {
    acc[r.key] = r.value;
    return acc;
  }, {});
};

// --- Categories ---

export const getAllCategories = async () => {
  const db = await getDB();
  return db.getAllAsync('SELECT * FROM categories ORDER BY is_default DESC, id ASC');
};

export const insertCategory = async ({ name, icon, color, type }) => {
  const db = await getDB();
  const res = await db.runAsync(
    'INSERT INTO categories (name, icon, color, type, is_default) VALUES (?, ?, ?, ?, 0)',
    [name, icon, color, type]
  );
  return res.lastInsertRowId;
};

export const deleteCategory = async (id) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM categories WHERE id = ? AND is_default = 0', [id]);
};

// --- Transactions ---

export const getAllTransactions = async () => {
  const db = await getDB();
  return db.getAllAsync(`
    SELECT t.*, c.name AS category_name, c.icon AS category_icon, c.color AS category_color
    FROM transactions t
    LEFT JOIN categories c ON c.id = t.category_id
    ORDER BY t.date DESC, t.id DESC
  `);
};

export const getTransactionById = async (id) => {
  const db = await getDB();
  return db.getFirstAsync(
    `SELECT t.*, c.name AS category_name, c.icon AS category_icon, c.color AS category_color
     FROM transactions t
     LEFT JOIN categories c ON c.id = t.category_id
     WHERE t.id = ?`,
    [id]
  );
};

export const getTransactionsByMonth = async (yyyymm) => {
  const db = await getDB();
  return db.getAllAsync(
    `SELECT t.*, c.name AS category_name, c.icon AS category_icon, c.color AS category_color
     FROM transactions t
     LEFT JOIN categories c ON c.id = t.category_id
     WHERE substr(t.date, 1, 7) = ?
     ORDER BY t.date DESC, t.id DESC`,
    [yyyymm]
  );
};

export const insertTransaction = async (tx) => {
  const db = await getDB();
  const res = await db.runAsync(
    `INSERT INTO transactions
     (type, amount, category_id, note, date, receipt_uri, is_recurring, recur_type)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tx.type,
      tx.amount,
      tx.category_id ?? null,
      tx.note ?? null,
      tx.date,
      tx.receipt_uri ?? null,
      tx.is_recurring ? 1 : 0,
      tx.recur_type ?? null,
    ]
  );
  return res.lastInsertRowId;
};

export const updateTransaction = async (tx) => {
  const db = await getDB();
  await db.runAsync(
    `UPDATE transactions
     SET type = ?, amount = ?, category_id = ?, note = ?, date = ?, receipt_uri = ?, is_recurring = ?, recur_type = ?
     WHERE id = ?`,
    [
      tx.type,
      tx.amount,
      tx.category_id ?? null,
      tx.note ?? null,
      tx.date,
      tx.receipt_uri ?? null,
      tx.is_recurring ? 1 : 0,
      tx.recur_type ?? null,
      tx.id,
    ]
  );
};

export const deleteTransaction = async (id) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
};

// --- Budgets ---

export const getBudgetsByMonth = async (yyyymm) => {
  const db = await getDB();
  return db.getAllAsync(
    `SELECT b.*, c.name AS category_name, c.icon AS category_icon, c.color AS category_color
     FROM budgets b
     INNER JOIN categories c ON c.id = b.category_id
     WHERE b.month = ?
     ORDER BY c.name ASC`,
    [yyyymm]
  );
};

export const upsertBudget = async ({ category_id, amount, month }) => {
  const db = await getDB();
  await db.runAsync(
    `INSERT INTO budgets (category_id, amount, month) VALUES (?, ?, ?)
     ON CONFLICT(category_id, month) DO UPDATE SET amount = excluded.amount`,
    [category_id, amount, month]
  );
};

export const deleteBudget = async (id) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM budgets WHERE id = ?', [id]);
};

export const getCategorySpending = async (categoryId, yyyymm) => {
  const db = await getDB();
  const row = await db.getFirstAsync(
    `SELECT COALESCE(SUM(amount), 0) AS spent
     FROM transactions
     WHERE category_id = ?
       AND type = 'expense'
       AND substr(date, 1, 7) = ?`,
    [categoryId, yyyymm]
  );
  return row?.spent ?? 0;
};

// --- Bulk / maintenance ---

export const clearAllData = async () => {
  const db = await getDB();
  await db.execAsync(`
    DELETE FROM transactions;
    DELETE FROM budgets;
    DELETE FROM categories;
    DELETE FROM settings;
  `);
  await seedDefaults();
};

export const bulkInsertTransactions = async (txs) => {
  const db = await getDB();
  await db.withTransactionAsync(async () => {
    for (const tx of txs) {
      await db.runAsync(
        `INSERT INTO transactions
         (type, amount, category_id, note, date, receipt_uri, is_recurring, recur_type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tx.type,
          tx.amount,
          tx.category_id ?? null,
          tx.note ?? null,
          tx.date,
          tx.receipt_uri ?? null,
          tx.is_recurring ? 1 : 0,
          tx.recur_type ?? null,
        ]
      );
    }
  });
};

export const exportAllData = async () => {
  const db = await getDB();
  const [transactions, budgets, categories, settings] = await Promise.all([
    db.getAllAsync('SELECT * FROM transactions'),
    db.getAllAsync('SELECT * FROM budgets'),
    db.getAllAsync('SELECT * FROM categories'),
    db.getAllAsync('SELECT key, value FROM settings'),
  ]);
  return {
    transactions,
    budgets,
    categories,
    settings: settings.reduce((acc, r) => {
      acc[r.key] = r.value;
      return acc;
    }, {}),
  };
};
