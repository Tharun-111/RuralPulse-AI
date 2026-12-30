# RuralPulse AI — Gram Panchayat Service Intelligence

**RuralPulse AI** is the rural redesign of UrbanPulse AI: a lightweight, mobile-friendly public-infrastructure planning prototype for village and Gram Panchayat teams. Rather than simply changing labels, it replaces smart-city assumptions with hamlet-level drinking water, irrigation, rural access roads, sanitation, health, education, lighting, food distribution and transport workflows.

**Live portfolio demo:** https://tharun-ruralpulse.onrender.com/ (free static deployment, fictional local data)

## Problem and scope

A small rural council needs one practical place to track public assets, review household grievances, see service-demand constraints and coordinate available field crews. The demo is designed for constrained bandwidth: no CDN, no external font, map, API, model service or account sign-in is required.

| Module | Rural workflow |
|---|---|
| Village overview | Asset health, open grievances, estimated household impact and hamlet coverage |
| Asset register | Create, edit, view, filter and delete fictional village assets |
| Health checks | Inspect condition, age and utilization; flag review needs and show suggested action |
| Grievances | Classify issue wording, estimate impact, prioritize and track lifecycle |
| Service demand | Record allocation/demand for drinking water, irrigation, PHC, sanitation, power, ration and rural transport |
| Work coordination | Suggest an available suitable demo crew; approve a simulated assignment; advance work status |
| Administration | Fictional action history, CSV export and reset |

## Run locally

Prerequisites: Node.js 20 or later. No runtime package installation required.

```sh
git clone https://github.com/Tharun-111/UrbanPulse-AI.git
cd UrbanPulse-AI
npm test
npm start
# Open http://localhost:3000
```

For static hosting:

```sh
npm run build
# Publish dist/
```

No server is needed to process data. Browser storage persists fictional demo records on a single device. The optional Node HTTP server provides a local development entry point and `/api/health`.

## Decision logic

- **Health:** start with recorded inspection condition (0–100); subtract a capped overdue-inspection penalty after 180 days and 10 points if recorded utilization exceeds 90%. Clamp to 0–100. These are review thresholds, not structural predictions or certified assessments.
- **Grievance priority:** severity × 12 + capped household score (households/10, up to 20) + 10 points for essential service categories + up to 10 points for waiting time. Scores are capped at 100. Categorization uses transparent keywords; users can correct suggestions.
- **Demand:** usage ÷ capacity × 100. 90–100% is high demand (strictly over 90%); over 100% is shortfall. Units are explicit by service.
- **Coordination:** category-matched, available fictional crews are ranked by an illustrative hamlet-index distance. The displayed estimate assumes 20 km/h plus 10 minutes. It is not a geographic route or confirmed travel time.
- **Lifecycle:** Reported → Assigned → In progress → Resolved → Closed. Assignment requires an available compatible demo crew; resolution releases it.

## User roles

Role previews: Panchayat officer, field maintenance worker, village resident and demo administrator. UI controls vary by role, but **this is not a secure authentication or authorization system**. Never enter actual citizen identities or sensitive information.

## Testing

```sh
npm test
npm run build
# Optional browser verification (install Playwright in a separate test environment):
# npx playwright install chromium
# PLAYWRIGHT_MODULE=/path/to/playwright node tests/browser-smoke.cjs
```

The domain suite covers input validation, inspection scoring, essential-service priority, classification, demand thresholds, crew matching and valid status transitions. The optional Chromium smoke test exercises the actual site, including asset creation/update, grievance classification/assignment/closure, demand editing, persistence, role previews, audit, and desktop/mobile layout. Set `CHROMIUM_PATH` if using a separate Chromium binary.

Render deploy reports live; HTTP 200 and all four static files matched the locally tested files byte for byte. The desktop/mobile workflow also passed against the public URL through the test environment proxy (Chromium needed its proxy certificate exception).

## Architecture

```
site/
  index.html    accessible application shell
  app.js        UI, event handlers, browser-state persistence
  domain.js     portable deterministic decision rules + fictional seed data
  style.css     forest green, soil ochre and natural-paper rural theme
scripts/build.cjs   deterministic static publishing
server.js           dependency-free local HTTP server
tests/              Node rule tests + Chromium workflow smoke test
```

## SDG / LSDG alignment

Intended support for healthy villages (SDG 3), water-sufficient villages (SDG 6), self-sufficient infrastructure (SDG 9), clean and green communities (SDGs 11, 12), and village-level coordination. This is a prototype mapping, not a measured impact assessment or an official government partnership.

## Limitations and next steps

Fictional hamlets, assets and readings only; no IoT sensors, GPS, external reporting, real-world dispatch, real authentication, central database, offline synchronization or trained ML model. Rules must be calibrated with local officials before a pilot; production would need validated geospatial data, secure server-side role-based controls, privacy safeguards, field connectivity/sync, and Tamil/other regional-language support. The original urban project source remains in the repository history and archived branch, rather than being presented as a second active implementation here.
