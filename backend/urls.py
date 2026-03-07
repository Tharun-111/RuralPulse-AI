"""
UrbanPulse AI - URL Configuration
Complete REST API endpoint routing
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView, CustomTokenObtainView, UserProfileView,
    InfrastructureAssetViewSet, HealthAnalysisView, AllHealthStatusView,
    CitizenIssueViewSet, CapacityMonitoringView,
    ResponseTeamViewSet, SuggestResponseView, DispatchTeamView,
    AdminDashboardView,
)

router = DefaultRouter()
router.register(r'infrastructure', InfrastructureAssetViewSet, basename='infrastructure')
router.register(r'issues', CitizenIssueViewSet, basename='issues')
router.register(r'teams', ResponseTeamViewSet, basename='teams')

urlpatterns = [
    # ─── Auth ───────────────────────────────────
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', CustomTokenObtainView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/profile/', UserProfileView.as_view(), name='profile'),

    # ─── Infrastructure ──────────────────────────
    # GET/POST  /api/infrastructure/
    # GET/PUT/DELETE /api/infrastructure/{id}/
    # GET /api/infrastructure/dashboard_stats/

    # ─── Health Analysis ─────────────────────────
    path('health/<int:asset_id>/', HealthAnalysisView.as_view(), name='health_asset'),
    path('health/analyze/', HealthAnalysisView.as_view(), name='health_analyze'),
    path('health/overview/', AllHealthStatusView.as_view(), name='health_overview'),

    # ─── Citizen Issues ──────────────────────────
    # GET/POST  /api/issues/
    # GET/PUT/DELETE /api/issues/{id}/
    # PATCH /api/issues/{id}/update_status/
    # GET /api/issues/stats/

    # ─── Capacity Monitoring ─────────────────────
    path('capacity/', CapacityMonitoringView.as_view(), name='capacity'),
    path('capacity/history/', CapacityMonitoringView.as_view(), name='capacity_history'),

    # ─── Response Coordination ───────────────────
    path('response/suggest/', SuggestResponseView.as_view(), name='suggest_response'),
    path('response/dispatch/', DispatchTeamView.as_view(), name='dispatch'),

    # ─── Admin ───────────────────────────────────
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin_dashboard'),

    # ─── Router ──────────────────────────────────
    path('', include(router.urls)),
]

"""
Complete API Reference:

POST   /api/auth/register/              → Register new user
POST   /api/auth/login/                 → Login (returns JWT tokens)
POST   /api/auth/refresh/               → Refresh access token
GET    /api/auth/profile/               → Get current user profile
PUT    /api/auth/profile/               → Update user profile

GET    /api/infrastructure/             → List all assets
POST   /api/infrastructure/             → Create asset [Officer/Admin]
GET    /api/infrastructure/{id}/        → Get asset detail
PUT    /api/infrastructure/{id}/        → Update asset [Officer/Admin]
DELETE /api/infrastructure/{id}/        → Delete asset [Admin]
GET    /api/infrastructure/dashboard_stats/ → Stats overview

GET    /api/health/{asset_id}/          → Analyze specific asset health
POST   /api/health/analyze/             → Ad-hoc analysis
GET    /api/health/overview/            → All assets health summary

GET    /api/issues/                     → List issues
POST   /api/issues/                     → Submit issue (all authenticated)
GET    /api/issues/{id}/                → Issue detail
PATCH  /api/issues/{id}/update_status/  → Update status [Officer/Admin]
GET    /api/issues/stats/               → Issue statistics

GET    /api/capacity/                   → Current capacity readings
POST   /api/capacity/                   → Record new reading [Officer/Admin]
GET    /api/capacity/history/           → Historical data

GET    /api/teams/                      → List response teams
POST   /api/teams/                      → Add team [Admin]
POST   /api/response/suggest/           → AI response plan suggestion
POST   /api/response/dispatch/          → Dispatch teams to incident

GET    /api/admin/dashboard/            → Full admin stats [Admin only]
"""
