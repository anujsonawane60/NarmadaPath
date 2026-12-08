# NarmadaPath — mobile app

Offline-first daily journal for Narmada Parikrama. Marathi-first, Android.

## What it does

The pilgrim opens the app once a day and records one entry:

1. **Date** — today by default, steppable backwards if a day was missed.
2. **Pin location** — a single GPS reading. No background tracking.
3. **How they travelled** — walking / vehicle / boat / rest.
4. **Photos** — selected from the phone gallery. Originals are *not* copied.
5. **Experience and night halt** — both optional.

Everything is written to SQLite on the phone immediately. Nothing requires a
network. When a network happens to be available, photos are pushed to a private
Telegram group as a backup; the phone remains the source of truth.

## Running it

This app uses native modules (SQLite, location, MapLibre), so Expo Go will not
work — you need a development build.

```bash
npm install
npm run android      # builds and installs on a connected device
```

Requires Android Studio with an SDK and a device in USB-debugging mode. A
physical phone is necessary: GPS accuracy and battery behaviour cannot be
assessed on an emulator.

```bash
npm run typecheck    # tsc --noEmit
npm test             # pure logic: distance and IST date maths
```

## Telegram backup setup

Optional. The app works fully without it; photos simply stay on the phone.

1. Message [@BotFather](https://t.me/BotFather) → `/newbot` → copy the token.
2. Create a **private** Telegram group and add the bot to it.
3. Add [@RawDataBot](https://t.me/RawDataBot) to the group briefly to read the
   chat ID (a negative number like `-1001234567890`), then remove it.
4. Enter the token and chat ID in **सेटिंग → टेलिग्राम बॅकअप** and tap
   **जोडणी तपासा**.

### Known trade-off: the bot token lives on the device

This was a deliberate decision by the project owner to avoid running a server.
Anyone who extracts the token from the APK can read the backup group. Therefore:

- Keep the group private and invite-only.
- Never commit the token. It is entered at runtime and stored in the app's
  local database, not in this repo.
- If the phone is lost, revoke the token via `/revoke` in @BotFather.

Photos are sent with `sendDocument`, never `sendPhoto`, so Telegram stores them
byte-for-byte instead of re-encoding and stripping EXIF. The Bot API caps
uploads at 50 MB; larger files are marked `too_big` and stay on the phone only.

## Export

**सेटिंग → माहिती बाहेर काढा** produces either:

- `narmadapath-<date>.db` — the exact SQLite file, fully restorable.
- `narmadapath-<date>.json` — readable in any text editor, for the long term.

The write-ahead log is checkpointed before copying, so an export always includes
the most recent entry. Both files contain precise coordinates of homes and night
halts; treat them as private.

## Architecture

```
app/                     expo-router screens
  (tabs)/                today · map · photos · settings
  entry/new, entry/[id]  the daily entry form and its detail view
  setup.tsx              first run
src/
  db/                    schema, migrations, typed queries
  lib/                   geo · time · location · media · telegram · backup · export
  state/AppProvider.tsx  language, journey, settings, invalidation
  ui/                    design-system components
  theme.ts, i18n.ts      tokens and strings (mr · hi · en)
tests/                   node --test over the pure modules
```

### Design decisions worth knowing

- **No background GPS.** A manual pin cannot be killed by an OEM battery
  manager mid-walk, costs almost no power, and has no permission cliff. The
  trade-off is that distance is a straight-line lower bound between pins, which
  the UI states rather than hiding.
- **IST is a fixed +05:30 offset,** not `Intl` with a timezone. Some Android
  Hermes builds ship without full ICU data, and a wrong day boundary would
  misfile an entire day.
- **Thumbnails, not copies.** Each photo gets a ~40 KB local preview so the
  gallery still renders if Android evicts a cached picker URI. Originals are
  never duplicated.
- **Day distance includes the leg from the previous day's last pin,** so an
  overnight move is credited to the arrival day and daily totals sum exactly to
  the overall total.
- **The map degrades.** MapLibre renders inside an error boundary with a plain
  list fallback; a native map failure cannot take down the rest of the app.

## Not implemented

Deliberately out of scope for this version, in rough priority order:

- Voice notes (`M-03` in the PRD).
- The family web dashboard — it needs a server, which this build avoids.
- GPX export and journey replay.
- Offline map tile packs.
