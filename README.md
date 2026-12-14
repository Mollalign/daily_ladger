# Daily Ledger

Daily Ledger is a modern, offline-first React Native (Expo + TypeScript) bookkeeping application designed for small business owners to record daily income/sales and expenses, inspect today's net cashflow, track monthly profit or loss, and manage current-month transactions locally on-device with SQLite.

---

## Key Features

- **100% Offline & Local Persistence**: Powered by `expo-sqlite` with zero backend, authentication, or network requirements.
- **Quick Transaction Entry**: Bottom-sheet modal supporting **Income / Sale** (default) and **Expense** with live `quantity × unit amount` calculation.
- **Validation Rules**:
  - Item / description is required (trimmed).
  - Quantity is optional and defaults to `1` when left blank; must be a positive integer (`> 0`).
  - Unit amount is required and cannot be negative (`>= 0`).
  - Expenses store positive `unit` and `total` values; accounting direction is determined by `type`.
- **Today Summary**: Real-time calculation of today's income, today's expenses, and today's net (`income - expense`).
- **Monthly Summary & Month-End Detection**:
  - Current calendar month's income, expenses, and **PROFIT** (`>= 0`) or **LOSS** (`< 0`, displayed as absolute value).
  - Automatically displays `MONTH-END SUMMARY` on the final day of the month and `MONTH SO FAR` on all other days.
- **Monthly Transaction History**:
  - Sorted newest date first, then newest inserted record first (`ORDER BY date DESC, id DESC`).
  - Long-press (or tap the delete icon) to open a confirmation dialog before deleting and recalculating all summaries.
- **Centralized Currency & Safe Local Dates**:
  - Supports **ETB** (Ethiopian Birr, default), **USD** (`$`), **EUR** (`€`), and **GBP** (`£`), selectable in Settings and persisted locally in SQLite.
  - Dates are stored in local `YYYY-MM-DD` format without UTC conversion shifts.

---

## Prerequisites

- **Node.js** 20+ (tested on Node v22.21.1) and **npm** 10+
- **Android Studio** / Android SDK & Emulator (or a physical Android device with USB debugging / Expo Go)
- **Xcode** (macOS only, if running on iOS Simulator)

---

## Installation

```bash
npm install
```

---

## How to Run

Start the Expo development server:

```bash
npx expo start
```

### How to Run on Android

1. Ensure an Android emulator is running or an Android device is connected via ADB (`adb devices`).
2. Start the app on Android:

```bash
npm run android
# or
npx expo start --android
```

You can also press `a` in the Expo CLI terminal after running `npx expo start`.

> **Note**: Because `expo-sqlite` is a native module, Expo Go works when SDK versions match, or you can generate a native development build with `npx expo prebuild` / `npx expo run:android`.

---

## How SQLite Works in This App

- On startup, `useLedger()` calls `initializeDatabase()` before rendering ledger data (showing a dedicated loading screen so `0` totals are never flashed prematurely).
- `initializeDatabase()` in `src/database/database.ts` opens `daily_ledger.db` via `expo-sqlite`'s `openDatabaseAsync`, enables `PRAGMA journal_mode = WAL`, and executes versioned schema setup in `src/database/migrations.ts` using `PRAGMA user_version`.
- All queries in `src/database/repositoryFactory.ts` use parameterized SQL (`?` placeholders) and run asynchronously.
- Whenever the app launches, returns from background (`AppState`), saves a transaction, or deletes a transaction, totals and the current-month list are re-queried directly from SQLite as the single source of truth.

---

## Database Schema

```sql
CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('INCOME', 'EXPENSE')),
  item TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK(qty > 0),
  unit REAL NOT NULL CHECK(unit >= 0),
  total REAL NOT NULL CHECK(total >= 0)
);

CREATE INDEX IF NOT EXISTS idx_entries_date_id
  ON entries (date DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_entries_date_type
  ON entries (date, type);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
```

---

## Project Architecture

