# NarmadaPath — Product Requirements Document

**Version:** 1.0 | **Status:** Proposed | **Scope:** Personal/family MVP

## 1. Vision
Every step, a sacred memory. NarmadaPath documents Narmada Parikrama starting at Omkareshwar, preserving the pilgrim's actual route, daily distances, photographs and spiritual experiences while allowing authorized family members to follow the journey.

## 2. Problem and objectives
Pilgrims face unreliable connectivity, scattered photographs, uncertain daily distances and limited communication with family. The product must preserve records offline, minimize interaction, conserve battery and provide a private, trustworthy journey archive. It is not a navigation guide, spiritual certification or emergency rescue service.

## 3. Users and assumptions
- Pilgrim: starts/pauses tracking, captures photos, records notes and checks in.
- Family viewer: reads synchronized location, route, statistics and memories.
- Owner: manages invitations, journey settings and exports.
- Android-first; Marathi default, Hindi and English supported. Walking is the expected primary mode; vehicle and boat segments are separate. Exact route, departure date and phone model remain unconfirmed.

## 4. Scope and functional requirements
P0 = launch requirement; P1 = subsequent enhancement; P2 = future.

| ID | Priority | Requirement / acceptance criteria |
|---|---|---|
| J-01 | P0 | Create journey with name, start date, starting coordinates and optional estimated distance; default starting place Omkareshwar. |
| J-02 | P0 | Start, pause, resume and complete tracking; show current state and allow rest days. Completion is explicitly confirmed, not inferred from distance. |
| J-03 | P0 | Select walking, vehicle or boat mode; split sessions when mode changes. |
| GPS-01 | P0 | Record timestamped latitude, longitude and accuracy while tracking, including with screen locked where OS permits. |
| GPS-02 | P0 | Persist points locally before network transmission; recover saved records after restart. Clearly warn if tracking stopped or permission revoked. |
| GPS-03 | P0 | Filter duplicates, poor accuracy, stationary drift and implausible jumps; retain raw points for debugging privately. |
| GPS-04 | P0 | Calculate daily and cumulative distance from accepted consecutive points; never bridge long missing segments silently. |
| GPS-05 | P0 | Show actual route with gaps, daily filters, start and latest recorded location. |
| D-01 | P0 | Generate daily records in Asia/Kolkata: distance by mode, duration, start/end, halt, notes and photos. |
| D-02 | P0 | Distinguish rest days, incomplete tracking and days with no data. |
| M-01 | P0 | Capture/import photos with timestamp, optional coordinates, day, caption and category. Preserve photos offline. |
| M-02 | P0 | Show gallery grouped by day and map markers; label missing or inferred locations. |
| M-03 | P0 | Record Marathi text notes and voice recordings offline; attach photos and visited places. |
| S-01 | P0 | Sync records automatically when connected; prioritize GPS and check-ins over media. Retry safely without duplicates. |
| F-01 | P0 | Invite/revoke family viewers; enforce journey-level access on every API and media request. |
| F-02 | P0 | Dashboard shows latest synchronized location, capture time, last sync, daily distances, route, diary and gallery. Never label stale data as live. |
| F-03 | P0 | Manual daily check-in with timestamp and optional location; show pending delivery offline. |
| F-04 | P1 | Halt notifications, configurable no-update reminders, battery at last sync and emergency sharing (connectivity dependent). |
| E-01 | P1 | Export GPX, CSV/JSON, original photos, diary and audio; archive completed journeys. |
| M-04 | P1 | Offline map packs where licensed; voice transcription and place-name lookup. |
| E-02 | P2 | Printable memory book, journey replay, AI summaries and opt-in public story. |

## 5. User experience
### Pilgrim mobile app
Home: journey day, today's distance, total distance, tracking state, last sync, large start/pause button. Quick actions: photo (फोटो), diary (अनुभव), halt (मुक्काम), check-in. Map, gallery, diary and settings screens. Show offline/pending states without technical jargon. Request permissions with Marathi explanations.

### Family dashboard
Overview with latest location and timestamp, distance totals, daily chart and recent photos. Map with date/mode filters and gaps. Daily timeline, gallery, diary and invitation management. No public access by default.

## 6. GPS and analytics
Initial sampling proposal: moving every 30–60 seconds; stationary every 3–5 minutes; movement threshold 10–20 m; preferred accuracy within 30 m. Tune on the actual phone. Use Haversine distance between consecutive accepted points within continuous sessions; split at pauses, mode changes and day boundaries. Mark uncertain gaps and never invent missing distance. Store timestamps in UTC and group by Asia/Kolkata. Distinguish elapsed journey days, walking days, rest days, moving time and total session time. Estimated progress = recorded distance / configurable estimated route length; label as approximate and not proof of completion.

