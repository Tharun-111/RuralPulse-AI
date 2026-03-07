"""
UrbanPulse AI - Infrastructure Health Analysis Engine
Rule-based + ML-ready analysis system for detecting infrastructure anomalies
"""

from datetime import date, timedelta
from typing import Dict, List, Tuple
import math


# ─────────────────────────────────────────────
# Rule Engine Configuration
# ─────────────────────────────────────────────

HEALTH_THRESHOLDS = {
    'road': {
        'critical': 30,
        'poor': 50,
        'fair': 65,
        'good': 80,
    },
    'bridge': {
        'critical': 40,
        'poor': 55,
        'fair': 70,
        'good': 85,
    },
    'water_pipeline': {
        'critical': 35,
        'poor': 50,
        'fair': 65,
        'good': 80,
        'pressure_max': 120,   # PSI
        'pressure_min': 20,    # PSI
    },
    'street_light': {
        'critical': 20,
        'poor': 40,
        'fair': 60,
        'good': 75,
    },
    'traffic_signal': {
        'critical': 30,
        'poor': 50,
        'fair': 65,
        'good': 80,
        'max_vehicles_per_hour': 1500,
    },
    'hospital': {
        'critical': 50,
        'poor': 65,
        'fair': 75,
        'good': 85,
        'max_bed_utilization': 90,
    },
    'power_line': {
        'critical': 35,
        'poor': 52,
        'fair': 68,
        'good': 82,
    },
    'sewage': {
        'critical': 30,
        'poor': 48,
        'fair': 63,
        'good': 78,
    },
}

INSPECTION_OVERDUE_DAYS = {
    'bridge': 180,        # 6 months
    'road': 365,          # 1 year
    'water_pipeline': 180,
    'street_light': 90,
    'traffic_signal': 90,
    'hospital': 365,
    'power_line': 180,
    'sewage': 180,
}


# ─────────────────────────────────────────────
# Core Analysis Functions
# ─────────────────────────────────────────────

def analyze_infrastructure_health(asset_data: Dict) -> Dict:
    """
    Main entry point for infrastructure health analysis.
    
    Args:
        asset_data: dict with asset fields from InfrastructureAsset model
    
    Returns:
        dict with health_level, health_score, alerts, recommendations, risk_factors
    """
    asset_type = asset_data.get('asset_type', 'road')
    condition_score = asset_data.get('condition_score', 100)
    age_years = asset_data.get('age_years', 0)
    last_inspection = asset_data.get('last_inspection_date')
    capacity = asset_data.get('capacity', 0)
    current_load = asset_data.get('current_load', 0)
    metadata = asset_data.get('metadata', {})

    alerts = []
    recommendations = []
    risk_factors = {}

    # 1. Base health from condition score
    base_score = float(condition_score)

    # 2. Age penalty
    age_penalty = calculate_age_penalty(age_years, asset_type)
    adjusted_score = max(0, base_score - age_penalty)
    if age_penalty > 10:
        risk_factors['age'] = f"Asset is {age_years} years old — elevated degradation risk"

    # 3. Inspection overdue check
    inspection_penalty, inspection_alert = check_inspection_overdue(last_inspection, asset_type)
    if inspection_alert:
        alerts.append(inspection_alert)
        recommendations.append("Schedule immediate inspection")
    adjusted_score = max(0, adjusted_score - inspection_penalty)
    risk_factors['inspection'] = f"Last inspected: {last_inspection or 'Never'}"

    # 4. Capacity/Load check
    if capacity and current_load:
        utilization = (current_load / capacity) * 100
        if utilization > 95:
            alerts.append(f"CRITICAL: Operating at {utilization:.1f}% capacity — imminent overload")
            adjusted_score = max(0, adjusted_score - 25)
            risk_factors['capacity'] = 'Overloaded'
        elif utilization > 85:
            alerts.append(f"WARNING: High utilization at {utilization:.1f}%")
            adjusted_score = max(0, adjusted_score - 10)
            risk_factors['capacity'] = 'High Load'

    # 5. Asset-type specific rules
    type_alerts, type_recommendations, type_score_modifier = apply_type_specific_rules(
        asset_type, condition_score, metadata
    )
    alerts.extend(type_alerts)
    recommendations.extend(type_recommendations)
    adjusted_score = max(0, adjusted_score + type_score_modifier)

    # 6. Determine health level
    health_level = determine_health_level(adjusted_score, asset_type)

    # 7. Predictive maintenance estimate
    predicted_failure = predict_failure_date(adjusted_score, age_years, asset_type)

    # 8. Auto-recommendations based on health level
    auto_recommendations = generate_recommendations(health_level, asset_type, alerts)
    recommendations.extend(auto_recommendations)

    return {
        'health_level': health_level,
        'health_score': round(adjusted_score, 1),
        'alerts': list(set(alerts)),  # deduplicate
        'recommendations': list(set(recommendations)),
        'risk_factors': risk_factors,
        'predicted_failure_date': predicted_failure,
        'analysis_summary': build_summary(asset_data, health_level, adjusted_score, alerts),
    }


