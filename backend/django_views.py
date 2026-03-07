"""
UrbanPulse AI - Django REST Framework API Views
Complete REST API for all 6 modules
"""

from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import get_user_model
from django.db.models import Avg, Count, Q
from django.utils import timezone
from datetime import datetime

from .models import (
    InfrastructureAsset, HealthAnalysisResult, CitizenIssue,
    IssueComment, CapacityReading, ResponseTeam, IncidentResponse, ActivityLog
)
from .health_analysis import (
    analyze_infrastructure_health, calculate_priority_score,
    classify_issue_type, suggest_response_plan
)

User = get_user_model()


# ─────────────────────────────────────────────
# Permissions
# ─────────────────────────────────────────────

class IsAdminOrOfficer(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'officer']


class IsAdminOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class IsMaintenance(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'officer', 'maintenance']


# ─────────────────────────────────────────────
# Module 2: Authentication
# ─────────────────────────────────────────────

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        if User.objects.filter(username=data.get('username')).exists():
            return Response({'error': 'Username already taken'}, status=400)
        if User.objects.filter(email=data.get('email')).exists():
            return Response({'error': 'Email already registered'}, status=400)

        user = User.objects.create_user(
            username=data['username'],
            email=data.get('email', ''),
            password=data['password'],
            first_name=data.get('first_name', ''),
            last_name=data.get('last_name', ''),
            role=data.get('role', 'citizen'),
            phone=data.get('phone', ''),
            zone=data.get('zone', ''),
        )
        refresh = RefreshToken.for_user(user)
        ActivityLog.objects.create(
            user=user, action='User registered', module='auth',
            ip_address=request.META.get('REMOTE_ADDR')
        )
        return Response({
            'message': 'Registration successful',
            'user': {
                'id': str(user.id), 'username': user.username,
                'email': user.email, 'role': user.role,
            },
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        }, status=201)


class CustomTokenObtainView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            user = User.objects.get(username=request.data['username'])
            response.data['user'] = {
                'id': str(user.id), 'username': user.username,
                'email': user.email, 'role': user.role, 'zone': user.zone,
            }
            ActivityLog.objects.create(
                user=user, action='User logged in', module='auth',
                ip_address=request.META.get('REMOTE_ADDR')
            )
        return response


class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            'id': str(user.id), 'username': user.username,
            'email': user.email, 'first_name': user.first_name,
            'last_name': user.last_name, 'role': user.role,
            'phone': user.phone, 'zone': user.zone,
            'date_joined': user.date_joined,
        })

    def put(self, request):
        user = request.user
        for field in ['first_name', 'last_name', 'phone', 'zone']:
            if field in request.data:
                setattr(user, field, request.data[field])
        user.save()
        return Response({'message': 'Profile updated'})


# ─────────────────────────────────────────────
# Module 1: Infrastructure Assets
# ─────────────────────────────────────────────

