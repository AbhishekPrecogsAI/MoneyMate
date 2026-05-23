# MoneyMate — AGENTS.md
> This file is for Claude Code. Read this fully before writing any code.
> All features, flows, tech stack, folder structure, and implementation details are defined here.

---

## Project Overview

**App Name:** MoneyMate
**Type:** Personal Finance Manager — React Native (Expo SDK 55)
**Language:** JavaScript (no TypeScript)
**Testing:** Expo Go (primary), Dev Build (for OAuth + notifications)
**Architecture:** Offline-first, no backend, Google Drive as cloud sync

---

## Tech Stack

| Layer | Package |
|---|---|
| Framework | React Native + Expo SDK 55 |
| Navigation | Expo Router (file-based) |
| Local Database | expo-sqlite |
| State Management | Zustand |
| Styling | NativeWind (Tailwind for RN) |
| Charts | react-native-gifted-charts |
| Google OAuth | expo-auth-session + expo-web-browser |
| Secure Storage | expo-secure-store |
| File System | expo-file-system |
| Document Picker | expo-document-picker |
| Sharing | expo-sharing |
| PDF Export | react-native-html-to-pdf |
| CSV Parse | papaparse |
| Biometric/PIN | expo-local-authentication |
| Notifications | expo-notifications |
| Background Tasks | expo-task-manager + expo-background-fetch |
| Device Info | expo-device |
| Icons | @expo/vector-icons (Ionicons) |

---

## Project Init Command

```bash
npx create-expo-app@latest MoneyMate --template blank
cd MoneyMate
```

---

## Folder Structure

```
MoneyMate/
│
├── app/                          # Expo Router screens
│   ├── _layout.js                # Root layout (fonts, safe area, zustand init)
│   ├── index.js                  # Redirect to /dashboard
│   ├── onboarding/
│   │   ├── _layout.js
│   │   ├── welcome.js            # Step 1 - App intro
│   │   ├── setup.js              # Step 2 - Name, currency, income
│   │   ├── security.js           # Step 3 - PIN or biometric
│   │   └── restore.js            # Step 4 - Restore from Drive option
│   ├── (tabs)/
│   │   ├── _layout.js            # Bottom tab navigator
│   │   ├── dashboard.js          # Home screen
│   │   ├── transactions.js       # All transactions list
│   │   ├── budgets.js            # Budget management
│   │   ├── reports.js            # Charts & analytics
│   │   └── settings.js           # App settings
│   ├── transaction/
│   │   ├── add.js                # Add new transaction
│   │   └── [id].js               # Transaction detail / edit
│   └── budget/
│       └── set.js                # Set/edit budget for category
│
├── components/
│   ├── common/
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── EmptyState.jsx
│   │   ├── LoadingSpinner.jsx
│   │   └── ConfirmModal.jsx
│   ├── dashboard/
│   │   ├── SummaryCard.jsx       # Income / Expense / Savings cards
│   │   ├── DonutChart.jsx        # Category wise spending
│   │   ├── RecentTransactions.jsx
│   │   └── BudgetAlert.jsx       # Warning if budget >80%
│   ├── transaction/
│   │   ├── TransactionItem.jsx   # Single row in list
│   │   ├── TransactionForm.jsx   # Add/edit form
│   │   ├── CategoryPicker.jsx    # Icon + color category selector
│   │   └── FilterBar.jsx         # Search + filter + sort
│   ├── budget/
│   │   ├── BudgetCard.jsx        # Progress bar per category
│   │   └── BudgetForm.jsx
│   ├── reports/
│   │   ├── BarChart.jsx          # Day-wise spending
│   │   ├── PieChart.jsx          # Category breakdown
│   │   ├── LineChart.jsx         # Monthly trend
│   │   └── HeatMap.jsx           # Spending intensity calendar
│   └── settings/
│       ├── DriveSync.jsx         # Google Drive connect + sync status
│       ├── ExportOptions.jsx
│       └── ImportOptions.jsx
│
├── store/
│   ├── useTransactionStore.js    # Transactions CRUD + filters
│   ├── useBudgetStore.js         # Budgets CRUD
│   ├── useCategoryStore.js       # Default + custom categories
│   ├── useSettingsStore.js       # User prefs, currency, name
│   └── useDriveStore.js          # Drive connection, sync status, timestamps
│
├── lib/
│   ├── db.js                     # SQLite init + all query functions
│   ├── googleDrive.js            # OAuth, backup, restore, file ops
│   ├── exportCSV.js              # CSV generation using papaparse
│   ├── exportPDF.js              # PDF generation using html-to-pdf
│   ├── importCSV.js              # CSV parsing + validation + bulk insert
│   ├── notifications.js          # Schedule + cancel local notifications
│   ├── backgroundSync.js         # Auto backup task registration
│   └── encryption.js             # AES encrypt/decrypt JSON (optional)
│
├── hooks/
│   ├── useTransactions.js        # Fetch + filter transactions from SQLite
│   ├── useBudgets.js             # Fetch budgets with spending % 
│   ├── useAutoBackup.js          # AppState listener for auto backup
│   ├── useBiometric.js           # PIN / biometric lock logic
│   └── useCurrency.js            # Format amounts per selected currency
│
├── constants/
│   ├── categories.js             # Default categories with icons + colors
│   ├── currencies.js             # Currency list with symbols
│   ├── colors.js                 # App color palette
│   └── config.js                 # App version, Drive file names, etc.
│
├── assets/
│   ├── fonts/
│   └── images/
│
├── app.json
├── babel.config.js
├── tailwind.config.js
└── package.json
```

