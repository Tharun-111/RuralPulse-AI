"""
UrbanPulse AI - Django Models
Complete database schema for Smart City Infrastructure Intelligence System
"""

from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
import uuid


# ─────────────────────────────────────────────
# 1. Authentication & Users
# ─────────────────────────────────────────────

class User(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('officer', 'City Officer'),
        ('maintenance', 'Maintenance Team'),
        ('citizen', 'Citizen'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='citizen')
    phone = models.CharField(max_length=15, blank=True)
    zone = models.CharField(max_length=100, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.username} ({self.role})"


class ActivityLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=200)
    module = models.CharField(max_length=50)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    details = models.JSONField(default=dict)

    class Meta:
        ordering = ['-timestamp']


# ─────────────────────────────────────────────
# 2. Infrastructure Assets
# ─────────────────────────────────────────────

class InfrastructureAsset(models.Model):
    ASSET_TYPES = [
        ('road', 'Road'),
        ('bridge', 'Bridge'),
        ('street_light', 'Street Light'),
        ('water_pipeline', 'Water Pipeline'),
        ('hospital', 'Hospital'),
        ('traffic_signal', 'Traffic Signal'),
        ('power_line', 'Power Line'),
        ('sewage', 'Sewage System'),
    ]
    STATUS_CHOICES = [
        ('operational', 'Operational'),
        ('maintenance', 'Under Maintenance'),
        ('damaged', 'Damaged'),
        ('critical', 'Critical'),
        ('offline', 'Offline'),
    ]

    asset_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=200)
    asset_type = models.CharField(max_length=30, choices=ASSET_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='operational')
    zone = models.CharField(max_length=100)
    latitude = models.FloatField()
    longitude = models.FloatField()
    address = models.TextField()
    last_inspection_date = models.DateField(null=True, blank=True)
    next_inspection_date = models.DateField(null=True, blank=True)
    condition_score = models.IntegerField(default=100)  # 0-100
    age_years = models.IntegerField(default=0)
    capacity = models.IntegerField(null=True, blank=True)
    current_load = models.IntegerField(null=True, blank=True)
    metadata = models.JSONField(default=dict)  # extra sensor data
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.asset_id} - {self.name} ({self.asset_type})"

    @property
    def utilization_percent(self):
        if self.capacity and self.current_load:
            return round((self.current_load / self.capacity) * 100, 1)
        return 0


# ─────────────────────────────────────────────
# 3. Infrastructure Health Analysis
# ─────────────────────────────────────────────

class HealthAnalysisResult(models.Model):
    HEALTH_LEVELS = [
        ('excellent', 'Excellent'),
        ('good', 'Good'),
        ('fair', 'Fair'),
        ('poor', 'Poor'),
        ('critical', 'Critical'),
    ]

    asset = models.ForeignKey(InfrastructureAsset, on_delete=models.CASCADE, related_name='health_analyses')
    health_level = models.CharField(max_length=20, choices=HEALTH_LEVELS)
    health_score = models.FloatField()  # 0-100
    alerts = models.JSONField(default=list)  # list of alert strings
    recommendations = models.JSONField(default=list)
    risk_factors = models.JSONField(default=dict)
    predicted_failure_date = models.DateField(null=True, blank=True)
    analyzed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-analyzed_at']
        get_latest_by = 'analyzed_at'


# ─────────────────────────────────────────────
# 4. Citizen Issues
# ─────────────────────────────────────────────

