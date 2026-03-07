# UrbanPulse AI — Complete Setup & Deployment Guide

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      UrbanPulse AI                          │
│              Smart City Infrastructure System               │
└─────────────────────────────────────────────────────────────┘

Frontend (React.js)                Backend (Django REST)
┌──────────────┐                  ┌──────────────────────────┐
│  React Pages │ ←── JWT ──────→  │  Django REST Framework   │
│  Chart.js    │                  │  JWT Auth Middleware      │
│  Leaflet.js  │                  │  Role-Based Access        │
│  TailwindCSS │                  └──────────────────────────┘
└──────────────┘                           │
                                           ▼
                              ┌──────────────────────────┐
                              │  Python Rule Engine       │
                              │  Health Analysis          │
                              │  Priority Scoring         │
                              │  Response Planning        │
                              └──────────────────────────┘
                                           │
                                           ▼
                              ┌──────────────────────────┐
                              │  SQLite (Dev)             │
                              │  PostgreSQL (Prod)        │
                              └──────────────────────────┘
```

---

## Backend Folder Structure

```
backend/
├── manage.py
├── requirements.txt
├── config/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── apps/
│   ├── authentication/
│   │   ├── models.py      (User, ActivityLog)
│   │   ├── views.py       (Register, Login, Profile)
│   │   ├── urls.py
│   │   └── middleware.py  (RoleCheckMiddleware)
│   ├── infrastructure/
│   │   ├── models.py      (InfrastructureAsset)
│   │   ├── views.py       (AssetViewSet)
│   │   ├── serializers.py
│   │   └── urls.py
│   ├── health_analysis/
│   │   ├── engine.py      (Rule-based analysis)
│   │   ├── views.py       (HealthAnalysisView)
│   │   └── urls.py
│   ├── citizen_issues/
│   │   ├── models.py      (CitizenIssue, Comment)
│   │   ├── views.py       (IssueViewSet)
│   │   ├── ai_classifier.py
│   │   └── urls.py
│   ├── monitoring/
│   │   ├── models.py      (CapacityReading)
│   │   ├── views.py       (CapacityView)
│   │   └── urls.py
│   └── response_system/
│       ├── models.py      (ResponseTeam, IncidentResponse)
│       ├── views.py       (ResponseViewSet)
│       ├── planner.py     (AI response planner)
│       └── urls.py
```

## Frontend Folder Structure

```
frontend/
├── package.json
├── public/
│   └── index.html
└── src/
    ├── App.jsx
    ├── index.jsx
    ├── components/
    │   ├── Sidebar.jsx
    │   ├── TopBar.jsx
    │   ├── CityMap.jsx
    │   ├── DonutChart.jsx
    │   ├── LineChart.jsx
    │   ├── BarChart.jsx
    │   ├── HealthRing.jsx
    │   ├── StatusBadge.jsx
    │   └── AlertBanner.jsx
    ├── pages/
    │   ├── LoginPage.jsx
    │   ├── OverviewPage.jsx
    │   ├── InfrastructurePage.jsx
    │   ├── HealthPage.jsx
    │   ├── CitizenIssuePage.jsx
    │   ├── CapacityPage.jsx
    │   ├── ResponsePage.jsx
    │   └── AdminPage.jsx
    ├── services/
    │   ├── api.js          (Axios instance)
    │   ├── auth.js
    │   ├── infrastructure.js
    │   ├── issues.js
    │   ├── health.js
    │   ├── capacity.js
    │   └── response.js
    ├── hooks/
    │   ├── useAuth.js
    │   ├── useInfrastructure.js
    │   └── useWebSocket.js
    ├── context/
    │   └── AuthContext.jsx
    └── utils/
        ├── formatters.js
        ├── constants.js
        └── mapUtils.js
```

---

## Installation

### Backend Setup

```bash
# 1. Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# 2. Install dependencies
pip install -r requirements.txt

# 3. Setup environment
cp .env.example .env
# Edit .env with your settings

# 4. Run migrations
python manage.py makemigrations
python manage.py migrate

# 5. Create superuser
python manage.py createsuperuser

# 6. Load sample data (optional)
python manage.py loaddata fixtures/sample_data.json

