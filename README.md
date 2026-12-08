# NarmadaPath
An offline-first pilgrimage tracking and digital travel diary platform to document Narmada Parikrama through GPS routes, daily distances, photographs, spiritual experiences and memories.
# NarmadaPath | नर्मदा पथ

> Every step, a sacred memory.

An offline-first digital pilgrimage companion for Narmada Parikrama. Built to preserve a family's journey from Omkareshwar through GPS routes, daily travel distances, geo-tagged photographs and spiritual memories.

**Status:** Planning / pre-development. Features and architecture below are proposed, not implemented.

## Why NarmadaPath?
A long pilgrimage should not depend on constant internet connectivity or complicated technology. NarmadaPath aims to let the pilgrim focus on the journey while securely recording memories and keeping authorized family members informed.

## Planned features
- Background GPS tracking with start, pause and resume controls.
- Daily and cumulative distance, separated by walking, vehicle and boat travel.
- Offline location, photo and diary storage with automatic synchronization.
- Geo-tagged photographs, voice notes, temple visits and overnight halts.
- Private family dashboard with actual route, latest synchronized location and daily analytics.
- Marathi-first interface with Hindi and English support.
- Future GPX export, journey replay and printable memory book.

## Architecture
```mermaid
flowchart TD
    A[Android app] --> B[SQLite and local media]
    B --> C[Offline sync queue]
    C -->|HTTPS when online| D[FastAPI backend]
    D --> E[PostgreSQL / PostGIS]
    D --> F[Private object storage]
    G[Family web dashboard] -->|Authorized API| D
```

## Proposed technology stack
| Component | Technology |
|---|---|
| Mobile | React Native, TypeScript, Expo development build |
| Local persistence | SQLite, FileSystem |
| Web | Next.js, TypeScript, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL, PostGIS |
| Maps | MapLibre, licensed OSM-compatible tiles |
| Media | S3-compatible private object storage |
| Infrastructure | Docker, Nginx, GitHub Actions |

## Planned repository structure
```text
narmada-path/
├── apps/
│   ├── mobile/
│   └── web/
├── backend/
│   ├── app/
│   ├── migrations/
│   └── tests/
├── packages/
│   ├── shared-types/
│   └── api-client/
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   └── OFFLINE-SYNC.md
├── infrastructure/
├── .github/workflows/
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Getting started
The repository is not scaffolded yet. Create a private GitHub repository named `narmada-path`, clone it, place this README at its root and place `PRD.md` in `docs/`. The remaining directories and configuration files will be created during development.

Planned prerequisites: Git, Node.js LTS, Python, Docker with Compose, Android development tools and a physical Android phone for GPS testing. Exact versions and runnable setup commands will be documented after scaffolding; there is currently no application to launch.

## Documentation
- [Product Requirements Document](docs/PRD.md) — scope, requirements, architecture, data model, API, acceptance tests and roadmap.

## Development roadmap
- [ ] Scaffold monorepo and backend authentication
- [ ] Create Marathi-first Android UI and journey management
- [ ] Implement background GPS and durable local storage
- [ ] Implement distance calculations and offline sync
- [ ] Add photos, diary and daily check-ins
- [ ] Build private family dashboard and route visualization
- [ ] Test offline recovery, permissions, battery and security
- [ ] Deploy and field-test before pilgrimage departure

## Privacy and reliability
Precise locations and personal media are private by default. Never commit real GPS data, family photos, credentials or production secrets. Tracking requires the pilgrim's consent and may be paused at any time. The dashboard must show timestamps and stale data warnings. GPS and synchronization depend on device permissions, battery, satellite reception and connectivity. This project is not an emergency rescue or navigation service.

## License
Not yet selected. Keep the repository private until a license and public-sharing policy are explicitly decided.

---
**नर्मदे हर! 🙏**