def calculate_age_penalty(age_years: int, asset_type: str) -> float:
    """Age-based degradation penalty."""
    LIFESPAN = {
        'road': 20, 'bridge': 50, 'water_pipeline': 40,
        'street_light': 15, 'traffic_signal': 10,
        'hospital': 50, 'power_line': 30, 'sewage': 40,
    }
    lifespan = LIFESPAN.get(asset_type, 25)
    if age_years <= 0:
        return 0
    ratio = age_years / lifespan
    # Exponential penalty as asset approaches end of life
    return min(30, ratio * ratio * 30)


def check_inspection_overdue(last_inspection_date, asset_type: str) -> Tuple[float, str]:
    """Check if inspection is overdue and return penalty + alert."""
    if not last_inspection_date:
        return 15.0, "No inspection record found — immediate inspection required"

    if isinstance(last_inspection_date, str):
        from datetime import datetime
        try:
            last_inspection_date = datetime.strptime(last_inspection_date, '%Y-%m-%d').date()
        except ValueError:
            return 5.0, "Invalid inspection date format"

    days_since = (date.today() - last_inspection_date).days
    overdue_threshold = INSPECTION_OVERDUE_DAYS.get(asset_type, 365)

    if days_since > overdue_threshold * 2:
        return 15.0, f"Inspection critically overdue by {days_since - overdue_threshold} days"
    elif days_since > overdue_threshold:
        return 8.0, f"Inspection overdue — last checked {days_since} days ago"
    elif days_since > overdue_threshold * 0.8:
        return 2.0, f"Inspection due soon ({overdue_threshold - days_since} days remaining)"
    return 0.0, ""