class InfrastructureAssetViewSet(viewsets.ModelViewSet):
    queryset = InfrastructureAsset.objects.all()
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrOfficer()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        asset = serializer.save(created_by=self.request.user)
        ActivityLog.objects.create(
            user=self.request.user,
            action=f'Created infrastructure asset: {asset.asset_id}',
            module='infrastructure'
        )

    def list(self, request):
        qs = self.queryset
        asset_type = request.query_params.get('type')
        status_filter = request.query_params.get('status')
        zone = request.query_params.get('zone')
        
        if asset_type:
            qs = qs.filter(asset_type=asset_type)
        if status_filter:
            qs = qs.filter(status=status_filter)
        if zone:
            qs = qs.filter(zone__icontains=zone)

        data = []
        for asset in qs:
            data.append({
                'id': asset.id,
                'asset_id': asset.asset_id,
                'name': asset.name,
                'asset_type': asset.asset_type,
                'status': asset.status,
                'zone': asset.zone,
                'latitude': asset.latitude,
                'longitude': asset.longitude,
                'address': asset.address,
                'condition_score': asset.condition_score,
                'age_years': asset.age_years,
                'last_inspection_date': asset.last_inspection_date,
                'utilization_percent': asset.utilization_percent,
                'created_at': asset.created_at,
            })
        return Response(data)

    def retrieve(self, request, pk=None):
        asset = self.get_object()
        # Include latest health analysis
        latest_health = asset.health_analyses.first()
        return Response({
            'id': asset.id,
            'asset_id': asset.asset_id,
            'name': asset.name,
            'asset_type': asset.asset_type,
            'status': asset.status,
            'zone': asset.zone,
            'latitude': asset.latitude,
            'longitude': asset.longitude,
            'address': asset.address,
            'condition_score': asset.condition_score,
            'age_years': asset.age_years,
            'capacity': asset.capacity,
            'current_load': asset.current_load,
            'utilization_percent': asset.utilization_percent,
            'last_inspection_date': asset.last_inspection_date,
            'next_inspection_date': asset.next_inspection_date,
            'metadata': asset.metadata,
            'latest_health': {
                'health_level': latest_health.health_level,
                'health_score': latest_health.health_score,
                'alerts': latest_health.alerts,
                'analyzed_at': latest_health.analyzed_at,
            } if latest_health else None,
            'created_at': asset.created_at,
        })

    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        """Infrastructure overview dashboard statistics."""
        total = InfrastructureAsset.objects.count()
        by_status = dict(InfrastructureAsset.objects.values_list('status').annotate(c=Count('id')).values_list('status', 'c'))
        by_type = dict(InfrastructureAsset.objects.values_list('asset_type').annotate(c=Count('id')).values_list('asset_type', 'c'))
        critical_count = InfrastructureAsset.objects.filter(condition_score__lt=40).count()
        avg_condition = InfrastructureAsset.objects.aggregate(avg=Avg('condition_score'))['avg'] or 0
        
        return Response({
            'total_assets': total,
            'by_status': by_status,
            'by_type': by_type,
            'critical_count': critical_count,
            'average_condition_score': round(avg_condition, 1),
            'operational_percent': round((by_status.get('operational', 0) / max(total, 1)) * 100, 1),
        })


# ─────────────────────────────────────────────
# Module 3: Health Analysis
# ─────────────────────────────────────────────

class HealthAnalysisView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, asset_id):
        """Get health analysis for a specific asset."""
        try:
            asset = InfrastructureAsset.objects.get(pk=asset_id)
        except InfrastructureAsset.DoesNotExist:
            return Response({'error': 'Asset not found'}, status=404)

        asset_data = {
            'name': asset.name,
            'asset_type': asset.asset_type,
            'condition_score': asset.condition_score,
            'age_years': asset.age_years,
            'last_inspection_date': str(asset.last_inspection_date) if asset.last_inspection_date else None,
            'capacity': asset.capacity,
            'current_load': asset.current_load,
            'metadata': asset.metadata,
        }
        result = analyze_infrastructure_health(asset_data)

        # Save to DB
        health_record = HealthAnalysisResult.objects.create(
            asset=asset,
            health_level=result['health_level'],
            health_score=result['health_score'],
            alerts=result['alerts'],
            recommendations=result['recommendations'],
            risk_factors=result['risk_factors'],
        )

        # Auto-update asset status based on health
        if result['health_level'] == 'critical':
            asset.status = 'critical'
            asset.save()

        return Response({
            'asset_id': asset.asset_id,
            'asset_name': asset.name,
            **result,
            'analysis_id': health_record.id,
            'timestamp': health_record.analyzed_at,
        })

    def post(self, request):
        """Batch analyze multiple assets or ad-hoc analysis."""
        asset_data = request.data
        result = analyze_infrastructure_health(asset_data)
        return Response(result)


class AllHealthStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """Get health overview for all assets."""
        assets = InfrastructureAsset.objects.all()
        results = []
        
        for asset in assets:
            latest = asset.health_analyses.first()
            results.append({
                'asset_id': asset.asset_id,
                'name': asset.name,
                'asset_type': asset.asset_type,
                'zone': asset.zone,
                'condition_score': asset.condition_score,
                'health_level': latest.health_level if latest else 'unknown',
                'health_score': latest.health_score if latest else asset.condition_score,
                'alert_count': len(latest.alerts) if latest else 0,
                'latitude': asset.latitude,
                'longitude': asset.longitude,
            })

        health_summary = {}
        for r in results:
            lvl = r['health_level']
            health_summary[lvl] = health_summary.get(lvl, 0) + 1

        return Response({
            'assets': results,
            'summary': health_summary,
            'total': len(results),
        })