## 7. Offline sync and recovery
SQLite plus durable local media files are the initial source of truth. Generate UUIDs client-side. Queue pending records and upload in batches; server acknowledges each record and deduplicates by journey/client ID. Retry with backoff; resume interrupted media uploads or retry safely. Use checksums and only mark media synced after server verification. Keep local copies until confirmed and apply explicit retention policy. Handle expired credentials, low storage, reboot, revoked permissions and OS termination. Show last successful sync and unsent counts. Offline map availability depends on provider licensing and downloaded tiles.

## 8. Architecture and proposed stack
Android React Native + TypeScript (Expo development build; Location/TaskManager, SQLite, FileSystem); validate foreground location service and background limitations, use native Android integration if necessary. Next.js + TypeScript family dashboard; FastAPI, SQLAlchemy, Alembic, PostgreSQL/PostGIS; private S3-compatible object storage; MapLibre and licensed OpenStreetMap-compatible tiles; Firebase Cloud Messaging (P1); Docker, Nginx, GitHub Actions. Modular monolith, REST API, HTTPS. No microservices required.

Flow: mobile GPS/camera/diary → durable local storage → sync queue → API → PostgreSQL/object storage → authorized family dashboard.

## 9. Data model
| Entity | Key fields |
|---|---|
| users | id, name, language |
| journeys | id, owner_id, start_at, start_location, estimated_distance, status |
| journey_members | journey_id, user_id, role |
| journey_days | journey_id, local_date, distance_by_mode, duration, completeness |
| tracking_sessions | id, journey_id, mode, started_at, ended_at |
| location_points | client_id, session_id, coordinates, accuracy, captured_at, quality |
| photos | client_id, journey_id, object_key, captured_at, coordinates, location_source, caption |
| diary_entries | client_id, journey_id, text, audio_key, captured_at |
| places | id, journey_id, name, category, coordinates |
| check_ins | client_id, journey_id, captured_at, coordinates, message |
| devices | id, user_id, last_sync, battery_level |

Enforce foreign keys, unique client IDs scoped to journey, indexes on journey/time, and access control. Daily summaries are derived from accepted points and recomputed after late sync.

## 10. API outline
All routes versioned under `/api/v1`; authentication and journey authorization required except login.
- POST `/auth/login`; POST `/auth/refresh`
- POST `/journeys`; GET/PATCH `/journeys/{id}`
- POST `/journeys/{id}/members`; DELETE `/journeys/{id}/members/{user_id}`
- POST `/journeys/{id}/sync` (sessions, GPS, diary, check-ins; per-record acknowledgements)
- GET `/journeys/{id}/route`, `/latest-location`, `/days`, `/analytics`
- POST `/journeys/{id}/photos/presign`; POST `/journeys/{id}/photos` (finalize verified upload)
- GET `/journeys/{id}/photos`, `/diary`; GET `/journeys/{id}/export` (P1)

## 11. Security and privacy
Obtain pilgrim consent; allow tracking pause and invitation revocation. Private by default; enforce server-side authorization, short-lived access tokens and signed media URLs. Store secrets outside Git, encrypt transport and protect device credentials. Avoid coordinates in logs. Public sharing, if introduced, must be opt-in with delayed/coarse location and hidden overnight halts. Provide deletion/export controls and documented retention. Back up database and media and test restoration.

## 12. Non-functional targets
- One-tap tracking after setup; large readable Marathi controls.
- Seven days offline recording subject to available device storage.
- Zero duplicate logical records under repeated sync tests.
- Dashboard target under 3 seconds on normal connectivity.
- Target under 15 percentage points additional battery drain over eight hours versus comparable baseline; validate experimentally.
- Clear stale location and tracking interruption indicators; no guarantee of uninterrupted GPS or emergency delivery.

## 13. Release acceptance tests
- Walk a measured route with locked screen; compare distance against reference (initial target within 10% in good GPS conditions).
- Simulate seven days offline; reconnect and verify all saved records and media sync without duplicates.
- Pause/resume, change transport mode, cross midnight and record a rest day; verify totals.
- Simulate poor GPS, long gaps, low storage, process termination, reboot and permission revocation; verify recovery or explicit warning.
- Retry uploads, expired tokens and interrupted network; verify integrity and pending status.
- Verify unauthorized users cannot read routes or media, and revoked access is denied.
- Test Marathi UI and one-tap operation with the pilgrim; conduct full-day battery test on actual device.
- Restore a backup and verify records and media.

## 14. Roadmap
Week 1: repository, authentication, journey model, mobile UI. Week 2: GPS engine, local persistence, distance and recovery. Week 3: photos, diary, sync and family dashboard. Week 4: field tests, security, backup and deployment. Four weeks is a planning estimate, not a commitment. Prioritize GPS, offline persistence and photo capture before departure.

## 15. Success measures and open decisions
Measure tracking coverage, sync success, distance error, battery impact, record loss and ease of use. Confirm phone/Android version, departure date, expected transport modes, hosting budget, map provider, photo retention and family access policy before implementation. Proposed name has not been checked for trademark/domain availability.
