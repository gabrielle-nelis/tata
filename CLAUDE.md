# T.A.T.A. — Your Totally Awesome Task Assistant

Personal life management app for Gabrielle and Daniel. Built with Expo (React Native) — one codebase for iOS, iPadOS, and macOS. Home Assistant acts as the shared household identity layer. Local Ollama LLM replaces Siri (Phase 7).

## Quick Commands

```bash
npx expo start --tunnel    # run on phone from Codespaces
npx tsc --noEmit           # type check
npx eslint src app         # lint
```

## Architecture

- **Expo SDK 52** with bare workflow + Expo Router v4
- **expo-sqlite** for local persistence
- **Zustand** for global state
- **TypeScript strict** throughout

## File Structure

```
tata/
├── app/                         ← Expo Router screens
│   ├── _layout.tsx              ← root: DB init + load
│   └── (tabs)/
│       ├── _layout.tsx          ← bottom nav (Home, Personal, My Day, Settings)
│       ├── index.tsx            ← Home tab (placeholder → Phase 5)
│       ├── personal.tsx         ← Personal dashboard (placeholder → Phase 2)
│       ├── day.tsx              ← My Day — phase flow, habit checking
│       └── settings.tsx         ← Habit manager (add/edit/delete/move)
└── src/
    ├── types/index.ts           ← all TS types
    ├── db/index.ts              ← SQLite init, migrations, queries
    ├── hooks/useAppStore.ts     ← Zustand store
    ├── services/               ← API integrations (Phase 2+)
    └── utils/
        ├── date.ts              ← rotation logic, streak calc
        └── uuid.ts              ← ID generation
```

## Code Conventions

- No default exports in `src/` — only screen files use default export
- All DB queries in `src/db/index.ts`
- All state + actions in `src/hooks/useAppStore.ts`
- New services go in `src/services/servicename.ts`
- Styles in `StyleSheet.create({})` at bottom of each screen file
- Colors as `const C = {}` at top of each screen file
- TypeScript strict — no `any` without a comment
- Commits: `feat:`, `fix:`, `chore:`, `docs:` prefixes

## Phase Roadmap

| Phase | Feature | Status |
|-------|---------|--------|
| 1 | Daily habits + day flow engine | ✅ Complete |
| 2 | Hevy integration (workouts) | Pending |
| 3 | Calendars + weather | Pending |
| 4 | TickTick tasks | Pending |
| 5 | Home Assistant identity + shared data | Pending |
| 6 | MacroFactor + Monarch finance | Pending |
| 7 | Ollama local LLM (Siri replacement) | Pending |

## SQLite Schema

- `habits` — id, name, phase_id, frequency, rotation_days, sort_order, created_at, is_active
- `completions` — id, habit_id, completed_at, date_key, phase_id
- `rotation_states` — habit_id, last_done_date, cycle_position
- `day_state` — date_key, current_phase, completed_phases (JSON)

## Two People

- **Gabrielle** (primary) — full stack dev, morning workouts, skincare rotations
- **Daniel** (partner) — IT support, shared home dashboard, separate personal data

Each person gets their own HA token as identity. Private data never crosses over.
