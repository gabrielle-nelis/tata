# T.A.T.A.

**Totally Awesome Task Assistant** — a unified personal life management app for iOS, iPadOS, and macOS.

Replaces scattered apps (Siri, reminders, habit trackers) with one system. Built with Expo (React Native).

## Getting Started

### GitHub Codespaces (recommended)

1. Open this repo in GitHub Codespaces
2. Dependencies install automatically via `postCreateCommand`
3. Run the app:

```bash
npx expo start --tunnel
```

4. Scan the QR code with **Expo Go** on your phone

### Local Development

```bash
npm install
npx expo start
```

## What's Built (Phase 1)

- 5-phase day flow engine (Wake → Pre-Gym → Post-Gym → Getting Ready → Rest of Day)
- Habit tracking with daily and rotating schedules
- Phase strip with progress tracking
- Habit CRUD in Settings
- Default habits seeded on first install
- SQLite local persistence
- Dark theme UI

## Tech Stack

- Expo SDK 52 + Expo Router v4
- TypeScript (strict)
- expo-sqlite
- Zustand
- date-fns

## Environment Variables

Copy `.env.example` to `.env` and fill in values as needed for each phase.