# 7. Start server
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
# For PostgreSQL production:
# psycopg2-binary==2.9.9
# For ML features (optional):
# scikit-learn==1.4.0
# pandas==2.2.0
```

### Frontend Setup

```bash
cd frontend
npm install
npm start          # development
npm run build      # production build
```

### package.json dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.0",
    "axios": "^1.6.5",
    "chart.js": "^4.4.1",
    "react-chartjs-2": "^5.2.0",
    "leaflet": "^1.9.4",
    "react-leaflet": "^4.2.1",
    "tailwindcss": "^3.4.1"
  }
}
```

---

## Environment Variables (.env)

```env
SECRET_KEY=your-django-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (SQLite for dev)
DATABASE_URL=sqlite:///db.sqlite3

# PostgreSQL for production
# DATABASE_URL=postgresql://user:password@localhost:5432/urbanpulse

# JWT Settings
JWT_ACCESS_TOKEN_LIFETIME=60     # minutes
JWT_REFRESH_TOKEN_LIFETIME=7     # days

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000

# File uploads
MEDIA_ROOT=media/
MEDIA_URL=/media/
```

---

## Django Settings (key sections)

```python
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'apps.authentication',
    'apps.infrastructure',
    'apps.health_analysis',
    'apps.citizen_issues',
    'apps.monitoring',
    'apps.response_system',
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'AUTH_HEADER_TYPES': ('Bearer',),
}
```

---

## Database Schema (key tables)

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY,
    username VARCHAR(150) UNIQUE,
    email VARCHAR(254),
    role VARCHAR(20),  -- admin|officer|maintenance|citizen
    zone VARCHAR(100),
    is_verified BOOLEAN
);

-- Infrastructure Assets
CREATE TABLE infrastructure_assets (
    id SERIAL PRIMARY KEY,
    asset_id VARCHAR(20) UNIQUE,
    name VARCHAR(200),
    asset_type VARCHAR(30),  -- road|bridge|water_pipeline|...
    status VARCHAR(20),
    zone VARCHAR(100),
    latitude FLOAT, longitude FLOAT,
    condition_score INTEGER,  -- 0-100
    age_years INTEGER,
    capacity INTEGER, current_load INTEGER,
    metadata JSONB,
    last_inspection_date DATE
);

-- Citizen Issues
CREATE TABLE citizen_issues (
    id SERIAL PRIMARY KEY,
    issue_id VARCHAR(20) UNIQUE,
    citizen_id UUID REFERENCES users(id),
    issue_type VARCHAR(30),
    title VARCHAR(200),
    description TEXT,
    latitude FLOAT, longitude FLOAT,
    zone VARCHAR(100),
    status VARCHAR(20),  -- pending|assigned|in_progress|resolved
    priority VARCHAR(10),
    priority_score FLOAT,  -- AI-computed 0-100
    ai_category VARCHAR(50),
    assigned_team_id INTEGER REFERENCES response_teams(id),
    created_at TIMESTAMP
);

-- Health Analysis Results
CREATE TABLE health_analysis_results (
    id SERIAL PRIMARY KEY,
    asset_id INTEGER REFERENCES infrastructure_assets(id),
    health_level VARCHAR(20),
    health_score FLOAT,
    alerts JSONB,
    recommendations JSONB,
    risk_factors JSONB,
    predicted_failure_date DATE,
    analyzed_at TIMESTAMP
);

-- Capacity Readings
CREATE TABLE capacity_readings (
    id SERIAL PRIMARY KEY,
    asset_id INTEGER REFERENCES infrastructure_assets(id),
    resource_type VARCHAR(30),
    zone VARCHAR(100),
    usage_value FLOAT,
    capacity_value FLOAT,
    usage_percent FLOAT,
    is_overload BOOLEAN,
    recorded_at TIMESTAMP
);