def apply_type_specific_rules(asset_type: str, condition_score: int, metadata: Dict) -> Tuple[List, List, float]:
    """Asset-type specific anomaly detection rules."""
    alerts = []
    recommendations = []
    score_modifier = 0

    if asset_type == 'road':
        pothole_count = metadata.get('pothole_count', 0)
        crack_severity = metadata.get('crack_severity', 0)  # 0-10
        if condition_score < 40:
            alerts.append("⚠️ Road condition critical — potholes and surface damage detected")
            recommendations.append("Emergency resurfacing required within 30 days")
            score_modifier -= 5
        if pothole_count > 10:
            alerts.append(f"🕳️ {pothole_count} potholes detected on this road segment")
            score_modifier -= min(15, pothole_count * 0.5)
        if crack_severity > 7:
            alerts.append("🔴 Severe cracking — structural integrity concern")
            score_modifier -= 10

    elif asset_type == 'bridge':
        corrosion_level = metadata.get('corrosion_level', 0)  # 0-10
        load_limit = metadata.get('load_limit_tons', 0)
        actual_load = metadata.get('actual_max_load_tons', 0)
        if condition_score < 40:
            alerts.append("🚨 CRITICAL: Bridge structural integrity compromised")
            recommendations.append("Immediate load restriction and engineering inspection required")
            score_modifier -= 15
        if corrosion_level > 7:
            alerts.append(f"🦠 High corrosion level ({corrosion_level}/10) detected on bridge structure")
            score_modifier -= 8
        if load_limit and actual_load and actual_load > load_limit * 0.9:
            alerts.append(f"⚖️ Bridge operating near load limit ({actual_load}/{load_limit} tons)")
            score_modifier -= 10

    elif asset_type == 'water_pipeline':
        pressure = metadata.get('pressure_psi', 60)
        flow_rate = metadata.get('flow_rate', 100)
        leak_detected = metadata.get('leak_detected', False)
        pressure_max = HEALTH_THRESHOLDS['water_pipeline']['pressure_max']
        pressure_min = HEALTH_THRESHOLDS['water_pipeline']['pressure_min']
        if leak_detected:
            alerts.append("💧 ALERT: Water leak detected — immediate repair required")
            recommendations.append("Deploy repair team within 2 hours")
            score_modifier -= 20
        if pressure > pressure_max:
            alerts.append(f"🔴 Pipeline pressure critical: {pressure} PSI (max: {pressure_max} PSI)")
            recommendations.append("Reduce pressure immediately to prevent burst")
            score_modifier -= 15
        if pressure < pressure_min:
            alerts.append(f"⬇️ Low pipeline pressure: {pressure} PSI — possible leak or blockage")
            score_modifier -= 10
        if flow_rate < 50:
            alerts.append("🚰 Low flow rate — blockage or breach suspected")
            score_modifier -= 8

    elif asset_type == 'traffic_signal':
        fault_count = metadata.get('fault_count_30days', 0)
        avg_wait_time = metadata.get('avg_wait_seconds', 0)
        vehicle_count = metadata.get('hourly_vehicle_count', 0)
        max_capacity = HEALTH_THRESHOLDS['traffic_signal']['max_vehicles_per_hour']
        if fault_count > 5:
            alerts.append(f"🚦 Signal fault detected {fault_count} times in the last 30 days")
            score_modifier -= 10
        if avg_wait_time > 180:
            alerts.append(f"⏱️ Excessive wait time: {avg_wait_time}s average — congestion suspected")
        if vehicle_count > max_capacity:
            alerts.append(f"🚗 Traffic congestion: {vehicle_count} vehicles/hour exceeds capacity {max_capacity}")
            score_modifier -= 5

    elif asset_type == 'street_light':
        outage_percent = metadata.get('outage_percent', 0)
        if outage_percent > 30:
            alerts.append(f"💡 {outage_percent}% of lights on this segment are out")
            recommendations.append("Emergency maintenance team dispatch required")
            score_modifier -= 15
        elif outage_percent > 10:
            alerts.append(f"⚠️ {outage_percent}% of lights malfunctioning")
            score_modifier -= 5

    elif asset_type == 'hospital':
        bed_utilization = metadata.get('bed_utilization_percent', 0)
        equipment_failures = metadata.get('equipment_failures', 0)
        max_util = HEALTH_THRESHOLDS['hospital']['max_bed_utilization']
        if bed_utilization > max_util:
            alerts.append(f"🏥 Hospital at {bed_utilization}% bed capacity — overflow risk")
            recommendations.append("Activate overflow protocol and notify nearby hospitals")
            score_modifier -= 10
        if equipment_failures > 0:
            alerts.append(f"⚙️ {equipment_failures} equipment failure(s) reported")
            score_modifier -= equipment_failures * 3

    return alerts, recommendations, score_modifier


def determine_health_level(score: float, asset_type: str) -> str:
    """Map numeric score to health level label."""
    thresholds = HEALTH_THRESHOLDS.get(asset_type, HEALTH_THRESHOLDS['road'])
    if score <= thresholds['critical']:
        return 'critical'
    elif score <= thresholds['poor']:
        return 'poor'
    elif score <= thresholds['fair']:
        return 'fair'
    elif score <= thresholds['good']:
        return 'good'
    return 'excellent'


def predict_failure_date(health_score: float, age_years: int, asset_type: str) -> str | None:
    """Simple linear regression prediction for failure date."""
    if health_score > 60:
        return None  # No imminent failure
    
    # Days until failure based on current degradation rate
    # Lower score = faster degradation
    degradation_rate = max(0.1, (100 - health_score) / 100)
    
    LIFESPAN = {
        'road': 20 * 365, 'bridge': 50 * 365, 'water_pipeline': 40 * 365,
        'street_light': 15 * 365, 'traffic_signal': 10 * 365,
        'hospital': 50 * 365, 'power_line': 30 * 365, 'sewage': 40 * 365,
    }
    base_days = LIFESPAN.get(asset_type, 25 * 365)
    days_lived = age_years * 365
    days_remaining = max(30, (base_days - days_lived) * (health_score / 100) / degradation_rate)
    
    if days_remaining < 365 * 3:
        predicted_date = date.today() + timedelta(days=int(days_remaining))
        return predicted_date.strftime('%Y-%m-%d')
    return None


