# 🏙️ UrbanPulse AI
### Smart City Infrastructure Intelligence System

![Version](https://img.shields.io/badge/version-2.1.0-blue)
![Status](https://img.shields.io/badge/status-active-brightgreen)
![License](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB)
![Django](https://img.shields.io/badge/Django-5.0-092E20)
![Python](https://img.shields.io/badge/Python-3.11+-yellow)

> A full-stack Smart City platform that helps city governments manage infrastructure assets, process citizen complaints, monitor resource utilization, and coordinate emergency response — powered by a Python AI rule engine.

---

## 📸 Preview

| Module | Description |
|--------|-------------|
| 📡 Overview Dashboard | Live stats, city map, alert banners, weekly charts |
| 🩺 Health Analysis | AI rule engine scoring every infrastructure asset |
| 📊 Capacity Monitor | Real-time utilization across zones & resources |
| 🏗️ Infrastructure | Full CRUD management of city assets |
| 📢 Citizen Issues | Submit, track & manage complaints with AI classification |
| 🚨 Incident Response | AI response plan generation + team dispatch |
| ⚙️ Admin Panel | User management, activity logs, API status |

---

## 🚀 Quick Start

### Option 1 — Instant Demo (No Setup)
```bash
# Just open in any browser:
open urbanpulse_ai.html
```
Click a demo role button on the login screen and explore all modules immediately.

### Option 2 — Full Stack (Django + React)
```bash
# Clone the repo
git clone https://github.com/your-org/urbanpulse-ai.git
cd urbanpulse-ai

# Run with Docker
docker-compose up --build

# Frontend → http://localhost:3000
# Backend API → http://localhost:8000/api/
# Django Admin → http://localhost:8000/admin/
```

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      UrbanPulse AI                          │
│              Smart City Infrastructure System               │
└─────────────────────────────────────────────────────────────┘

Frontend (React.js)                Backend (Django REST)
┌──────────────────┐               ┌──────────────────────────┐
│  React 18        │ ←─ JWT ─────→ │  Django REST Framework   │
│  TailwindCSS     │               │  JWT Authentication       │
│  Chart.js        │               │  Role-Based Access        │
│  Leaflet.js      │               │  Activity Logging         │
└──────────────────┘               └──────────────────────────┘
                                              │
                                              ▼
                                 ┌──────────────────────────┐
                                 │  Python AI Rule Engine    │
                                 │  • Health Analysis        │
                                 │  • Priority Scoring       │
                                 │  • Issue Classification   │
                                 │  • Response Planning      │
                                 └──────────────────────────┘
                                              │
                                              ▼
                                 ┌──────────────────────────┐
                                 │  SQLite (Development)     │
                                 │  PostgreSQL (Production)  │
                                 └──────────────────────────┘
```

---

## 🧩 Modules

### 1. 🏗️ Urban Infrastructure Data Portal
Manage all city infrastructure assets with full CRUD operations.

**Asset Types:** Roads · Bridges · Street Lights · Water Pipelines · Hospitals · Traffic Signals · Power Lines · Sewage Systems

**Fields per Asset:**
- Asset ID, Name, Type, Zone
- GPS Coordinates (Latitude/Longitude)
- Condition Score (0–100)
- Status, Age, Capacity, Current Load
- Last & Next Inspection Dates
- Sensor Metadata (JSON)

---

### 2. 🔐 Secure Access & API Protection
JWT-based authentication with 4 role tiers.

| Role | Permissions |
|------|-------------|
| **Admin** | Full system access, user management |
| **City Officer** | Manage assets, assign teams, update issues |
| **Maintenance Team** | View assets, update issue progress |
| **Citizen** | Submit issues, track own complaints |

- JWT access tokens (60 min) + refresh tokens (7 days)
- Django middleware enforces role-based API access
- Activity logging for all user actions

---

### 3. 🩺 Infrastructure Health & Anomaly Analysis
Python rule engine that detects infrastructure problems automatically.

**Example Rules:**
```
Road condition_score < 40      → "Critical: Potholes detected"
Pipeline pressure > 120 PSI    → "Leak Suspected: Reduce pressure"
Bridge corrosion_level > 7     → "Structural integrity concern"
Traffic count > 1500/hr        → "Congestion detected"
Hospital beds > 90%            → "Overflow risk"
Inspection overdue > 2×        → "Critically overdue"
```

**Output per Asset:**
```json
{
  "health_level": "critical",
  "health_score": 22.4,
  "alerts": ["⚠️ Road condition critical", "🕳️ 14 potholes detected"],
  "recommendations": ["Emergency resurfacing within 30 days"],
  "predicted_failure_date": "2026-08-14"
}
```

---

### 4. 📢 Citizen Issue Processing System
Citizens report infrastructure problems; the system auto-classifies and prioritizes them.

**Issue Types:** Pothole · Water Leakage · Garbage Overflow · Street Light Failure · Road Damage · Flooding · Power Outage

**AI Priority Formula:**
```
Priority Score = (Severity × Zone_Importance × Citizen_Impact) / Max × 100
```

**Issue Lifecycle:**
```
Pending → Assigned → In Progress → Resolved → Closed
```

---

### 5. 📊 Infrastructure Capacity & Utilization Monitoring
Real-time monitoring of city resource loads across zones.

| Alert Level | Threshold | Action |
|-------------|-----------|--------|
| 🔴 Overload | > 90% | Immediate alert + auto-notify |
| 🟡 High Usage | > 75% | Warning issued |
| 🟢 Normal | ≤ 75% | No action needed |

**Resources Monitored:** Traffic · Water · Electricity · Public Transport · Waste Management · Hospital Beds

---

### 6. 🚨 Smart Response & Resource Coordination
AI-generated response plans with nearest-resource routing.

**When an incident is reported, the system:**
1. Identifies required team types for the issue
2. Uses Haversine formula to find nearest available teams
3. Calculates ETA based on distance + city speed
4. Generates step-by-step response plan
5. Allows admin to dispatch teams in one click

---

## 📁 Project Structure

```
UrbanPulse AI/
├── urbanpulse_ai.html          # Complete frontend (open in browser)
├── django_models.py            # All Django database models
├── django_views.py             # Complete REST API views
├── django_urls.py              # API endpoint routing
├── health_analysis_engine.py   # Python AI rule engine
├── SETUP_GUIDE.md              # Full setup & deployment guide
└── README.md                   # This file

backend/ (full Django project)
├── manage.py
├── requirements.txt
├── config/
│   ├── settings.py
│   └── urls.py
└── apps/
    ├── authentication/
    ├── infrastructure/
    ├── health_analysis/
    ├── citizen_issues/
    ├── monitoring/
    └── response_system/

frontend/ (React project)
└── src/
    ├── components/
    ├── pages/
    ├── services/
    ├── hooks/
    ├── context/
    └── utils/
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register new user |
| POST | `/api/auth/login/` | Login → returns JWT tokens |
| POST | `/api/auth/refresh/` | Refresh access token |
| GET | `/api/auth/profile/` | Get current user profile |

### Infrastructure
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/infrastructure/` | List all assets |
| POST | `/api/infrastructure/` | Create asset |
| GET | `/api/infrastructure/{id}/` | Asset detail |
| PUT | `/api/infrastructure/{id}/` | Update asset |
| DELETE | `/api/infrastructure/{id}/` | Delete asset |
| GET | `/api/infrastructure/dashboard_stats/` | Stats overview |

### Health Analysis
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health/{asset_id}/` | Analyze specific asset |
| POST | `/api/health/analyze/` | Ad-hoc analysis |
| GET | `/api/health/overview/` | All assets summary |

### Citizen Issues
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/issues/` | List issues |
| POST | `/api/issues/` | Submit new issue |
| PATCH | `/api/issues/{id}/update_status/` | Update status |
| GET | `/api/issues/stats/` | Issue statistics |

### Capacity & Response
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/capacity/` | Current readings |
| POST | `/api/response/suggest/` | AI response plan |
| POST | `/api/response/dispatch/` | Dispatch teams |
| GET | `/api/admin/dashboard/` | Admin overview |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TailwindCSS, Chart.js, Leaflet.js |
| **Backend** | Django 5, Django REST Framework |
| **Auth** | JWT (djangorestframework-simplejwt) |
| **Database** | SQLite (dev) / PostgreSQL (prod) |
| **AI Engine** | Python rule-based analysis |
| **Deployment** | Docker, Nginx, Gunicorn |

---

## ⚙️ Backend Installation

```bash
# 1. Create virtual environment
python -m venv venv
source venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.example .env

# 4. Run migrations
python manage.py makemigrations
python manage.py migrate

# 5. Create admin user
python manage.py createsuperuser

# 6. Start server
python manage.py runserver
```

### requirements.txt
```
Django==5.0.1
djangorestframework==3.14.0
djangorestframework-simplejwt==5.3.1
django-cors-headers==4.3.1
Pillow==10.2.0
python-dotenv==1.0.1
psycopg2-binary==2.9.9
```

---

## 🌐 Frontend Installation

```bash
cd frontend
npm install
npm start        # Development → http://localhost:3000
npm run build    # Production build
```

---

## 🐳 Docker Deployment

```bash
docker-compose up --build
```

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:15
  backend:
    build: ./backend
    command: gunicorn config.wsgi:application --bind 0.0.0.0:8000
  frontend:
    build: ./frontend
  nginx:
    image: nginx:alpine
```

---

## 🔑 Environment Variables

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
DATABASE_URL=sqlite:///db.sqlite3
JWT_ACCESS_TOKEN_LIFETIME=60
JWT_REFRESH_TOKEN_LIFETIME=7
CORS_ALLOWED_ORIGINS=http://localhost:3000
MEDIA_ROOT=media/
```

---

## 🤖 AI Features

### Health Rule Engine
- Age-based degradation penalty (exponential curve)
- Inspection overdue detection with penalty scoring
- Asset-type-specific anomaly rules (14+ rules)
- Predictive failure date estimation
- Auto-recommendation generation

### Priority Scoring
```python
Priority = Severity[1-9] × Zone_Importance[0.6-1.8] × Citizen_Impact[1-2]
# Normalized to 0-100 scale
```

### Issue Auto-Classification
```python
# Keyword matching → detected issue type
"There's a huge hole in the road" → pothole
"Water bursting from pipe"        → water_leakage
"Street lights all dark"          → street_light_failure
```

### Smart Response Planning
- Haversine distance calculation to nearest teams
- ETA estimation based on city average speed
- Step-by-step response procedure generation
- Nearest hospital & police station lookup

---

## 📊 Database Schema (Key Tables)

```
users                    infrastructure_assets
─────────────────        ──────────────────────────
id (UUID)                id, asset_id
username                 name, asset_type
role                     status, zone
zone                     latitude, longitude
                         condition_score (0-100)
                         capacity, current_load
                         metadata (JSON)

citizen_issues           health_analysis_results
──────────────────       ──────────────────────────
issue_id                 asset_id (FK)
citizen_id (FK)          health_level
issue_type               health_score
status                   alerts (JSON)
priority_score           recommendations (JSON)
ai_category              predicted_failure_date

capacity_readings        response_teams
──────────────────       ──────────────────────────
zone                     team_id, name
resource_type            team_type
usage_percent            status
is_overload              latitude, longitude
```

---

## 👥 User Roles & Demo Login

| Role | Username | Access |
|------|----------|--------|
| Admin | admin | Full system access |
| City Officer | officer | Manage assets & dispatch |
| Maintenance | maintenance | View & update progress |
| Citizen | citizen | Submit & track issues |

---

## 📄 License

MIT License — free to use, modify and distribute.

---

## 🙌 Built With

- [Django](https://www.djangoproject.com/) — Backend framework
- [React](https://react.dev/) — Frontend library
- [Chart.js](https://www.chartjs.org/) — Data visualization
- [Leaflet.js](https://leafletjs.com/) — Interactive maps
- [TailwindCSS](https://tailwindcss.com/) — Utility-first CSS

---

> **UrbanPulse AI** — Making cities smarter, safer, and more responsive. 🏙️