```text
app/
  _layout.tsx                 # Root Stack layout (SafeAreaProvider, StatusBar, LedgerProvider)
  +not-found.tsx              # Fallback route
  +html.tsx                   # Static web document shell
  (tabs)/
    _layout.tsx               # Safe-area-aware Bottom Tab Navigator (Home, Transactions, Reports, Settings)
    index.tsx                 # Home tab route
    transactions.tsx          # Transactions tab route
    reports.tsx               # Reports tab route
    settings.tsx              # Settings tab route

src/
  constants/
    currency.ts               # Centralized currency code, symbol, locale, decimals
    database.ts               # Database filename, schema version, table constants
  types/
    ledger.ts                 # Domain & validation TypeScript interfaces
  theme/
    colors.ts                 # Accessible semantic palette tokens
    spacing.ts                # Spacing and touch target constants
    radius.ts                 # Border radius tokens
    shadows.ts                # Cross-platform card and tab bar shadows
    typography.ts             # Type scale and tabular-nums styles
    index.ts
  providers/
    LedgerProvider.tsx        # Shared ledger state and global Add/Delete modals across tabs
  utils/
    date.ts                   # Local YYYY-MM-DD helpers, month bounds, month-end check
    currency.ts               # Currency rounding and formatting
    calculations.ts           # Input validation, line total, today/month summary math
  database/
    types.ts                  # Minimal SQLiteExecutor contract
    migrations.ts             # Versioned SQLite schema creation & indexes
    database.ts               # Safe singleton initialization and lifecycle helpers
    repositoryFactory.ts      # Parameterized repository queries (decoupled for testing)
    ledgerRepository.ts       # Default app repository bound to expo-sqlite
  hooks/
    useDashboardTotals.ts     # Today & monthly summary state
    useTransactions.ts        # Monthly entry list & delete confirmation state
    useLedger.ts              # Orchestration, AppState refresh, save/delete, feedback
  components/
    AddTransactionBar.tsx     # Persistent docked "+ Add Transaction" bar above tabs
    AppHeader.tsx             # Unified top header with brand icon and status slot
    BottomTabBar.tsx          # Safe-area-aware bottom tab navigation bar
    ConfirmDialog.tsx         # Deletion confirmation dialog
    EmptyState.tsx            # Calm empty state card
    ErrorStateView.tsx        # Database error recovery screen
    FeedbackBanner.tsx        # Subtle success/error feedback banner
    FinancialMetric.tsx       # Income/Expense metric tile
    InputField.tsx            # Labeled input with focus, prefix, and error states
    LoadingView.tsx           # Initialization loading indicator
    MonthSummary.tsx          # Month so far / Month-end summary & profit/loss card
    PrimaryButton.tsx         # Primary CTA button
    SecondaryButton.tsx       # Secondary outlined button
    SectionHeader.tsx         # Section title with meta and optional action link
    SegmentedControl.tsx      # Segmented selector for type and transaction filters
    StatusBadge.tsx           # Semantic status pill badge
    SummaryCard.tsx           # Shared card surface container
    TodaySummary.tsx          # Today's net hero and income/expense metrics
    TotalPreview.tsx          # Live calculated total preview card
    TransactionForm.tsx       # Keyboard-aware bottom sheet transaction form
    TransactionRow.tsx        # Compact fintech activity row with delete action
  screens/
    HomeScreen.tsx            # Dashboard screen (Header + ScrollView summaries & recent entries)
    TransactionsScreen.tsx    # Full current-month FlatList history screen
    ReportsScreen.tsx         # Monthly income, expenses, and profit/loss overview
    SettingsScreen.tsx        # Currency, appearance, database, and app version info
  __tests__/
    sqliteTestAdapter.ts      # Real SQLite test adapter using Node's node:sqlite
    calculations.test.ts      # Unit tests for math, validation, dates, currency
    ledgerRepository.test.ts  # SQLite repository, sorting, filtering, & persistence tests
```

---

## Testing & Code Quality

Run the automated test suite (domain logic + real SQLite database tests):

```bash
npm test
```

Run TypeScript type-checking:

```bash
npm run typecheck
```

Run ESLint and Prettier verification:

```bash
npm run lint
```

Auto-fix lint and formatting issues:

```bash
npm run format
```

---

## Production Build Process

Daily Ledger uses Expo Application Services (EAS) or local prebuild for production Android/iOS binaries:

1. **Configure EAS** (once per project):
   ```bash
   npm install -g eas-cli
   eas build:configure
   ```
2. **Build an Android App Bundle (`.aab`) for Play Store or APK for sideloading**:
   ```bash
   eas build --platform android --profile production
   ```
3. **Or build locally with Android SDK**:
   ```bash
   npx expo prebuild --platform android
   npx expo run:android --variant release
   ```