def generate_recommendations(health_level: str, asset_type: str, alerts: List) -> List:
    """Generate actionable recommendations based on health level."""
    recommendations = []
    
    if health_level == 'critical':
        recommendations.append(f"🚨 URGENT: Schedule emergency maintenance for {asset_type}")
        recommendations.append("Notify City Infrastructure Officer immediately")
        recommendations.append("Consider temporary closure if safety risk exists")
    elif health_level == 'poor':
        recommendations.append(f"📋 Schedule maintenance within 2 weeks")
        recommendations.append("Increase inspection frequency to monthly")
    elif health_level == 'fair':
        recommendations.append("🔍 Schedule routine inspection within 30 days")
        recommendations.append("Monitor for further degradation")
    elif health_level == 'good':
        recommendations.append("✅ Continue regular maintenance schedule")
    
    return recommendations


def build_summary(asset_data: Dict, health_level: str, score: float, alerts: List) -> str:
    """Build human-readable analysis summary."""
    asset_name = asset_data.get('name', 'Unknown Asset')
    asset_type = asset_data.get('asset_type', 'asset')
    
    level_descriptions = {
        'critical': f"Asset: {asset_name}\nHealth: CRITICAL ({score:.0f}/100)\n⚠️ {len(alerts)} active alert(s) requiring immediate attention.",
        'poor': f"Asset: {asset_name}\nHealth: POOR ({score:.0f}/100)\n⚠️ Degraded performance detected. Maintenance required soon.",
        'fair': f"Asset: {asset_name}\nHealth: FAIR ({score:.0f}/100)\n📋 Asset showing wear. Schedule upcoming maintenance.",
        'good': f"Asset: {asset_name}\nHealth: GOOD ({score:.0f}/100)\n✅ Operating within acceptable parameters.",
        'excellent': f"Asset: {asset_name}\nHealth: EXCELLENT ({score:.0f}/100)\n🌟 Asset in optimal condition.",
    }
    return level_descriptions.get(health_level, f"Asset: {asset_name}\nScore: {score:.0f}/100")


# ─────────────────────────────────────────────
# AI Priority Score Calculator
# ─────────────────────────────────────────────

ZONE_IMPORTANCE = {
    'downtown': 1.5,
    'hospital_district': 1.8,
    'industrial': 1.2,
    'residential': 1.0,
    'suburban': 0.8,
    'rural': 0.6,
}

ISSUE_SEVERITY = {
    'pothole': 3,
    'water_leakage': 8,
    'garbage_overflow': 4,
    'street_light_failure': 5,
    'traffic_signal_fault': 7,
    'road_damage': 6,
    'flooding': 9,
    'power_outage': 8,
    'other': 3,
}


def calculate_priority_score(issue_type: str, zone: str, citizen_impact: int = 1) -> float:
    """
    Priority = Severity × Zone Importance × Citizen Impact
    Returns 0-100 score
    """
    severity = ISSUE_SEVERITY.get(issue_type, 3)
    zone_factor = ZONE_IMPORTANCE.get(zone.lower(), 1.0)
    impact_factor = min(2.0, 1.0 + (citizen_impact / 10))
    
    raw_score = severity * zone_factor * impact_factor
    # Normalize to 0-100
    max_possible = 9 * 1.8 * 2.0  # max_severity * max_zone * max_impact
    return round(min(100, (raw_score / max_possible) * 100), 1)


def classify_issue_type(description: str) -> str:
    """
    Rule-based issue classification from text description.
    (Can be replaced with ML model)
    """
    description_lower = description.lower()
    
    KEYWORDS = {
        'water_leakage': ['leak', 'water', 'pipe', 'burst', 'flood', 'wet'],
        'pothole': ['pothole', 'hole', 'crater', 'dip', 'bump'],
        'street_light_failure': ['light', 'dark', 'lamp', 'illuminat'],
        'garbage_overflow': ['garbage', 'trash', 'waste', 'bin', 'overflow', 'dump'],
        'traffic_signal_fault': ['signal', 'traffic light', 'crossing', 'junction'],
        'road_damage': ['road', 'crack', 'damage', 'broken', 'pavement'],
        'flooding': ['flood', 'waterlog', 'drain', 'overflow'],
        'power_outage': ['power', 'electric', 'outage', 'blackout'],
    }
    
    scores = {}
    for issue_type, keywords in KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in description_lower)
        if score > 0:
            scores[issue_type] = score
    
    if scores:
        return max(scores, key=scores.get)
    return 'other'