---

## SQLite Database Schema

### File: `lib/db.js`

```
Tables:

1. transactions
   - id           INTEGER PRIMARY KEY AUTOINCREMENT
   - type         TEXT NOT NULL  -- 'income' | 'expense' | 'transfer'
   - amount       REAL NOT NULL
   - category_id  INTEGER
   - note         TEXT
   - date         TEXT NOT NULL  -- ISO string
   - receipt_uri  TEXT           -- local file path of photo
   - is_recurring INTEGER DEFAULT 0  -- 0 | 1
   - recur_type   TEXT           -- 'daily' | 'weekly' | 'monthly'
   - created_at   TEXT DEFAULT CURRENT_TIMESTAMP

2. budgets
   - id           INTEGER PRIMARY KEY AUTOINCREMENT
   - category_id  INTEGER NOT NULL
   - amount       REAL NOT NULL
   - month        TEXT NOT NULL  -- format: 'YYYY-MM'
   - created_at   TEXT DEFAULT CURRENT_TIMESTAMP

3. categories
   - id           INTEGER PRIMARY KEY AUTOINCREMENT
   - name         TEXT NOT NULL
   - icon         TEXT NOT NULL  -- Ionicons name
   - color        TEXT NOT NULL  -- hex color
   - type         TEXT NOT NULL  -- 'income' | 'expense' | 'both'
   - is_default   INTEGER DEFAULT 0
   - created_at   TEXT DEFAULT CURRENT_TIMESTAMP

4. settings
   - key          TEXT PRIMARY KEY
   - value        TEXT NOT NULL

   -- Default rows:
   -- ('user_name', '')
   -- ('currency', 'INR')
   -- ('monthly_income', '0')
   -- ('pin', '')                   -- hashed
   -- ('biometric_enabled', 'false')
   -- ('drive_connected', 'false')
   -- ('last_backup_at', '')
   -- ('onboarding_done', 'false')
   -- ('theme', 'light')
```

---

## Feature 1 — Onboarding

### Screens: `app/onboarding/`

**Flow:**
1. `welcome.js` — App logo, tagline, "Get Started" button
2. `setup.js` — Input: Your Name, Select Currency (dropdown), Monthly Income (optional)
3. `security.js` — Choose: PIN (4-digit) or Biometric or Skip
4. `restore.js` — "Did you use MoneyMate before?" → Yes → Google login → Restore | No → Continue

**Logic:**
- On app start, check `settings` table for `onboarding_done = 'true'`
- If false → redirect to `/onboarding/welcome`
- If true → redirect to `/(tabs)/dashboard`
- After onboarding completes → set `onboarding_done = 'true'` in DB

---

## Feature 2 — Dashboard

### Screen: `app/(tabs)/dashboard.js`

