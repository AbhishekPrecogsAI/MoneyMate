# MoneyMate

![MoneyMate banner](./banner.png)

MoneyMate is an offline-first personal finance manager built with Expo SDK 55, React Native, SQLite, and Zustand. It is designed to work fully locally on the device, with optional Google Drive backup and restore.

## Features

- Track income, expenses, and transfers
- Add notes, dates, recurring entries, and receipt images
- View dashboard summaries, recent transactions, and budget alerts
- Manage monthly budgets per category
- Explore reports with charts and analytics
- Export data to CSV or PDF
- Import transactions from CSV
- Lock the app with PIN or biometric authentication
- Optional Google Drive backup and restore
- Local notifications for budget usage alerts

## Tech Stack

- Expo SDK 55
- React Native
- Expo Router
- SQLite via `expo-sqlite`
- Zustand for state
- NativeWind for styling
- `react-native-gifted-charts` for analytics
- Google Drive REST API for backup and restore

## Project Structure

- `app/` - Expo Router screens
- `components/` - reusable UI components
- `lib/` - database, export, import, sync, and notification helpers
- `store/` - Zustand stores
- `hooks/` - custom hooks
- `constants/` - app constants and category data
- `assets/` - icons, splash, and static images

## Getting Started

### Prerequisites

- Node.js
- Expo CLI or `npx expo`
- Expo Go for local testing

### Install

```bash
npm install
```

### Run

```bash
npm start
```

Use one of the Expo targets:

- `npm run android`
- `npm run ios`
- `npm run web`

## Download APK

If you publish a GitHub Release, attach the APK as a release asset. Users can then download it from the release page directly.

Suggested release flow:

1. Create a git tag, for example `v1.0.0`
2. Draft a GitHub Release
3. Attach your APK file, for example `moneymate.apk`
4. Publish the release

## Notes

- The app is offline-first and SQLite is the source of truth.
- Google Drive sync is optional.
- OAuth and some device features require a dev build, not just Expo Go.
- Receipt images are stored locally as file URIs.

## License

Add your preferred license here if you want to publish the project publicly.