# ─────────────────────────────────────────────
# Module 4: Citizen Issues
# ─────────────────────────────────────────────

class CitizenIssueViewSet(viewsets.ModelViewSet):
    queryset = CitizenIssue.objects.all()

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsAdminOrOfficer()]
        return [permissions.IsAuthenticated()]

    def create(self, request):
        data = request.data
        description = data.get('description', '')
        
        # AI: auto-classify issue type
        detected_type = classify_issue_type(description)
        issue_type = data.get('issue_type', detected_type)
        
        # AI: calculate priority score
        zone = data.get('zone', 'residential')
        priority_score = calculate_priority_score(
            issue_type, zone,
            citizen_impact=data.get('citizen_impact', 1)
        )
        
        # Determine priority label from score
        if priority_score > 75:
            priority = 'critical'
        elif priority_score > 50:
            priority = 'high'
        elif priority_score > 25:
            priority = 'medium'
        else:
            priority = 'low'

        # Generate issue ID
        count = CitizenIssue.objects.count() + 1
        issue_id = f"ISS-{count:05d}"

        issue = CitizenIssue.objects.create(
            issue_id=issue_id,
            citizen=request.user,
            issue_type=issue_type,
            title=data.get('title', f'{issue_type} reported'),
            description=description,
            latitude=data.get('latitude', 0),
            longitude=data.get('longitude', 0),
            address=data.get('address', ''),
            zone=zone,
            priority=priority,
            priority_score=priority_score,
            ai_category=detected_type,
        )

        ActivityLog.objects.create(
            user=request.user,
            action=f'Citizen reported issue: {issue_id}',
            module='citizen_issues'
        )

        return Response({
            'message': 'Issue reported successfully',
            'issue_id': issue_id,
            'detected_type': detected_type,
            'priority_score': priority_score,
            'priority': priority,
            'status': 'pending',
        }, status=201)

    def list(self, request):
        qs = self.queryset
        
        # Filtering
        if request.user.role == 'citizen':
            qs = qs.filter(citizen=request.user)
        
        status_filter = request.query_params.get('status')
        issue_type = request.query_params.get('type')
        zone = request.query_params.get('zone')
        
        if status_filter:
            qs = qs.filter(status=status_filter)
        if issue_type:
            qs = qs.filter(issue_type=issue_type)
        if zone:
            qs = qs.filter(zone__icontains=zone)

        data = [{
            'id': issue.id,
            'issue_id': issue.issue_id,
            'issue_type': issue.issue_type,
            'title': issue.title,
            'status': issue.status,
            'priority': issue.priority,
            'priority_score': issue.priority_score,
            'zone': issue.zone,
            'address': issue.address,
            'latitude': issue.latitude,
            'longitude': issue.longitude,
            'citizen': issue.citizen.username if issue.citizen else 'Anonymous',
            'assigned_team': issue.assigned_team.name if issue.assigned_team else None,
            'created_at': issue.created_at,
            'updated_at': issue.updated_at,
        } for issue in qs]
        
        return Response(data)

    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        """Update issue status — officers/admin only."""
        if request.user.role not in ['admin', 'officer', 'maintenance']:
            return Response({'error': 'Permission denied'}, status=403)
        
        issue = self.get_object()
        new_status = request.data.get('status')
        team_id = request.data.get('team_id')
        
        if new_status:
            issue.status = new_status
        if team_id:
            try:
                team = ResponseTeam.objects.get(pk=team_id)
                issue.assigned_team = team
            except ResponseTeam.DoesNotExist:
                pass
        if new_status == 'resolved':
            issue.resolved_at = timezone.now()
        
        issue.save()
        return Response({'message': 'Issue updated', 'status': issue.status})

    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Issue statistics dashboard."""
        total = CitizenIssue.objects.count()
        by_status = dict(CitizenIssue.objects.values_list('status').annotate(c=Count('id')).values_list('status', 'c'))
        by_type = dict(CitizenIssue.objects.values_list('issue_type').annotate(c=Count('id')).values_list('issue_type', 'c'))
        by_priority = dict(CitizenIssue.objects.values_list('priority').annotate(c=Count('id')).values_list('priority', 'c'))
        
        return Response({
            'total': total,
            'by_status': by_status,
            'by_type': by_type,
            'by_priority': by_priority,
            'pending': by_status.get('pending', 0),
            'in_progress': by_status.get('in_progress', 0),
            'resolved': by_status.get('resolved', 0),
            'resolution_rate': round(by_status.get('resolved', 0) / max(total, 1) * 100, 1),
        })


# ─────────────────────────────────────────────
# Module 5: Capacity Monitoring
# ─────────────────────────────────────────────

class CapacityMonitoringView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """Get current capacity readings across all zones."""
        zone = request.query_params.get('zone')
        resource_type = request.query_params.get('resource_type')
        
        qs = CapacityReading.objects.order_by('zone', 'resource_type', '-recorded_at')
        if zone:
            qs = qs.filter(zone__icontains=zone)
        if resource_type:
            qs = qs.filter(resource_type=resource_type)

        # Get latest reading per zone+resource
        seen = set()
        readings = []
        for r in qs:
            key = f"{r.zone}-{r.resource_type}"
            if key not in seen:
                seen.add(key)
                readings.append({
                    'id': r.id,
                    'zone': r.zone,
                    'resource_type': r.resource_type,
                    'usage_value': r.usage_value,
                    'capacity_value': r.capacity_value,
                    'usage_percent': r.usage_percent,
                    'is_overload': r.is_overload,
                    'is_high_usage': r.is_high_usage,
                    'status': 'overload' if r.is_overload else ('high' if r.is_high_usage else 'normal'),
                    'recorded_at': r.recorded_at,
                })

        overload_count = sum(1 for r in readings if r['is_overload'])
        high_usage_count = sum(1 for r in readings if r['is_high_usage'])

        return Response({
            'readings': readings,
            'total_zones': len(set(r['zone'] for r in readings)),
            'overload_count': overload_count,
            'high_usage_count': high_usage_count,
            'alerts': [r for r in readings if r['is_overload']],
        })

    def post(self, request):
        """Record a new capacity reading (for IoT/sensor ingestion)."""
        if request.user.role not in ['admin', 'officer']:
            return Response({'error': 'Permission denied'}, status=403)
        
        data = request.data
        reading = CapacityReading.objects.create(
            zone=data['zone'],
            resource_type=data['resource_type'],
            usage_value=data['usage_value'],
            capacity_value=data['capacity_value'],
        )
        return Response({
            'message': 'Reading recorded',
            'usage_percent': reading.usage_percent,
            'is_overload': reading.is_overload,
        }, status=201)

    @action(detail=False, methods=['get'])
    def history(self, request):
        """Get historical capacity data for charts."""
        zone = request.query_params.get('zone', '')
        resource_type = request.query_params.get('resource_type', 'traffic')
        limit = int(request.query_params.get('limit', 24))
        
        readings = CapacityReading.objects.filter(
            zone__icontains=zone,
            resource_type=resource_type
        ).order_by('-recorded_at')[:limit]
        
        return Response([{
            'timestamp': r.recorded_at,
            'usage_percent': r.usage_percent,
            'usage_value': r.usage_value,
        } for r in reversed(list(readings))])


# ─────────────────────────────────────────────
# Module 6: Smart Response & Resource Coordination
# ─────────────────────────────────────────────

class ResponseTeamViewSet(viewsets.ModelViewSet):
    queryset = ResponseTeam.objects.all()
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrOfficer()]
        return [permissions.IsAuthenticated()]

    def list(self, request):
        status_filter = request.query_params.get('status', 'available')
        team_type = request.query_params.get('type')
        
        qs = self.queryset
        if status_filter:
            qs = qs.filter(status=status_filter)
        if team_type:
            qs = qs.filter(team_type=team_type)
        
        return Response([{
            'id': t.id,
            'team_id': t.team_id,
            'name': t.name,
            'team_type': t.team_type,
            'status': t.status,
            'zone': t.zone,
            'latitude': t.latitude,
            'longitude': t.longitude,
            'contact_number': t.contact_number,
        } for t in qs])


class SuggestResponseView(APIView):
    permission_classes = [IsAdminOrOfficer]

    def post(self, request):
        """Get AI-suggested response plan for an issue."""
        issue_id = request.data.get('issue_id')
        
        try:
            issue = CitizenIssue.objects.get(pk=issue_id)
        except CitizenIssue.DoesNotExist:
            return Response({'error': 'Issue not found'}, status=404)
        
        available_teams = list(ResponseTeam.objects.filter(status='available').values(
            'team_id', 'name', 'team_type', 'status', 'latitude', 'longitude', 'contact_number'
        ))
        
        plan = suggest_response_plan(
            issue_type=issue.issue_type,
            location={'lat': issue.latitude, 'lng': issue.longitude},
            available_teams=available_teams,
        )
        
        return Response({
            'issue_id': issue.issue_id,
            'issue_type': issue.issue_type,
            'priority': issue.priority,
            'response_plan': plan,
        })


class DispatchTeamView(APIView):
    permission_classes = [IsAdminOrOfficer]

    def post(self, request):
        """Dispatch team(s) to an issue."""
        issue_id = request.data.get('issue_id')
        team_ids = request.data.get('team_ids', [])
        
        try:
            issue = CitizenIssue.objects.get(pk=issue_id)
        except CitizenIssue.DoesNotExist:
            return Response({'error': 'Issue not found'}, status=404)
        
        incident_id = f"INC-{IncidentResponse.objects.count() + 1:05d}"
        incident = IncidentResponse.objects.create(
            incident_id=incident_id,
            issue=issue,
            status='dispatched',
            created_by=request.user,
        )
        
        dispatched_teams = []
        for team_id in team_ids:
            try:
                team = ResponseTeam.objects.get(pk=team_id)
                team.status = 'dispatched'
                team.save()
                incident.assigned_teams.add(team)
                dispatched_teams.append(team.name)
            except ResponseTeam.DoesNotExist:
                continue
        
        issue.status = 'in_progress'
        issue.save()
        
        ActivityLog.objects.create(
            user=request.user,
            action=f'Dispatched teams {dispatched_teams} to incident {incident_id}',
            module='response'
        )
        
        return Response({
            'message': 'Teams dispatched',
            'incident_id': incident_id,
            'dispatched_teams': dispatched_teams,
            'issue_status': 'in_progress',
        })


# ─────────────────────────────────────────────
# Admin Dashboard
# ─────────────────────────────────────────────

class AdminDashboardView(APIView):
    permission_classes = [IsAdminOnly]

    def get(self, request):
        """Complete admin dashboard overview."""
        total_assets = InfrastructureAsset.objects.count()
        critical_assets = InfrastructureAsset.objects.filter(status='critical').count()
        total_issues = CitizenIssue.objects.count()
        pending_issues = CitizenIssue.objects.filter(status='pending').count()
        in_progress = CitizenIssue.objects.filter(status='in_progress').count()
        resolved = CitizenIssue.objects.filter(status='resolved').count()
        available_teams = ResponseTeam.objects.filter(status='available').count()
        total_users = User.objects.count()
        
        # Recent activity
        recent_issues = list(CitizenIssue.objects.order_by('-created_at')[:5].values(
            'issue_id', 'issue_type', 'status', 'priority', 'zone', 'created_at'
        ))
        recent_logs = list(ActivityLog.objects.order_by('-timestamp')[:10].values(
            'action', 'module', 'timestamp'
        ))
        
        return Response({
            'stats': {
                'total_assets': total_assets,
                'critical_assets': critical_assets,
                'total_issues': total_issues,
                'pending_issues': pending_issues,
                'in_progress_issues': in_progress,
                'resolved_issues': resolved,
                'available_teams': available_teams,
                'total_users': total_users,
                'resolution_rate': round(resolved / max(total_issues, 1) * 100, 1),
            },
            'recent_issues': recent_issues,
            'recent_activity': recent_logs,
        })