**What to show:**
- Header: "Good morning, {name} 👋" + current month name
- Summary Row: 3 cards — Total Income | Total Expense | Net Savings
- Donut Chart: Category-wise spending breakdown (this month)
- Budget Alerts: Cards for any category that crossed 80% budget
- Recent Transactions: Last 5 transactions with category icon, amount, date
- FAB Button (+): Navigate to `/transaction/add`

**Data logic:**
- On mount: fetch this month's transactions from SQLite
- Calculate totals in JS, pass to chart components
- Refresh on `useFocusEffect` every time screen comes to focus

---

## Feature 3 — Add / Edit Transaction

### Screen: `app/transaction/add.js` and `app/transaction/[id].js`

**Form Fields:**
- Type selector: Income / Expense / Transfer (segmented control)
- Amount: numeric keyboard, large input
- Category: horizontal scroll picker with icon + color
- Date: date picker (default today)
- Note: optional text input
- Receipt: optional camera/gallery photo attach
- Recurring toggle: if ON → show Daily / Weekly / Monthly options

**On Save:**
- Validate: amount > 0, category selected
- Insert into `transactions` table
- Update Zustand store
- Navigate back → dashboard auto-refreshes via useFocusEffect

**On Edit:**
- Pre-fill form with existing transaction data
- On save → UPDATE query
- Show delete button → confirm modal → DELETE query

---

## Feature 4 — Transactions List

### Screen: `app/(tabs)/transactions.js`

**UI:**
- Search bar at top
- Filter chips: All | Income | Expense | Transfer
- Sort dropdown: Date (newest) | Date (oldest) | Amount (high) | Amount (low)
- Grouped by date (section list — "Today", "Yesterday", "23 May 2025")
- Each row: category icon, name, note preview, amount (green/red), time

**Logic:**
- All data from Zustand store (loaded from SQLite on app start)
- Search filters by note + category name
- Filter chips filter by type
- Tap row → navigate to `/transaction/[id]`

---

## Feature 5 — Budgets

### Screen: `app/(tabs)/budgets.js`

**UI:**
- Month selector at top (< May 2025 >)
- Cards for each expense category:
  - Category icon + name
  - "₹3,200 / ₹5,000 spent"
  - Progress bar: green (0-60%) → yellow (60-80%) → red (80-100%)
  - "⚠️ Over budget" badge if exceeded
- "+ Set Budget" button for categories with no budget set

**Logic:**
- Fetch budgets for selected month from SQLite
- Join with transactions to calculate spent amount per category
- Budget stored per category per month (format: 'YYYY-MM')

**Notifications:**
- When any new transaction is added, check: spent/budget >= 0.8
- If yes → schedule local notification: "⚠️ Food budget is 85% used this month"

---

## Feature 6 — Reports & Analytics

### Screen: `app/(tabs)/reports.js`

**Timeframe selector:** This Week | This Month | Last 3 Months | Custom Range

**Charts:**

1. **Bar Chart** — Day-wise spending for selected period
   - X axis: dates, Y axis: amount
   - Tap bar → show amount tooltip

2. **Pie/Donut Chart** — Category-wise breakdown
   - Colored segments per category
   - Legend below chart

3. **Line Chart** — Monthly spending trend (last 6 months)
   - Compare income vs expense lines

4. **Heatmap** — Calendar view, darker = more spending
   - Similar to GitHub contribution graph

**Export Button:**
- Bottom of screen → "Export Report"
- Opens bottom sheet: CSV | PDF options

---

## Feature 7 — Export

### File: `lib/exportCSV.js`

```
Steps:
1. Fetch transactions from SQLite for selected date range
2. Map to flat object array:
   { date, type, category, amount, note }
3. Use papaparse to convert to CSV string
4. Write to expo-file-system cache directory
5. Use expo-sharing to open native share sheet
```

### File: `lib/exportPDF.js`

```
Steps:
1. Build HTML string with inline CSS (table layout)
2. Include: summary totals, transactions table, month name
3. Use react-native-html-to-pdf to convert HTML → PDF
4. Save to cache directory
5. Open with expo-sharing
```

---

## Feature 8 — Import (CSV)

### File: `lib/importCSV.js`

**Expected CSV format:**
```
date,type,category,amount,note
2025-05-01,expense,Food,450,Lunch at office
2025-05-02,income,Salary,50000,May salary
```

