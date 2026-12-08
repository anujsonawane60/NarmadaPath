# NarmadaPath
An offline-first pilgrimage tracking and digital travel diary platform to document Narmada Parikrama through GPS routes, daily distances, photographs, spiritual experiences and memories.
# NarmadaPath | नर्मदा पथ

> Every step, a sacred memory.

An offline-first digital pilgrimage companion for Narmada Parikrama. Built to preserve a family's journey from Omkareshwar through GPS routes, daily travel distances, geo-tagged photographs and spiritual memories.

**Status:** The Android app is built and bundles cleanly; it has not yet been installed on a physical phone or field-tested. The family web dashboard and backend are **not** built — see [Scope as built](#scope-as-built).

## Why NarmadaPath?
A long pilgrimage should not depend on constant internet connectivity or complicated technology. NarmadaPath aims to let the pilgrim focus on the journey while securely recording memories and keeping authorized family members informed.

## Scope as built

The design changed in one important way from the original PRD: **there is no
server.** Rather than a FastAPI backend with PostgreSQL and S3 object storage,
the phone's SQLite database is the source of truth, and photos are backed up to
a private Telegram group. This removes hosting cost, hosting risk and an entire
deployment surface before a journey that cannot be repeated.

Tracking also changed from continuous background GPS to a **manual daily pin**.
A background location service is the single most fragile thing an Android app
can depend on — OEM battery managers kill it silently. A pin the pilgrim taps
cannot be killed, costs almost no battery, and still produces a route.

### Built
- Daily entry: GPS pin, travel mode, gallery photos, experience note, night halt.
- Local SQLite storage with migrations; works entirely offline.
- Daily and cumulative distance, attributed per day, labelled as approximate.
- Route map (MapLibre + OSM tiles) with a list fallback, and a photo gallery.
- Telegram photo backup with per-photo status and retry.
- Export to `.db` and `.json` for off-device safekeeping.
- Marathi-first interface with Hindi and English.

### Not built
- Family web dashboard and backend API — both need a server.
- Voice notes, GPX export, journey replay, offline tile packs.

## Architecture
```mermaid
flowchart TD
    A[Android app] --> B[SQLite + thumbnails on device]
    B --> C[Photo backup queue]
    C -->|HTTPS when a network appears| D[Private Telegram group]
    B --> E[Export .db / .json]
    E --> F[Computer or second phone]
```

The phone is authoritative. Telegram and exports are copies, never dependencies.

## Technology stack
| Component | Technology |
|---|---|
| Mobile | React Native 0.88, TypeScript, Expo SDK 58 (development build) |
| Navigation | expo-router |
| Local persistence | expo-sqlite (WAL), expo-file-system |
| Maps | MapLibre Native, OpenStreetMap raster tiles (no API key) |
| Media backup | Telegram Bot API (`sendDocument`) |
| Tests | `node --test` over the pure logic modules |

## Repository structure
```text
narmada-path/
├── apps/
│   └── mobile/          Android app — see apps/mobile/README.md
│       ├── app/         expo-router screens
│       ├── src/         db, lib, state, ui, theme, i18n
│       └── tests/
├── docs/
│   └── PRD.md
├── .gitignore
└── README.md
```

## Getting started

```bash
cd apps/mobile
npm install
npm run android      # builds a development build onto a connected phone
```

Prerequisites: Node.js LTS, Android Studio with an SDK, and **a physical Android
phone**. Expo Go will not work — the app uses native modules. GPS accuracy and
battery behaviour cannot be assessed on an emulator.

```bash
npm run typecheck
npm test
```

Telegram backup setup and the security trade-off it carries are documented in
[apps/mobile/README.md](apps/mobile/README.md).

## Documentation
- [Product Requirements Document](docs/PRD.md) — scope, requirements, architecture, data model, API, acceptance tests and roadmap.

## Development roadmap
- [x] Scaffold the app, design system and Marathi-first UI
- [x] Local SQLite storage with migrations and durable writes
- [x] Daily entry: GPS pin, travel mode, photos, diary, night halt
- [x] Distance calculation and per-day attribution
- [x] Telegram photo backup with retry and status reporting
- [x] Route map with graceful fallback, and photo gallery
- [x] Export to `.db` and `.json`
- [ ] **Install on the actual phone and verify GPS, gallery and map natively**
- [ ] Field-test a full day: offline recording, reconnect, battery
- [ ] Hand the app to the pilgrim and fix what they find confusing
- [ ] Decide whether the family dashboard is worth a server

## Privacy and reliability
Precise locations and personal media are private by default. Never commit real GPS data, family photos, credentials or production secrets. Tracking requires the pilgrim's consent and may be paused at any time. The dashboard must show timestamps and stale data warnings. GPS and synchronization depend on device permissions, battery, satellite reception and connectivity. This project is not an emergency rescue or navigation service.

## License
Not yet selected. Keep the repository private until a license and public-sharing policy are explicitly decided.

---
**नर्मदे हर! 🙏**