class CitizenIssue(models.Model):
    ISSUE_TYPES = [
        ('pothole', 'Pothole'),
        ('water_leakage', 'Water Leakage'),
        ('garbage_overflow', 'Garbage Overflow'),
        ('street_light_failure', 'Street Light Failure'),
        ('traffic_signal_fault', 'Traffic Signal Fault'),
        ('road_damage', 'Road Damage'),
        ('flooding', 'Flooding'),
        ('power_outage', 'Power Outage'),
        ('other', 'Other'),
    ]
    PRIORITY_LEVELS = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('assigned', 'Assigned'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
        ('closed', 'Closed'),
        ('rejected', 'Rejected'),
    ]

    issue_id = models.CharField(max_length=20, unique=True)
    citizen = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='issues')
    issue_type = models.CharField(max_length=30, choices=ISSUE_TYPES)
    title = models.CharField(max_length=200)
    description = models.TextField()
    latitude = models.FloatField()
    longitude = models.FloatField()
    address = models.TextField()
    zone = models.CharField(max_length=100)
    photo = models.ImageField(upload_to='issue_photos/', null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    priority = models.CharField(max_length=10, choices=PRIORITY_LEVELS, default='medium')
    priority_score = models.FloatField(default=0)  # AI-computed
    ai_category = models.CharField(max_length=50, blank=True)  # AI classification
    assigned_team = models.ForeignKey(
        'ResponseTeam', on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_issues'
    )
    related_asset = models.ForeignKey(
        InfrastructureAsset, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.issue_id} - {self.issue_type} ({self.status})"


class IssueComment(models.Model):
    issue = models.ForeignKey(CitizenIssue, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    content = models.TextField()
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)


# ─────────────────────────────────────────────
# 5. Capacity Monitoring
# ─────────────────────────────────────────────

class CapacityReading(models.Model):
    RESOURCE_TYPES = [
        ('traffic', 'Traffic'),
        ('water', 'Water'),
        ('electricity', 'Electricity'),
        ('public_transport', 'Public Transport'),
        ('waste_management', 'Waste Management'),
        ('hospital_beds', 'Hospital Beds'),
    ]

    asset = models.ForeignKey(InfrastructureAsset, on_delete=models.CASCADE, related_name='readings')
    resource_type = models.CharField(max_length=30, choices=RESOURCE_TYPES)
    zone = models.CharField(max_length=100)
    usage_value = models.FloatField()
    capacity_value = models.FloatField()
    usage_percent = models.FloatField()
    is_overload = models.BooleanField(default=False)
    is_high_usage = models.BooleanField(default=False)
    recorded_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-recorded_at']

    def save(self, *args, **kwargs):
        if self.capacity_value > 0:
            self.usage_percent = round((self.usage_value / self.capacity_value) * 100, 1)
        self.is_overload = self.usage_percent > 90
        self.is_high_usage = self.usage_percent > 75
        super().save(*args, **kwargs)


# ─────────────────────────────────────────────
# 6. Response & Resource Coordination
# ─────────────────────────────────────────────

class ResponseTeam(models.Model):
    TEAM_TYPES = [
        ('repair', 'Repair Team'),
        ('police', 'Police Unit'),
        ('ambulance', 'Ambulance'),
        ('fire', 'Fire Department'),
        ('utility', 'Utility Team'),
        ('sanitation', 'Sanitation Team'),
    ]
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('dispatched', 'Dispatched'),
        ('on_scene', 'On Scene'),
        ('returning', 'Returning'),
        ('offline', 'Offline'),
    ]

    team_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=100)
    team_type = models.CharField(max_length=20, choices=TEAM_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    latitude = models.FloatField()
    longitude = models.FloatField()
    contact_number = models.CharField(max_length=15)
    capacity = models.IntegerField(default=1)  # how many simultaneous incidents
    zone = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.team_id} - {self.name} ({self.team_type})"


class IncidentResponse(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('dispatched', 'Dispatched'),
        ('en_route', 'En Route'),
        ('on_scene', 'On Scene'),
        ('resolved', 'Resolved'),
    ]

    incident_id = models.CharField(max_length=20, unique=True)
    issue = models.ForeignKey(CitizenIssue, on_delete=models.CASCADE, related_name='responses')
    assigned_teams = models.ManyToManyField(ResponseTeam, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    response_plan = models.JSONField(default=dict)  # AI-suggested plan
    estimated_arrival = models.DateTimeField(null=True, blank=True)
    actual_arrival = models.DateTimeField(null=True, blank=True)
    resolution_notes = models.TextField(blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