**Steps:**
1. User taps "Import CSV" → expo-document-picker opens
2. User picks .csv file
3. papaparse reads + parses file
4. Validate each row: date valid, type valid, amount is number
5. Show preview modal: first 10 rows in table
6. Show: "245 transactions found. Import?"
7. User confirms → bulk INSERT into SQLite
8. Zustand store refresh
9. Success toast: "245 transactions imported"

---

## Feature 9 — Google Drive Sync

### File: `lib/googleDrive.js`

#### Setup Required (Google Cloud Console):
- Create project "MoneyMate"
- Enable Google Drive API
- Create OAuth 2.0 Client ID (Android + iOS)
- Store CLIENT_ID in constants/config.js

#### Functions to implement:

```javascript
signIn()
// expo-auth-session + expo-web-browser
// Scopes: ['https://www.googleapis.com/auth/drive.file']
// Save access_token + refresh_token to expo-secure-store

signOut()
// Clear tokens from secure store
// Update settings table: drive_connected = 'false'

getAccessToken()
// Read token from secure store
// Check expiry (tokens valid 1 hour)
// If expired → use refresh token to get new one silently
// Return valid access token

checkBackupExists()
// GET https://www.googleapis.com/drive/v3/files
// Query: name='moneymate-backup.json' AND trashed=false
// Returns: { exists: bool, fileId: string | null, modifiedTime: string }

backupToDrive()
// 1. Fetch all data from SQLite (transactions, budgets, categories, settings)
// 2. Build JSON:
//    {
//      meta: { version, appVersion, backupDate, totalTransactions },
//      data: { transactions[], budgets[], categories[], settings{} }
//    }
// 3. Get fresh access token
// 4. Check if backup file exists
// 5. If exists → PATCH (update) the file
//    PATCH https://www.googleapis.com/upload/drive/v3/files/{fileId}
// 6. If not → POST (create) new file
//    POST https://www.googleapis.com/upload/drive/v3/files
//    Metadata: { name: 'moneymate-backup.json', parents: [] }
// 7. Save last backup timestamp to settings table + SecureStore

restoreFromDrive()
// 1. Get access token
// 2. Find backup file → get fileId
// 3. Download content:
//    GET https://www.googleapis.com/drive/v3/files/{fileId}?alt=media
// 4. Parse JSON + validate schema
// 5. Return parsed data for preview

confirmRestore(backupData)
// 1. Show warning: "This will replace all local data"
// 2. On confirm:
//    - Clear all SQLite tables
//    - Bulk insert transactions, budgets, categories
//    - Restore settings (keep current PIN/biometric)
// 3. Reload Zustand stores
// 4. Navigate to dashboard
```

#### Drive File Strategy:
- Store in **My Drive** (not App Data) so it survives uninstall
- Folder: `My Drive/MoneyMate/moneymate-backup.json`
- Keep last 3 versions:
  - `moneymate-backup.json` (latest)
  - `moneymate-backup-v2.json` (3 days ago)
  - `moneymate-backup-v3.json` (7 days ago)
- Rotation: on each new backup, shift v2→v3, v1→v2, new→v1

---

## Feature 10 — Auto Backup

### File: `hooks/useAutoBackup.js`

**Trigger conditions:**
1. App comes to foreground (AppState 'background' → 'active')
2. After every new transaction saved
3. Every 24 hours via expo-background-fetch

**Logic:**
```javascript
async function runAutoBackup() {
  const driveConnected = await getSettingValue('drive_connected')
  if (driveConnected !== 'true') return  // not connected, skip

  const lastBackup = await getSettingValue('last_backup_at')
  const hoursSince = (Date.now() - new Date(lastBackup)) / 3600000
  if (hoursSince < 24) return  // too recent, skip

  await backupToDrive()  // silent, no notification unless manual
}
```

**Background Task:**
```javascript
// Register in app/_layout.js on app start
TaskManager.defineTask('AUTO_BACKUP_TASK', async () => {
  await runAutoBackup()
  return BackgroundFetch.BackgroundFetchResult.NewData
})
```

---

## Feature 11 — Restore After Reinstall

### Screen: `app/onboarding/restore.js`

**Detection logic:**
```javascript
// On very first launch (onboarding_done = false):
// Show two options:
//   [🚀 Start Fresh]
//   [☁️ Restore from Google Drive]
```