-- Response Teams
CREATE TABLE response_teams (
    id SERIAL PRIMARY KEY,
    team_id VARCHAR(20) UNIQUE,
    name VARCHAR(100),
    team_type VARCHAR(20),
    status VARCHAR(20),
    latitude FLOAT, longitude FLOAT,
    zone VARCHAR(100)
);
```

---

## API Response Examples

### POST /api/auth/login/
```json
{
  "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-here",
    "username": "admin_chen",
    "role": "admin",
    "zone": "Downtown"
  }
}
```

### GET /api/health/{asset_id}/
```json
{
  "asset_id": "RD-001",
  "asset_name": "Main Boulevard Zone A",
  "health_level": "critical",
  "health_score": 22.4,
  "alerts": [
    "⚠️ Road condition critical — potholes detected",
    "🔴 Inspection overdue by 156 days",
    "🕳️ 14 potholes on this segment"
  ],
  "recommendations": [
    "🚨 Emergency resurfacing within 30 days",
    "Notify City Infrastructure Officer"
  ],
  "risk_factors": {
    "age": "Asset is 12 years old — elevated degradation risk",
    "inspection": "Last inspected: 2024-06-10"
  },
  "predicted_failure_date": "2026-08-14",
  "analysis_summary": "Asset: Main Boulevard Zone A\nHealth: CRITICAL (22/100)\n⚠️ 3 active alerts requiring immediate attention."
}
```

### POST /api/issues/ (Submit citizen issue)
```json
{
  "message": "Issue reported successfully",
  "issue_id": "ISS-00006",
  "detected_type": "water_leakage",
  "priority_score": 87.4,
  "priority": "critical",
  "status": "pending"
}
```

### POST /api/response/suggest/
```json
{
  "issue_id": "ISS-00002",
  "issue_type": "water_leakage",
  "priority": "critical",
  "response_plan": {
    "recommended_teams": [
      {
        "team_id": "UTL-001",
        "team_name": "Utility Team 1",
        "team_type": "utility",
        "distance_km": 1.2,
        "eta_minutes": 8,
        "contact": "555-0501"
      }
    ],
    "urgency": "HIGH",
    "estimated_resolution_hours": 2,
    "response_steps": [
      "1. Shut off water supply to affected zone",
      "2. Deploy utility team to locate leak source",
      "3. Cordon off affected area",
      "4. Repair pipeline breach",
      "5. Restore supply and verify pressure"
    ],
    "nearest_hospital": { "name": "City Hospital Annex", "distance_km": 2.1 },
    "nearest_police": { "name": "Police Unit C", "distance_km": 1.8 }
  }
}
```

---

## Deployment (Production)

### Docker Compose

```yaml
version: '3.8'
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: urbanpulse
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: securepassword
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    command: gunicorn config.wsgi:application --bind 0.0.0.0:8000
    environment:
      DATABASE_URL: postgresql://postgres:securepassword@db:5432/urbanpulse
      SECRET_KEY: your-production-secret-key
      DEBUG: 'False'
    depends_on:
      - db
    ports:
      - "8000:8000"

  frontend:
    build: ./frontend
    ports:
      - "3000:80"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf

volumes:
  postgres_data:
```

### Cloud Deployment Options
- **Backend**: Railway, Render, AWS Elastic Beanstalk, Heroku
- **Frontend**: Vercel, Netlify, AWS S3 + CloudFront
- **Database**: Supabase, AWS RDS, Railway PostgreSQL

---

## AI Features

### Rule Engine (health_analysis.py)
```
If road_condition_score < 40 → "Critical: Emergency repair needed"
If inspection_overdue > 2x threshold → "Inspection critically overdue"
If pipeline_pressure > 120 PSI → "Leak risk: Reduce pressure"
If pipeline_pressure < 20 PSI → "Low pressure: Possible breach"
If hospital_bed_utilization > 90% → "Overflow risk: Alert nearby hospitals"
If traffic_count > 1500/hr → "Congestion: Rerouting recommended"
```

### Priority Score Formula
```
Priority = (Severity[1-9] × Zone_Importance[0.6-1.8] × Citizen_Impact[1-2]) / 32.4 × 100
```

### AI Issue Classifier
```python
KEYWORDS = {
    'water_leakage': ['leak','water','pipe','burst'],
    'pothole': ['pothole','hole','crater'],
    'street_light_failure': ['light','lamp','dark'],
    ...
}
# Highest keyword match = detected issue type
```

---

## Hackathon Quick Start

1. Open `urbanpulse_ai.html` in any browser — **zero setup needed!**
2. Click any demo role button to log in
3. Explore all 6 modules:
   - 📡 Overview — live stats & map
   - 🩺 Health Analysis — click any asset, run AI engine
   - 📊 Capacity Monitor — real-time utilization charts
   - 🏗️ Infrastructure — CRUD asset management
   - 📢 Citizen Issues — report & track (AI classifies automatically)
   - 🚨 Incident Response — AI generates response plan, dispatch teams
   - ⚙️ Admin — user management & activity log

For full stack:
```bash
git clone <repo>
cd urbanpulse
docker-compose up --build
```
Frontend: http://localhost:3000
Backend API: http://localhost:8000/api/
Admin: http://localhost:8000/admin/