# ─────────────────────────────────────────────
# Smart Response Suggestion Engine
# ─────────────────────────────────────────────

def suggest_response_plan(issue_type: str, location: Dict, available_teams: List[Dict]) -> Dict:
    """
    Suggest the optimal response plan for an incident.
    
    Args:
        issue_type: type of the citizen issue
        location: {'lat': float, 'lng': float}
        available_teams: list of team dicts with lat/lng/type/status
    
    Returns:
        dict with recommended teams and response plan
    """
    REQUIRED_TEAMS = {
        'water_leakage': ['utility', 'repair'],
        'pothole': ['repair'],
        'street_light_failure': ['utility', 'repair'],
        'garbage_overflow': ['sanitation'],
        'traffic_signal_fault': ['repair', 'police'],
        'road_damage': ['repair'],
        'flooding': ['utility', 'sanitation', 'repair'],
        'power_outage': ['utility'],
        'other': ['repair'],
    }
    
    required_types = REQUIRED_TEAMS.get(issue_type, ['repair'])
    issue_lat = location.get('lat', 0)
    issue_lng = location.get('lng', 0)
    
    recommended = []
    for team_type in required_types:
        # Find nearest available team of each required type
        matching = [t for t in available_teams 
                   if t.get('team_type') == team_type and t.get('status') == 'available']
        if matching:
            nearest = min(matching, key=lambda t: haversine_distance(
                issue_lat, issue_lng, t.get('latitude', 0), t.get('longitude', 0)
            ))
            distance_km = haversine_distance(issue_lat, issue_lng, 
                                              nearest.get('latitude', 0), 
                                              nearest.get('longitude', 0))
            eta_minutes = int(distance_km / 0.5 * 60)  # ~30km/h city speed
            recommended.append({
                'team_id': nearest.get('team_id'),
                'team_name': nearest.get('name'),
                'team_type': team_type,
                'distance_km': round(distance_km, 2),
                'eta_minutes': eta_minutes,
                'contact': nearest.get('contact_number'),
            })
    
    urgency = 'HIGH' if issue_type in ['flooding', 'water_leakage', 'power_outage'] else 'MEDIUM'
    
    return {
        'recommended_teams': recommended,
        'urgency': urgency,
        'estimated_resolution_hours': 2 if urgency == 'HIGH' else 6,
        'response_steps': generate_response_steps(issue_type),
        'nearest_hospital': find_nearest_facility(issue_lat, issue_lng, 'hospital', available_teams),
        'nearest_police': find_nearest_facility(issue_lat, issue_lng, 'police', available_teams),
    }


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in km between two coordinates."""
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi/2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def find_nearest_facility(lat: float, lng: float, facility_type: str, teams: List[Dict]) -> Dict | None:
    matching = [t for t in teams if t.get('team_type') == facility_type]
    if not matching:
        return None
    nearest = min(matching, key=lambda t: haversine_distance(lat, lng, t.get('latitude', 0), t.get('longitude', 0)))
    dist = haversine_distance(lat, lng, nearest.get('latitude', 0), nearest.get('longitude', 0))
    return {'name': nearest.get('name'), 'distance_km': round(dist, 2), 'contact': nearest.get('contact_number')}


def generate_response_steps(issue_type: str) -> List[str]:
    STEPS = {
        'water_leakage': [
            "1. Shut off water supply to affected zone",
            "2. Deploy utility team to locate leak source",
            "3. Cordon off affected area",
            "4. Repair pipeline breach",
            "5. Restore supply and verify pressure",
        ],
        'pothole': [
            "1. Mark pothole area for safety",
            "2. Deploy road repair team",
            "3. Fill and compact pothole",
            "4. Apply surface sealing",
        ],
        'flooding': [
            "1. Alert emergency services immediately",
            "2. Deploy sanitation and utility teams",
            "3. Clear drainage blockages",
            "4. Pump excess water",
            "5. Inspect for structural damage",
        ],
        'power_outage': [
            "1. Identify outage zone on grid map",
            "2. Deploy utility team to substation",
            "3. Identify fault in distribution",
            "4. Repair or bypass faulty section",
            "5. Restore power and verify stability",
        ],
    }
    return STEPS.get(issue_type, [
        "1. Assess the situation on site",
        "2. Deploy appropriate repair team",
        "3. Execute repair work",
        "4. Verify resolution",
        "5. Close issue and log report",
    ])