**Restore preview screen:**
```
☁️ Backup Found!

📅 Last backup: 23 May 2025, 10:30 AM
📊 245 transactions
💰 8 budgets
🗂️ 12 categories

[✅ Restore This Backup]
[❌ Start Fresh Instead]
```

**After restore:**
- Skip setup screen (name/currency restored from backup)
- Go directly to security setup (PIN fresh set)
- Then go to dashboard

---

## Feature 12 — Security (PIN + Biometric)

### File: `hooks/useBiometric.js`

**PIN:**
- 4-digit PIN stored as SHA-256 hash in expo-secure-store
- On app open: show PIN entry screen (if PIN set)
- 3 wrong attempts → 30 second lockout

**Biometric:**
- Use expo-local-authentication
- Check: `LocalAuthentication.hasHardwareAsync()` + `isEnrolledAsync()`
- On app open: prompt Face ID / Fingerprint first
- Fallback to PIN if biometric fails

**Lock trigger:**
- App goes to background → set locked = true in Zustand
- App comes to foreground → if locked → show lock screen

---

## Feature 13 — Settings Screen

### Screen: `app/(tabs)/settings.js`

**Sections:**

1. **Profile**
   - Edit name
   - Change currency

2. **Categories**
   - List all categories
   - Add custom category (name, icon picker, color picker)
   - Delete custom category (can't delete default)

3. **Google Drive**
   - Connect / Disconnect button
   - Last synced timestamp
   - "Backup Now" manual button
   - "Restore from Drive" button
   - Auto backup toggle (on/off)

4. **Data Management**
   - Export as CSV
   - Export as PDF
   - Import from CSV
   - "Clear all data" (with double confirm)

5. **Security**
   - Change PIN
   - Toggle biometric

6. **About**
   - App version
   - Made with ❤️

---

## Default Categories

```javascript
// constants/categories.js
export const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Food', icon: 'fast-food-outline', color: '#FF6B6B', type: 'expense' },
  { id: 2, name: 'Transport', icon: 'car-outline', color: '#4ECDC4', type: 'expense' },
  { id: 3, name: 'Shopping', icon: 'bag-outline', color: '#45B7D1', type: 'expense' },
  { id: 4, name: 'Rent', icon: 'home-outline', color: '#96CEB4', type: 'expense' },
  { id: 5, name: 'Entertainment', icon: 'game-controller-outline', color: '#FFEAA7', type: 'expense' },
  { id: 6, name: 'Health', icon: 'heart-outline', color: '#DDA0DD', type: 'expense' },
  { id: 7, name: 'Education', icon: 'book-outline', color: '#98D8C8', type: 'expense' },
  { id: 8, name: 'EMI', icon: 'card-outline', color: '#F0A500', type: 'expense' },
  { id: 9, name: 'Utilities', icon: 'flash-outline', color: '#A29BFE', type: 'expense' },
  { id: 10, name: 'Salary', icon: 'briefcase-outline', color: '#00B894', type: 'income' },
  { id: 11, name: 'Freelance', icon: 'laptop-outline', color: '#6C5CE7', type: 'income' },
  { id: 12, name: 'Investment', icon: 'trending-up-outline', color: '#00CEC9', type: 'income' },
  { id: 13, name: 'Other', icon: 'ellipsis-horizontal-outline', color: '#B2BEC3', type: 'both' },
]
```

---

## Zustand Stores

### `store/useTransactionStore.js`
```javascript
State:
  transactions: []         // all transactions loaded from SQLite
  isLoading: false
  filters: {
    type: 'all',           // 'all' | 'income' | 'expense' | 'transfer'
    categoryId: null,
    dateRange: null,       // { from, to }
    searchQuery: ''
  }

Actions:
  loadTransactions()       // fetch all from SQLite → set state
  addTransaction(data)     // INSERT + reload
  updateTransaction(data)  // UPDATE + reload
  deleteTransaction(id)    // DELETE + reload
  setFilter(key, value)    // update filter state
  getFilteredTransactions() // computed: apply filters to transactions[]
  getMonthlyTotal(month)   // { income, expense, savings }
  getCategoryTotals(month) // [{ categoryId, total }]
```

### `store/useDriveStore.js`
```javascript
State:
  isConnected: false
  isSyncing: false
  lastSyncedAt: null       // ISO string
  syncError: null
  autoBackupEnabled: true

Actions:
  setConnected(bool)
  setSyncing(bool)
  setLastSynced(timestamp)
  setSyncError(error)
  toggleAutoBackup()
```

---

## Key Implementation Notes for Claude Code

1. **All `.js` files** — no TypeScript, no `.ts` or `.tsx` extensions
2. **Expo Router** — file-based routing, all screens in `/app` folder
3. **SQLite first** — all data writes go to SQLite first, then Zustand updates
4. **useFocusEffect** — use this on dashboard and transactions to refresh on screen focus
5. **NativeWind** — use className prop for all styling, no StyleSheet.create
6. **expo-secure-store** — for tokens and PIN hash only, NOT for large data
7. **No hardcoded CLIENT_ID** — keep in `constants/config.js`, add to `.gitignore`
8. **Error boundaries** — wrap Drive operations in try/catch, show user-friendly errors
9. **Loading states** — every async operation must show loading spinner
10. **Confirm modals** — any destructive action (delete, clear data, restore) needs confirmation

---

## Build Order (Suggested for Claude Code)

```
Phase 1 — Foundation
  1. Project init + install all dependencies
  2. NativeWind setup
  3. Expo Router setup
  4. lib/db.js — SQLite init + all table creation
  5. constants/categories.js + colors.js + config.js
  6. Seed default categories on first run

Phase 2 — Core Stores
  7. store/useTransactionStore.js
  8. store/useBudgetStore.js
  9. store/useCategoryStore.js
  10. store/useSettingsStore.js

Phase 3 — Onboarding
  11. app/onboarding/ — all 4 screens
  12. hooks/useBiometric.js
  13. Lock screen component

Phase 4 — Main Screens
  14. app/(tabs)/dashboard.js + all dashboard components
  15. app/(tabs)/transactions.js + TransactionItem, FilterBar
  16. app/transaction/add.js + TransactionForm
  17. app/transaction/[id].js — edit + delete
  18. app/(tabs)/budgets.js + BudgetCard
  19. app/budget/set.js
  20. app/(tabs)/reports.js + all chart components

Phase 5 — Export / Import
  21. lib/exportCSV.js
  22. lib/exportPDF.js
  23. lib/importCSV.js
  24. ExportOptions + ImportOptions components

Phase 6 — Google Drive
  25. lib/googleDrive.js — full implementation
  26. store/useDriveStore.js
  27. hooks/useAutoBackup.js
  28. lib/backgroundSync.js
  29. settings/DriveSync.jsx component
  30. app/onboarding/restore.js

Phase 7 — Polish
  31. Notifications setup + budget alerts
  32. Dark mode support
  33. Empty states for all screens
  34. Error boundaries
  35. App icon + splash screen
```

---

## Environment / Config

```javascript
// constants/config.js
export const CONFIG = {
  APP_VERSION: '1.0.0',
  DRIVE_BACKUP_FILENAME: 'moneymate-backup.json',
  DRIVE_FOLDER_NAME: 'MoneyMate',
  BACKUP_INTERVAL_HOURS: 24,
  GOOGLE_CLIENT_ID_ANDROID: 'YOUR_ANDROID_CLIENT_ID',
  GOOGLE_CLIENT_ID_IOS: 'YOUR_IOS_CLIENT_ID',
  MAX_BACKUP_VERSIONS: 3,
  PIN_MAX_ATTEMPTS: 3,
  PIN_LOCKOUT_SECONDS: 30,
}
```

---

## Notes for Claude Code Agent

- This is an **Expo SDK 55** project using **JavaScript only**
- Use **Expo Router** for all navigation (no React Navigation)
- Use **NativeWind v4** for styling
- Do NOT use TypeScript, no `.ts`/`.tsx` files anywhere
- Use **Ionicons** from `@expo/vector-icons` for all icons
- All Google Drive calls are direct REST API calls — no Google SDK library
- SQLite is the source of truth — Zustand is just an in-memory cache
- The app must work **fully offline** — Drive sync is optional
- Test everything in **Expo Go** first (except OAuth which needs dev build)
