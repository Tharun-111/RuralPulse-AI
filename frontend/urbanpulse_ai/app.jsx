
const { useState, useEffect, useRef, useCallback } = React;

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// MOCK DATA
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const MOCK_USER = { username: 'admin_chen', role: 'admin', name: 'Alex Chen' };

const MOCK_ASSETS = [
  { id:1, asset_id:'RD-001', name:'Main Boulevard â€” Zone A', asset_type:'road', status:'critical', zone:'Downtown', condition_score:28, age_years:12, latitude:28.61, longitude:77.20, last_inspection_date:'2024-06-10', utilization_percent:88 },
  { id:2, asset_id:'BR-007', name:'River Bridge â€” Sector 3', asset_type:'bridge', status:'maintenance', zone:'Industrial', condition_score:62, age_years:25, latitude:28.63, longitude:77.22, last_inspection_date:'2025-01-15', utilization_percent:72 },
  { id:3, asset_id:'WP-014', name:'Water Main â€” Zone B', asset_type:'water_pipeline', status:'operational', zone:'Residential', condition_score:79, age_years:8, latitude:28.59, longitude:77.18, last_inspection_date:'2025-08-01', utilization_percent:65 },
  { id:4, asset_id:'SL-023', name:'Street Lights â€” Market Road', asset_type:'street_light', status:'damaged', zone:'Commercial', condition_score:41, age_years:7, latitude:28.62, longitude:77.21, last_inspection_date:'2025-03-20', utilization_percent:55 },
  { id:5, asset_id:'TS-008', name:'Traffic Signal â€” Junction 5', asset_type:'traffic_signal', status:'operational', zone:'Downtown', condition_score:85, age_years:3, latitude:28.60, longitude:77.19, last_inspection_date:'2025-10-05', utilization_percent:92 },
  { id:6, asset_id:'HP-002', name:'City Hospital Annex', asset_type:'hospital', status:'operational', zone:'Hospital District', condition_score:90, age_years:15, latitude:28.64, longitude:77.23, last_inspection_date:'2025-11-01', utilization_percent:78 },
];

const MOCK_ISSUES = [
  { id:1, issue_id:'ISS-00001', issue_type:'pothole', title:'Large pothole on MG Road', status:'in_progress', priority:'high', priority_score:72.4, zone:'Downtown', address:'MG Road near Post Office', citizen:'user_priya', created_at:'2026-03-05T09:12:00Z', assigned_team:'Repair Team Alpha' },
  { id:2, issue_id:'ISS-00002', issue_type:'water_leakage', title:'Burst pipe flooding footpath', status:'pending', priority:'critical', priority_score:91.2, zone:'Residential', address:'Block 4, Sector 7', citizen:'user_rahul', created_at:'2026-03-06T14:30:00Z', assigned_team:null },
  { id:3, issue_id:'ISS-00003', issue_type:'street_light_failure', title:'3 street lights non-functional', status:'pending', priority:'medium', priority_score:38.6, zone:'Commercial', address:'Main Market, Row 2', citizen:'user_anita', created_at:'2026-03-06T18:00:00Z', assigned_team:null },
  { id:4, issue_id:'ISS-00004', issue_type:'garbage_overflow', title:'Garbage bin overflowing', status:'resolved', priority:'low', priority_score:18.3, zone:'Suburban', address:'Park Street', citizen:'user_mohan', created_at:'2026-03-04T07:00:00Z', assigned_team:'Sanitation Team B' },
  { id:5, issue_id:'ISS-00005', issue_type:'road_damage', title:'Road surface collapsed near school', status:'assigned', priority:'critical', priority_score:88.0, zone:'Residential', address:'School Street, Sector 2', citizen:'user_sara', created_at:'2026-03-07T08:00:00Z', assigned_team:'Repair Team Beta' },
];

const MOCK_HEALTH = [
  { asset_id:'RD-001', name:'Main Boulevard â€” Zone A', asset_type:'road', health_level:'critical', health_score:22.4, alert_count:3, zone:'Downtown' },
  { asset_id:'BR-007', name:'River Bridge â€” Sector 3', asset_type:'bridge', health_level:'fair', health_score:54.8, alert_count:1, zone:'Industrial' },
  { asset_id:'WP-014', name:'Water Main â€” Zone B', asset_type:'water_pipeline', health_level:'good', health_score:76.2, alert_count:0, zone:'Residential' },
  { asset_id:'SL-023', name:'Street Lights â€” Market Road', asset_type:'street_light', health_level:'poor', health_score:36.1, alert_count:2, zone:'Commercial' },
  { asset_id:'TS-008', name:'Traffic Signal â€” Junction 5', asset_type:'traffic_signal', health_level:'good', health_score:81.5, alert_count:0, zone:'Downtown' },
  { asset_id:'HP-002', name:'City Hospital Annex', asset_type:'hospital', health_level:'excellent', health_score:91.3, alert_count:0, zone:'Hospital District' },
];

const MOCK_CAPACITY = [
  { zone:'Downtown', resource_type:'traffic', usage_percent:94, is_overload:true, status:'overload', usage_value:1410, capacity_value:1500 },
  { zone:'Residential', resource_type:'water', usage_percent:68, is_overload:false, status:'normal', usage_value:680, capacity_value:1000 },
  { zone:'Industrial', resource_type:'electricity', usage_percent:82, is_overload:false, status:'high', usage_value:8200, capacity_value:10000 },
  { zone:'Commercial', resource_type:'traffic', usage_percent:76, is_overload:false, status:'high', usage_value:1140, capacity_value:1500 },
  { zone:'Hospital District', resource_type:'hospital_beds', usage_percent:91, is_overload:true, status:'overload', usage_value:364, capacity_value:400 },
  { zone:'Suburban', resource_type:'waste_management', usage_percent:58, is_overload:false, status:'normal', usage_value:580, capacity_value:1000 },
];

const MOCK_TEAMS = [
  { id:1, team_id:'RT-001', name:'Repair Team Alpha', team_type:'repair', status:'dispatched', zone:'Downtown', contact_number:'555-0101', latitude:28.611, longitude:77.201 },
  { id:2, team_id:'RT-002', name:'Repair Team Beta', team_type:'repair', status:'available', zone:'Residential', contact_number:'555-0102', latitude:28.595, longitude:77.183 },
  { id:3, team_id:'AMB-001', name:'Ambulance Unit 1', team_type:'ambulance', status:'available', zone:'Hospital District', contact_number:'555-0201', latitude:28.641, longitude:77.231 },
  { id:4, team_id:'POL-003', name:'Police Unit C', team_type:'police', status:'available', zone:'Downtown', contact_number:'555-0301', latitude:28.605, longitude:77.197 },
  { id:5, team_id:'SAN-001', name:'Sanitation Team B', team_type:'sanitation', status:'on_scene', zone:'Suburban', contact_number:'555-0401', latitude:28.623, longitude:77.215 },
  { id:6, team_id:'UTL-001', name:'Utility Team 1', team_type:'utility', status:'available', zone:'Residential', contact_number:'555-0501', latitude:28.598, longitude:77.188 },
];

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// UTILITIES
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const healthColor = (lvl) => ({
  excellent:'#00ff9d', good:'#00d4ff', fair:'#ffb800', poor:'#ff7043', critical:'#ff4757'
})[lvl] || '#8faec8';

const healthBadge = (lvl) => ({
  excellent:'badge-green', good:'badge-cyan', fair:'badge-amber', poor:'badge-red badge', critical:'badge-red'
})[lvl] || 'badge-gray';

const statusBadge = (s) => ({
  operational:'badge-green', active:'badge-green', available:'badge-green',
  maintenance:'badge-amber', 'in_progress':'badge-amber', assigned:'badge-amber', dispatched:'badge-amber',
  damaged:'badge-red', critical:'badge-red', 'on_scene':'badge-red',
  pending:'badge-gray', offline:'badge-gray',
  resolved:'badge-cyan', excellent:'badge-green',
})[s] || 'badge-gray';

const assetIcon = (t) => ({'road':'ðŸ›£ï¸','bridge':'ðŸŒ‰','water_pipeline':'ðŸ”§','street_light':'ðŸ’¡','traffic_signal':'ðŸš¦','hospital':'ðŸ¥','power_line':'âš¡','sewage':'ðŸ”©'})[t] || 'ðŸ—ï¸';
const issueIcon = (t) => ({'pothole':'ðŸ•³ï¸','water_leakage':'ðŸ’§','garbage_overflow':'ðŸ—‘ï¸','street_light_failure':'ðŸ’¡','traffic_signal_fault':'ðŸš¦','road_damage':'ðŸš§','flooding':'ðŸŒŠ','power_outage':'âš¡'})[t] || 'âš ï¸';
const teamIcon = (t) => ({'repair':'ðŸ”§','police':'ðŸ‘®','ambulance':'ðŸš‘','fire':'ðŸš’','utility':'âš¡','sanitation':'ðŸ—‘ï¸'})[t] || 'ðŸ‘·';

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', {day:'2-digit',month:'short',year:'numeric'}) : 'â€”';
const fmtTime = (d) => d ? new Date(d).toLocaleString('en-GB', {day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}) : 'â€”';

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// CHART COMPONENTS
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function DonutChart({ data, size=120 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    if (chartRef.current) chartRef.current.destroy();
    const ctx = canvasRef.current.getContext('2d');
    chartRef.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.map(d=>d.label),
        datasets: [{ data: data.map(d=>d.value), backgroundColor: data.map(d=>d.color), borderWidth: 2, borderColor: '#0f1a2a', hoverOffset: 4 }]
      },
      options: {
        responsive: false, cutout: '72%',
        plugins: { legend: { display: false }, tooltip: { backgroundColor:'#0d1524', titleColor:'#e8f4fd', bodyColor:'#8faec8', borderColor:'#1e3050', borderWidth:1 } }
      }
    });
    return () => chartRef.current?.destroy();
  }, [data]);
  return <canvas ref={canvasRef} width={size} height={size} />;
}

function BarChart({ labels, values, colors, height=180 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    if (chartRef.current) chartRef.current.destroy();
    const ctx = canvasRef.current.getContext('2d');
    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: colors || values.map(v => v > 90 ? 'rgba(255,71,87,0.7)' : v > 75 ? 'rgba(255,184,0,0.7)' : 'rgba(0,212,255,0.7)'),
          borderRadius: 5, borderSkipped: false,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor:'#0d1524', titleColor:'#e8f4fd', bodyColor:'#8faec8', borderColor:'#1e3050', borderWidth:1 } },
        scales: {
          y: { grid: { color:'rgba(30,48,80,0.5)' }, ticks: { color:'#4a6b8a', font:{size:11} }, max:100 },
          x: { grid: { display:false }, ticks: { color:'#4a6b8a', font:{size:11} } }
        }
      }
    });
    return () => chartRef.current?.destroy();
  }, [labels, values]);
  return <div style={{height}}><canvas ref={canvasRef} /></div>;
}

function LineChart({ labels, values, color='#00d4ff', height=160 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    if (chartRef.current) chartRef.current.destroy();
    const ctx = canvasRef.current.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, color + '33');
    grad.addColorStop(1, color + '00');
    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{ data: values, borderColor: color, backgroundColor: grad, fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: color }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor:'#0d1524', titleColor:'#e8f4fd', bodyColor:'#8faec8', borderColor:'#1e3050', borderWidth:1 } },
        scales: {
          y: { grid: { color:'rgba(30,48,80,0.5)' }, ticks: { color:'#4a6b8a', font:{size:11} } },
          x: { grid: { display:false }, ticks: { color:'#4a6b8a', font:{size:11} } }
        }
      }
    });
    return () => chartRef.current?.destroy();
  }, [labels, values]);
  return <div style={{height}}><canvas ref={canvasRef} /></div>;
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// MAP COMPONENT (SVG-based, Leaflet-ready)
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function CityMap({ pins=[], type='assets' }) {
  const [hoveredPin, setHoveredPin] = useState(null);
  // Normalize lat/lng to pixel coords
  const minLat=28.585, maxLat=28.650, minLng=77.175, maxLng=77.240;
  const toX = (lng) => ((lng - minLng) / (maxLng - minLng)) * 100;
  const toY = (lat) => (1 - (lat - minLat) / (maxLat - minLat)) * 100;

  const PIN_COLORS = {
    road:'#ff4757', bridge:'#ffb800', water_pipeline:'#00d4ff',
    street_light:'#ffd700', traffic_signal:'#00ff9d', hospital:'#ff6b9d',
    pothole:'#ff4757', water_leakage:'#00d4ff', garbage_overflow:'#8fbc8f',
    street_light_failure:'#ffd700', road_damage:'#ff8c00', flooding:'#4169e1',
    repair:'#00ff9d', police:'#4169e1', ambulance:'#ff4757', utility:'#ffb800',
  };

  return (
    <div className="map-container">
      <div className="map-grid" />
      {/* City outline SVG */}
      <svg style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:0.15}} viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline points="10,80 20,60 15,40 30,20 50,10 70,15 85,30 90,55 80,75 60,90 35,88" fill="none" stroke="#00d4ff" strokeWidth="0.5"/>
        <circle cx="50" cy="48" r="18" fill="none" stroke="#00d4ff" strokeWidth="0.3" strokeDasharray="2,4"/>
        <line x1="0" y1="50" x2="100" y2="50" stroke="#1e3050" strokeWidth="0.3"/>
        <line x1="50" y1="0" x2="50" y2="100" stroke="#1e3050" strokeWidth="0.3"/>
      </svg>
      {/* Zone labels */}
      {[
        {label:'DOWNTOWN',x:48,y:42},{label:'RESIDENTIAL',x:25,y:65},
        {label:'INDUSTRIAL',x:72,y:45},{label:'COMMERCIAL',x:55,y:68},
        {label:'HOSPITAL',x:72,y:20},{label:'SUBURBAN',x:20,y:22},
      ].map(z=>(
        <div key={z.label} style={{position:'absolute',left:`${z.x}%`,top:`${z.y}%`,transform:'translate(-50%,-50%)',fontSize:8,fontFamily:'Space Mono',color:'#2a4570',letterSpacing:2,textTransform:'uppercase',pointerEvents:'none'}}>{z.label}</div>
      ))}
      {/* Pins */}
      {pins.map((pin,i) => {
        const x = toX(pin.longitude);
        const y = toY(pin.latitude);
        const color = PIN_COLORS[pin.asset_type || pin.issue_type || pin.team_type] || '#8faec8';
        const isHovered = hoveredPin === i;
        return (
          <div key={i} style={{position:'absolute',left:`${x}%`,top:`${y}%`,transform:'translate(-50%,-50%)',zIndex:isHovered?10:1}}
            onMouseEnter={()=>setHoveredPin(i)} onMouseLeave={()=>setHoveredPin(null)}>
            <div style={{
              width: isHovered?16:10, height: isHovered?16:10,
              borderRadius:'50%', background:color,
              border:`2px solid ${color}44`,
              boxShadow:`0 0 ${isHovered?12:6}px ${color}`,
              transition:'all 0.2s', cursor:'pointer',
            }}/>
            {isHovered && (
              <div style={{position:'absolute',bottom:'120%',left:'50%',transform:'translateX(-50%)',whiteSpace:'nowrap',background:'#0d1524',border:'1px solid #1e3050',borderRadius:4,padding:'4px 8px',fontSize:10,fontFamily:'Space Mono',color:'#e8f4fd',zIndex:20}}>
                {pin.name || pin.title || pin.team_id}
                <div style={{fontSize:9,color:color}}>{pin.zone || pin.status}</div>
              </div>
            )}
          </div>
        );
      })}
      {/* Legend */}
      <div style={{position:'absolute',bottom:12,right:14,background:'rgba(13,21,36,0.9)',border:'1px solid #1e3050',borderRadius:6,padding:'8px 12px',fontSize:10,fontFamily:'Space Mono'}}>
        <div style={{color:'#4a6b8a',marginBottom:4,letterSpacing:1}}>LEGEND</div>
        {(type==='assets' ? [
          {c:'#ff4757',l:'Road'},
          {c:'#ffb800',l:'Bridge'},
          {c:'#00d4ff',l:'Pipeline'},
          {c:'#00ff9d',l:'Hospital'},
        ] : type==='issues' ? [
          {c:'#ff4757',l:'Critical'},
          {c:'#ffb800',l:'High'},
          {c:'#8faec8',l:'Medium'},
          {c:'#00ff9d',l:'Resolved'},
        ] : [
          {c:'#00ff9d',l:'Available'},
          {c:'#ffb800',l:'Dispatched'},
          {c:'#4169e1',l:'Police'},
        ]).map(item=>(
          <div key={item.l} style={{display:'flex',alignItems:'center',gap:5,marginBottom:2}}>
            <div style={{width:7,height:7,borderRadius:'50%',background:item.c}}/>
            <span style={{color:'#8faec8'}}>{item.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// LOGIN PAGE
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function LoginPage({ onLogin }) {
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ username:'', password:'', email:'', role:'citizen' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin({ username: form.username || 'admin_user', role: form.role, name: form.username || 'Admin User' });
    }, 1000);
  };

  const DEMO_USERS = [
    { role:'admin', label:'Admin', color:'#ff4757' },
    { role:'officer', label:'City Officer', color:'#ffb800' },
    { role:'maintenance', label:'Maintenance', color:'#00d4ff' },
    { role:'citizen', label:'Citizen', color:'#00ff9d' },
  ];

  return (
    <div className="login-page grid-bg">
      <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse 600px 400px at 50% 40%, rgba(0,212,255,0.05), transparent)'}}/>
      <div className="login-card fade-in">
        <div style={{textAlign:'center',marginBottom:28}}>
          <div style={{fontSize:32,marginBottom:8}}>ðŸ™ï¸</div>
          <div className="login-title">UrbanPulse AI</div>
          <div className="login-sub">Smart City Infrastructure Intelligence</div>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:6,fontSize:11,fontFamily:'Space Mono',color:'#00ff9d'}}>
            <div className="status-dot"/>SYSTEM ONLINE â€” v2.1.0
          </div>
        </div>

        <div className="tab-row">
          <button className={`tab-btn${tab==='login'?' active':''}`} onClick={()=>setTab('login')}>Sign In</button>
          <button className={`tab-btn${tab==='register'?' active':''}`} onClick={()=>setTab('register')}>Register</button>
        </div>

        {tab === 'login' ? (
          <>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-input" placeholder="Enter username" value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="Enter password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
            </div>
            <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',marginBottom:16}} onClick={handleSubmit} disabled={loading}>
              {loading ? 'â³ Authenticating...' : 'ðŸ” Sign In with JWT'}
            </button>
            <div style={{textAlign:'center',fontSize:11,color:'var(--text3)',marginBottom:12,fontFamily:'Space Mono'}}>â€” QUICK DEMO LOGIN â€”</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              {DEMO_USERS.map(u=>(
                <button key={u.role} onClick={()=>onLogin({username:u.label.toLowerCase().replace(' ','_'),role:u.role,name:u.label})}
                  style={{padding:'8px',borderRadius:6,border:`1px solid ${u.color}33`,background:`${u.color}11`,color:u.color,fontSize:12,cursor:'pointer',fontFamily:'Space Mono'}}>
                  {u.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            {['Username','Email','Password'].map(f=>(
              <div key={f} className="form-group">
                <label className="form-label">{f}</label>
                <input className="form-input" type={f==='Password'?'password':f==='Email'?'email':'text'} placeholder={`Enter ${f.toLowerCase()}`}/>
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
                <option value="citizen">Citizen</option>
                <option value="maintenance">Maintenance Team</option>
                <option value="officer">City Officer</option>
              </select>
            </div>
            <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={handleSubmit}>
              âœ… Create Account
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// PAGE: OVERVIEW DASHBOARD
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function OverviewPage() {
  const stats = [
    { label:'Total Assets', value:'148', delta:'â†‘ 12 this month', color:'var(--cyan)' },
    { label:'Critical Alerts', value:'7', delta:'â†‘ 2 since yesterday', color:'var(--red)' },
    { label:'Open Issues', value:'34', delta:'â†“ 6 resolved today', color:'var(--amber)' },
    { label:'Avg Health Score', value:'71.2', delta:'â†“ 3.1 pts this week', color:'var(--green)' },
    { label:'Available Teams', value:'12', delta:'4 dispatched', color:'var(--cyan)' },
    { label:'Overloaded Zones', value:'2', delta:'Hospital + Downtown', color:'var(--red)' },
  ];

  const donutData = [
    { label:'Operational', value:82, color:'#00ff9d' },
    { label:'Maintenance', value:28, color:'#ffb800' },
    { label:'Damaged', value:22, color:'#ff7043' },
    { label:'Critical', value:16, color:'#ff4757' },
  ];

  const weeklyLabels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const issuesData = [8,12,7,15,9,6,11];

  return (
    <div className="fade-in">
      {/* Critical Alerts */}
      <div className="alert-banner alert-critical">
        <span>ðŸš¨</span>
        <strong>2 CRITICAL ASSETS</strong> require immediate attention â€” RD-001 (condition score 28) and SL-023 (condition score 41). Auto-alerts dispatched.
      </div>
      <div className="alert-banner alert-warning">
        <span>âš¡</span>
        <strong>CAPACITY OVERLOAD</strong> â€” Hospital District at 91% bed utilization. Downtown traffic at 94% congestion.
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map((s,i) => (
          <div className="card" key={i} style={{borderLeft:`3px solid ${s.color}`}}>
            <div className="card-title">{s.label}</div>
            <div className="card-value" style={{color:s.color}}>{s.value}</div>
            <div className="card-delta">{s.delta}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Asset Health Donut */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">Asset Status Distribution</div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:24}}>
            <DonutChart data={donutData} size={130}/>
            <div style={{flex:1}}>
              {donutData.map(d=>(
                <div key={d.label} style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,fontSize:13}}>
                    <div style={{width:8,height:8,borderRadius:'50%',background:d.color}}/>
                    <span style={{color:'var(--text2)'}}>{d.label}</span>
                  </div>
                  <span style={{fontFamily:'Space Mono',fontSize:13,fontWeight:700,color:d.color}}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Weekly Issues Chart */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">Issues Reported This Week</div>
            <span className="badge badge-amber">68 Total</span>
          </div>
          <LineChart labels={weeklyLabels} values={issuesData} color="#ffb800" height={150}/>
        </div>
      </div>

      {/* City Map */}
      <div style={{marginTop:20}}>
        <div className="section-header">
          <div className="section-title">Live Infrastructure Map</div>
          <span style={{fontSize:11,fontFamily:'Space Mono',color:'var(--text3)'}}>ðŸ”´ Critical  ðŸŸ¡ Maintenance  ðŸŸ¢ Operational</span>
        </div>
        <CityMap pins={MOCK_ASSETS} type="assets"/>
      </div>

      {/* Recent Activity */}
      <div style={{marginTop:20}} className="card">
        <div className="section-header">
          <div className="section-title">Recent Citizen Issues</div>
          <span className="badge badge-amber">5 Pending</span>
        </div>
        <div className="overflow-table">
          <table className="data-table">
            <thead><tr><th>Issue ID</th><th>Type</th><th>Zone</th><th>Priority</th><th>Status</th><th>Reported</th></tr></thead>
            <tbody>
              {MOCK_ISSUES.slice(0,4).map(issue=>(
                <tr key={issue.id}>
                  <td style={{fontFamily:'Space Mono',color:'var(--cyan)',fontSize:12}}>{issue.issue_id}</td>
                  <td>{issueIcon(issue.issue_type)} {issue.issue_type.replace(/_/g,' ')}</td>
                  <td>{issue.zone}</td>
                  <td><span className={`badge ${issue.priority==='critical'?'badge-red':issue.priority==='high'?'badge-amber':'badge-gray'}`}>{issue.priority}</span></td>
                  <td><span className={`badge ${statusBadge(issue.status)}`}>{issue.status.replace(/_/g,' ')}</span></td>
                  <td style={{color:'var(--text3)',fontSize:12}}>{fmtTime(issue.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// PAGE: INFRASTRUCTURE MANAGEMENT
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function InfrastructurePage() {
  const [assets, setAssets] = useState(MOCK_ASSETS);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState({ name:'', asset_type:'road', zone:'', address:'', condition_score:85, age_years:0, latitude:'', longitude:'' });
  const [saved, setSaved] = useState(false);

  const filtered = assets.filter(a => !filter || a.asset_type === filter || a.status === filter);

  const handleAdd = () => {
    const newAsset = {
      ...form,
      id: assets.length + 1,
      asset_id: `${form.asset_type.toUpperCase().slice(0,2)}-${String(assets.length+1).padStart(3,'0')}`,
      status: form.condition_score > 70 ? 'operational' : form.condition_score > 40 ? 'maintenance' : 'critical',
      utilization_percent: 0,
    };
    setAssets([...assets, newAsset]);
    setShowAdd(false);
    setSaved(true);
    setTimeout(()=>setSaved(false),3000);
  };

  return (
    <div className="fade-in">
      {saved && <div className="alert-banner alert-success">âœ… Infrastructure asset added successfully!</div>}

      {/* Stats row */}
      <div className="stats-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="card" style={{borderLeft:'3px solid var(--green)'}}>
          <div className="card-title">Operational</div>
          <div className="card-value" style={{color:'var(--green)'}}>{assets.filter(a=>a.status==='operational').length}</div>
        </div>
        <div className="card" style={{borderLeft:'3px solid var(--amber)'}}>
          <div className="card-title">In Maintenance</div>
          <div className="card-value" style={{color:'var(--amber)'}}>{assets.filter(a=>a.status==='maintenance').length}</div>
        </div>
        <div className="card" style={{borderLeft:'3px solid var(--red)'}}>
          <div className="card-title">Critical/Damaged</div>
          <div className="card-value" style={{color:'var(--red)'}}>{assets.filter(a=>['critical','damaged'].includes(a.status)).length}</div>
        </div>
        <div className="card" style={{borderLeft:'3px solid var(--cyan)'}}>
          <div className="card-title">Total Assets</div>
          <div className="card-value" style={{color:'var(--cyan)'}}>{assets.length}</div>
        </div>
      </div>

      {/* Controls */}
      <div style={{display:'flex',gap:10,alignItems:'center',marginBottom:16}}>
        <select className="form-select" style={{width:160}} value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">All Types</option>
          {['road','bridge','water_pipeline','street_light','traffic_signal','hospital'].map(t=>(
            <option key={t} value={t}>{t.replace(/_/g,' ')}</option>
          ))}
        </select>
        <select className="form-select" style={{width:140}} onChange={e=>setFilter(e.target.value)}>
          <option value="">All Status</option>
          {['operational','maintenance','damaged','critical'].map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn btn-primary" style={{marginLeft:'auto'}} onClick={()=>setShowAdd(!showAdd)}>
          + Add Asset
        </button>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className="card" style={{marginBottom:20,borderColor:'rgba(0,212,255,0.3)'}}>
          <div className="section-title" style={{marginBottom:16}}>âž• New Infrastructure Asset</div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Asset Name</label>
              <input className="form-input" placeholder="e.g. North Ring Road Segment A" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Asset Type</label>
              <select className="form-select" value={form.asset_type} onChange={e=>setForm({...form,asset_type:e.target.value})}>
                {['road','bridge','water_pipeline','street_light','traffic_signal','hospital','power_line','sewage'].map(t=>(
                  <option key={t} value={t}>{t.replace(/_/g,' ')}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Zone</label>
              <input className="form-input" placeholder="e.g. Downtown" value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Condition Score (0-100)</label>
              <input className="form-input" type="number" min="0" max="100" value={form.condition_score} onChange={e=>setForm({...form,condition_score:parseInt(e.target.value)||0})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Latitude</label>
              <input className="form-input" placeholder="28.6139" value={form.latitude} onChange={e=>setForm({...form,latitude:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Longitude</label>
              <input className="form-input" placeholder="77.2090" value={form.longitude} onChange={e=>setForm({...form,longitude:e.target.value})}/>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}>
              <label className="form-label">Address</label>
              <input className="form-input" placeholder="Full address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/>
            </div>
          </div>
          <div style={{display:'flex',gap:10}}>
            <button className="btn btn-primary" onClick={handleAdd}>ðŸ’¾ Save Asset</button>
            <button className="btn btn-secondary" onClick={()=>setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Assets Table */}
      <div className="card">
        <div className="overflow-table">
          <table className="data-table">
            <thead>
              <tr>
                <th>Asset ID</th><th>Name</th><th>Type</th><th>Zone</th>
                <th>Status</th><th>Condition</th><th>Age</th><th>Utilization</th><th>Last Inspection</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a=>(
                <tr key={a.id}>
                  <td style={{fontFamily:'Space Mono',color:'var(--cyan)',fontSize:11}}>{a.asset_id}</td>
                  <td style={{color:'var(--text)',fontWeight:500}}>{assetIcon(a.asset_type)} {a.name}</td>
                  <td style={{textTransform:'capitalize',fontSize:12}}>{a.asset_type.replace(/_/g,' ')}</td>
                  <td>{a.zone}</td>
                  <td><span className={`badge ${statusBadge(a.status)}`}>{a.status}</span></td>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div style={{width:50}}>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{width:`${a.condition_score}%`,background:a.condition_score>70?'var(--green)':a.condition_score>40?'var(--amber)':'var(--red)'}}/>
                        </div>
                      </div>
                      <span style={{fontFamily:'Space Mono',fontSize:12,color:a.condition_score>70?'var(--green)':a.condition_score>40?'var(--amber)':'var(--red)'}}>{a.condition_score}</span>
                    </div>
                  </td>
                  <td style={{fontFamily:'Space Mono',fontSize:12}}>{a.age_years}y</td>
                  <td>
                    <span style={{fontFamily:'Space Mono',fontSize:12,color:a.utilization_percent>90?'var(--red)':a.utilization_percent>75?'var(--amber)':'var(--text2)'}}>{a.utilization_percent}%</span>
                  </td>
                  <td style={{fontSize:12,color:'var(--text3)'}}>{fmtDate(a.last_inspection_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// PAGE: HEALTH MONITORING
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function HealthPage() {
  const [selected, setSelected] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const runAnalysis = (asset) => {
    setSelected(asset);
    setAnalyzing(true);
    setAnalysisResult(null);
    setTimeout(() => {
      setAnalyzing(false);
      const alerts = {
        'RD-001': ['âš ï¸ Road condition critical â€” potholes detected', 'ðŸ”´ Inspection overdue by 156 days', 'ðŸ•³ï¸ 14 potholes on this segment'],
        'BR-007': ['ðŸ“‹ Corrosion level 5/10 detected', 'Inspection due in 45 days'],
        'SL-023': ['ðŸ’¡ 32% of lights on this segment are out', 'â±ï¸ Faults reported 8 times in 30 days'],
      };
      const recs = {
        'RD-001': ['ðŸš¨ Emergency resurfacing within 30 days', 'Notify City Infrastructure Officer', 'Consider lane closure'],
        'BR-007': ['ðŸ“‹ Schedule maintenance within 2 weeks', 'Increase inspection frequency'],
        'SL-023': ['Emergency maintenance dispatch required', 'Schedule full line replacement'],
      };
      setAnalysisResult({
        alerts: alerts[asset.asset_id] || ['âœ… No critical alerts detected'],
        recommendations: recs[asset.asset_id] || ['Continue regular maintenance schedule'],
        predicted_failure: asset.health_level === 'critical' ? '2026-08-14' : null,
        risk_factors: { age: `${asset.asset_type} is aging`, inspection: `Last checked: ${fmtDate(MOCK_ASSETS.find(a=>a.asset_id===asset.asset_id)?.last_inspection_date)}` },
      });
    }, 1200);
  };

  const healthBars = MOCK_HEALTH.map(a => ({ label: a.asset_id, value: Math.round(a.health_score) }));

  return (
    <div className="fade-in">
      <div className="alert-banner alert-critical">
        ðŸ¤– <strong>AI RULE ENGINE ACTIVE</strong> â€” Analyzing {MOCK_HEALTH.length} assets using condition scores, age factors, inspection data, and sensor metadata.
      </div>

      {/* Health overview chart */}
      <div className="card" style={{marginBottom:20}}>
        <div className="section-header">
          <div className="section-title">Asset Health Scores</div>
          <span className="badge badge-red">2 Critical</span>
        </div>
        <BarChart labels={healthBars.map(h=>h.label)} values={healthBars.map(h=>h.value)} height={180}/>
        <div style={{display:'flex',gap:16,marginTop:12,flexWrap:'wrap'}}>
          {[['excellent','#00ff9d'],['good','#00d4ff'],['fair','#ffb800'],['poor','#ff7043'],['critical','#ff4757']].map(([lvl,c])=>(
            <div key={lvl} style={{display:'flex',alignItems:'center',gap:5,fontSize:11,fontFamily:'Space Mono'}}>
              <div style={{width:8,height:8,borderRadius:2,background:c}}/>
              <span style={{color:c,textTransform:'uppercase'}}>{lvl}: {MOCK_HEALTH.filter(h=>h.health_level===lvl).length}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {/* Asset List */}
        <div className="card">
          <div className="section-title" style={{marginBottom:14}}>Click Asset to Analyze</div>
          {MOCK_HEALTH.map(asset=>(
            <div key={asset.asset_id} onClick={()=>runAnalysis(asset)}
              style={{display:'flex',alignItems:'center',gap:12,padding:'12px 0',borderBottom:'1px solid var(--border)',cursor:'pointer',borderRadius:4,transition:'all 0.15s',padding:'10px 8px',marginBottom:2,background:selected?.asset_id===asset.asset_id?'rgba(0,212,255,0.05)':'transparent'}}>
              <div className="health-ring" style={{borderColor:healthColor(asset.health_level),color:healthColor(asset.health_level),fontSize:12,width:50,height:50}}>
                {Math.round(asset.health_score)}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:500,marginBottom:2,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{assetIcon(asset.asset_type)} {asset.name}</div>
                <div style={{display:'flex',gap:6,alignItems:'center'}}>
                  <span style={{fontFamily:'Space Mono',fontSize:10,color:'var(--text3)'}}>{asset.asset_id}</span>
                  <span className={`badge badge-sm ${healthBadge(asset.health_level)}`} style={{fontSize:10,padding:'2px 7px'}}>{asset.health_level}</span>
                  {asset.alert_count > 0 && <span style={{fontSize:10,color:'var(--red)'}}>âš ï¸ {asset.alert_count} alerts</span>}
                </div>
              </div>
              <div style={{fontSize:18,color:'var(--text3)'}}>â€º</div>
            </div>
          ))}
        </div>

        {/* Analysis Panel */}
        <div className="card">
          <div className="section-title" style={{marginBottom:14}}>ðŸ¤– AI Analysis Engine</div>
          {!selected && (
            <div style={{textAlign:'center',padding:'40px 20px',color:'var(--text3)'}}>
              <div style={{fontSize:40,marginBottom:12}}>ðŸ”</div>
              <div style={{fontFamily:'Space Mono',fontSize:12}}>SELECT AN ASSET TO ANALYZE</div>
              <div style={{fontSize:12,marginTop:8}}>Click any asset to run the health analysis rule engine</div>
            </div>
          )}
          {selected && analyzing && (
            <div style={{textAlign:'center',padding:'40px 20px'}}>
              <div style={{fontSize:36,marginBottom:12,animation:'pulse 1s infinite'}}>âš™ï¸</div>
              <div style={{fontFamily:'Space Mono',fontSize:12,color:'var(--cyan)'}}>ANALYZING {selected.asset_id}...</div>
              <div style={{fontSize:12,color:'var(--text3)',marginTop:8}}>Running rule-based checks...</div>
            </div>
          )}
          {selected && !analyzing && analysisResult && (
            <div className="fade-in">
              <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 14px',background:'var(--bg2)',borderRadius:8,marginBottom:16,border:`1px solid ${healthColor(selected.health_level)}44`}}>
                <div className="health-ring" style={{borderColor:healthColor(selected.health_level),color:healthColor(selected.health_level)}}>
                  {Math.round(selected.health_score)}
                </div>
                <div>
                  <div style={{fontSize:14,fontWeight:600}}>{selected.name}</div>
                  <div style={{fontSize:12,color:'var(--text3)'}}>{selected.asset_id} â€¢ {selected.zone}</div>
                  <span className={`badge ${healthBadge(selected.health_level)}`} style={{marginTop:4,display:'inline-flex'}}>{selected.health_level}</span>
                </div>
              </div>

              {analysisResult.predicted_failure && (
                <div className="alert-banner alert-critical" style={{marginBottom:12,fontSize:12}}>
                  ðŸ”® Predicted failure risk: <strong>{fmtDate(analysisResult.predicted_failure)}</strong>
                </div>
              )}

              <div style={{marginBottom:12}}>
                <div style={{fontSize:11,fontFamily:'Space Mono',color:'var(--text3)',marginBottom:8,textTransform:'uppercase',letterSpacing:1}}>Active Alerts ({analysisResult.alerts.length})</div>
                {analysisResult.alerts.map((a,i)=>(
                  <div key={i} style={{padding:'7px 10px',background:'rgba(255,71,87,0.08)',border:'1px solid rgba(255,71,87,0.2)',borderRadius:5,fontSize:12,color:'var(--red)',marginBottom:5}}>{a}</div>
                ))}
              </div>

              <div>
                <div style={{fontSize:11,fontFamily:'Space Mono',color:'var(--text3)',marginBottom:8,textTransform:'uppercase',letterSpacing:1}}>Recommendations</div>
                {analysisResult.recommendations.map((r,i)=>(
                  <div key={i} style={{padding:'7px 10px',background:'rgba(0,212,255,0.05)',border:'1px solid rgba(0,212,255,0.15)',borderRadius:5,fontSize:12,color:'var(--cyan)',marginBottom:5}}>{r}</div>
                ))}
              </div>

              <div style={{marginTop:12}}>
                <div style={{fontSize:11,fontFamily:'Space Mono',color:'var(--text3)',marginBottom:8,textTransform:'uppercase',letterSpacing:1}}>Risk Factors</div>
                {Object.entries(analysisResult.risk_factors).map(([k,v])=>(
                  <div key={k} style={{display:'flex',gap:8,marginBottom:4,fontSize:12}}>
                    <span style={{color:'var(--amber)',minWidth:80,fontFamily:'Space Mono',fontSize:10,textTransform:'uppercase'}}>{k}</span>
                    <span style={{color:'var(--text2)'}}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// PAGE: CITIZEN ISSUES
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function CitizenIssuePage({ userRole }) {
  const [issues, setIssues] = useState(MOCK_ISSUES);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ issue_type:'pothole', title:'', description:'', address:'', zone:'Residential', latitude:'', longitude:'' });
  const [submitted, setSubmitted] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [aiClassified, setAiClassified] = useState('');

  const aiClassify = (text) => {
    const kw = { pothole:['hole','pothole','crater'], water_leakage:['leak','pipe','water','burst'], street_light_failure:['light','lamp','dark'], garbage_overflow:['garbage','trash','waste'], road_damage:['road','crack','damage'] };
    for (const [type, words] of Object.entries(kw)) {
      if (words.some(w => text.toLowerCase().includes(w))) { setAiClassified(type); return type; }
    }
    setAiClassified('other'); return 'other';
  };

  const handleSubmit = () => {
    const detectedType = aiClassify(form.description);
    const newIssue = {
      id: issues.length + 1,
      issue_id: `ISS-${String(issues.length+1).padStart(5,'0')}`,
      ...form,
      issue_type: detectedType,
      status: 'pending',
      priority: ['water_leakage','flooding','road_damage'].includes(detectedType)?'high':'medium',
      priority_score: Math.round(Math.random()*40+30),
      citizen: 'current_user',
      created_at: new Date().toISOString(),
      assigned_team: null,
    };
    setIssues([newIssue, ...issues]);
    setSubmitted(newIssue);
    setShowForm(false);
    setActiveTab('list');
  };

  const updateStatus = (id, newStatus) => {
    setIssues(issues.map(i => i.id===id ? {...i,status:newStatus} : i));
  };

  return (
    <div className="fade-in">
      {submitted && (
        <div className="alert-banner alert-success">
          âœ… Issue <strong>{submitted.issue_id}</strong> submitted! AI classified as: <strong>{submitted.issue_type.replace(/_/g,' ')}</strong>. Priority: <strong>{submitted.priority}</strong>
        </div>
      )}

      <div style={{display:'flex',gap:10,marginBottom:20,alignItems:'center'}}>
        <div className="tab-row" style={{flex:1}}>
          {['list','map'].map(t=>(
            <button key={t} className={`tab-btn${activeTab===t?' active':''}`} onClick={()=>setActiveTab(t)}
              style={{maxWidth:120}}>
              {t==='list'?'ðŸ“‹ Issue List':'ðŸ—ºï¸ Map View'}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={()=>setShowForm(!showForm)}>+ Report Issue</button>
      </div>

      {/* Report Form */}
      {showForm && (
        <div className="card" style={{marginBottom:20,borderColor:'rgba(0,255,157,0.2)'}}>
          <div className="section-title" style={{marginBottom:16}}>ðŸš¨ Report an Infrastructure Issue</div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Issue Title</label>
              <input className="form-input" placeholder="Brief description" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Zone</label>
              <select className="form-select" value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}>
                {['Downtown','Residential','Industrial','Commercial','Hospital District','Suburban'].map(z=><option key={z}>{z}</option>)}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}>
              <label className="form-label">Description (AI will auto-classify issue type)</label>
              <textarea className="form-textarea" placeholder="Describe the problem in detail..." value={form.description}
                onChange={e=>{setForm({...form,description:e.target.value}); if(e.target.value.length>5) aiClassify(e.target.value);}}/>
              {aiClassified && (
                <div style={{marginTop:6,fontSize:12,color:'var(--cyan)',fontFamily:'Space Mono'}}>
                  ðŸ¤– AI Classification: <strong>{aiClassified.replace(/_/g,' ')}</strong>
                </div>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" placeholder="Street address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Coordinates (optional)</label>
              <input className="form-input" placeholder="28.6139, 77.2090" />
            </div>
          </div>
          <div style={{display:'flex',gap:10}}>
            <button className="btn btn-primary" onClick={handleSubmit}>ðŸ“¤ Submit Report</button>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {activeTab==='map' ? (
        <CityMap pins={issues.map(i=>({...i,latitude:28.595+Math.random()*0.05,longitude:77.185+Math.random()*0.05}))} type="issues"/>
      ) : (
        <>
          {/* Stats */}
          <div className="stats-grid" style={{gridTemplateColumns:'repeat(4,1fr)',marginBottom:16}}>
            {[['Pending','pending','var(--amber)'],['In Progress','in_progress','var(--cyan)'],['Resolved','resolved','var(--green)'],['Critical','critical','var(--red)']].map(([l,s,c])=>(
              <div key={s} className="card" style={{borderLeft:`3px solid ${c}`}}>
                <div className="card-title">{l}</div>
                <div className="card-value" style={{color:c,fontSize:24}}>{issues.filter(i=>i.status===s||i.priority===s).length}</div>
              </div>
            ))}
          </div>

          {/* Issues Table */}
          <div className="card">
            <div className="overflow-table">
              <table className="data-table">
                <thead><tr><th>ID</th><th>Issue</th><th>Type</th><th>Zone</th><th>Priority</th><th>Status</th><th>Team</th><th>Reported</th>
                  {['admin','officer'].includes(userRole) && <th>Actions</th>}
                </tr></thead>
                <tbody>
                  {issues.map(issue=>(
                    <tr key={issue.id}>
                      <td style={{fontFamily:'Space Mono',color:'var(--cyan)',fontSize:11}}>{issue.issue_id}</td>
                      <td style={{color:'var(--text)',maxWidth:180,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{issue.title}</td>
                      <td style={{fontSize:12}}>{issueIcon(issue.issue_type)} {issue.issue_type.replace(/_/g,' ')}</td>
                      <td style={{fontSize:12}}>{issue.zone}</td>
                      <td>
                        <span className={`badge ${issue.priority==='critical'?'badge-red':issue.priority==='high'?'badge-amber':issue.priority==='medium'?'badge-cyan':'badge-gray'}`}>
                          {issue.priority}
                        </span>
                      </td>
                      <td><span className={`badge ${statusBadge(issue.status)}`}>{issue.status.replace(/_/g,' ')}</span></td>
                      <td style={{fontSize:12,color:'var(--text3)'}}>{issue.assigned_team || 'â€”'}</td>
                      <td style={{fontSize:11,color:'var(--text3)',fontFamily:'Space Mono'}}>{fmtTime(issue.created_at)}</td>
                      {['admin','officer'].includes(userRole) && (
                        <td>
                          <div style={{display:'flex',gap:4}}>
                            {issue.status==='pending' && <button className="btn btn-xs btn-secondary" onClick={()=>updateStatus(issue.id,'in_progress')}>â–¶ Start</button>}
                            {issue.status==='in_progress' && <button className="btn btn-xs" style={{background:'rgba(0,255,157,0.1)',color:'var(--green)',border:'1px solid rgba(0,255,157,0.3)',padding:'3px 8px',borderRadius:4,cursor:'pointer',fontSize:11}} onClick={()=>updateStatus(issue.id,'resolved')}>âœ“ Resolve</button>}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// PAGE: CAPACITY MONITORING
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function CapacityPage() {
  const hours = ['06:00','08:00','10:00','12:00','14:00','16:00','18:00','20:00'];
  const trafficData = [45,72,68,55,60,89,94,78];
  const waterData = [50,55,62,68,65,72,78,68];
  const powerData = [60,75,82,79,77,85,90,82];

  return (
    <div className="fade-in">
      {/* Overload alerts */}
      {MOCK_CAPACITY.filter(r=>r.is_overload).map(r=>(
        <div key={r.zone} className="alert-banner alert-critical">
          ðŸ”´ <strong>OVERLOAD:</strong> {r.zone} â€” {r.resource_type.replace(/_/g,' ')} at <strong>{r.usage_percent}%</strong> utilization
        </div>
      ))}

      {/* Usage grid */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:24}}>
        {MOCK_CAPACITY.map(r=>(
          <div key={`${r.zone}-${r.resource_type}`} className="card" style={{borderLeft:`3px solid ${r.is_overload?'var(--red)':r.is_high_usage?'var(--amber)':'var(--green)'}`}}>
            <div style={{display:'flex',justify:'space-between',alignItems:'flex-start',marginBottom:10}}>
              <div>
                <div className="card-title">{r.zone}</div>
                <div style={{fontSize:12,color:'var(--text2)',textTransform:'capitalize'}}>{r.resource_type.replace(/_/g,' ')}</div>
              </div>
              <span className={`badge ${r.is_overload?'badge-red':r.is_high_usage?'badge-amber':'badge-green'}`} style={{fontSize:10}}>{r.status}</span>
            </div>
            <div style={{display:'flex',alignItems:'baseline',gap:4,marginBottom:8}}>
              <span style={{fontFamily:'Space Mono',fontSize:24,fontWeight:700,color:r.is_overload?'var(--red)':r.is_high_usage?'var(--amber)':'var(--text)'}}>{r.usage_percent}%</span>
              <span style={{fontSize:11,color:'var(--text3)'}}>of {r.capacity_value.toLocaleString()}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{
                width:`${r.usage_percent}%`,
                background:r.is_overload?'var(--red)':r.is_high_usage?'var(--amber)':'var(--green)'
              }}/>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid-3">
        <div className="card">
          <div className="section-title" style={{marginBottom:12}}>ðŸš— Traffic Load (Today)</div>
          <LineChart labels={hours} values={trafficData} color="#ff4757" height={140}/>
          <div style={{fontSize:11,color:'var(--text3)',marginTop:8,fontFamily:'Space Mono'}}>PEAK: 94% @ 18:00</div>
        </div>
        <div className="card">
          <div className="section-title" style={{marginBottom:12}}>ðŸ’§ Water Usage</div>
          <LineChart labels={hours} values={waterData} color="#00d4ff" height={140}/>
          <div style={{fontSize:11,color:'var(--text3)',marginTop:8,fontFamily:'Space Mono'}}>AVG: 65% utilization</div>
        </div>
        <div className="card">
          <div className="section-title" style={{marginBottom:12}}>âš¡ Power Grid</div>
          <LineChart labels={hours} values={powerData} color="#ffb800" height={140}/>
          <div style={{fontSize:11,color:'var(--text3)',marginTop:8,fontFamily:'Space Mono'}}>PEAK: 90% @ 18:00</div>
        </div>
      </div>

      {/* Zone summary table */}
      <div className="card" style={{marginTop:20}}>
        <div className="section-title" style={{marginBottom:14}}>Zone Resource Summary</div>
        <table className="data-table">
          <thead><tr><th>Zone</th><th>Resource</th><th>Usage</th><th>Capacity</th><th>Utilization</th><th>Status</th></tr></thead>
          <tbody>
            {MOCK_CAPACITY.map((r,i)=>(
              <tr key={i}>
                <td style={{color:'var(--text)',fontWeight:500}}>{r.zone}</td>
                <td style={{textTransform:'capitalize',fontSize:12}}>{r.resource_type.replace(/_/g,' ')}</td>
                <td style={{fontFamily:'Space Mono',fontSize:12}}>{r.usage_value.toLocaleString()}</td>
                <td style={{fontFamily:'Space Mono',fontSize:12,color:'var(--text3)'}}>{r.capacity_value.toLocaleString()}</td>
                <td>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    <div style={{width:60}}>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{width:`${r.usage_percent}%`,background:r.is_overload?'var(--red)':r.is_high_usage?'var(--amber)':'var(--green)'}}/>
                      </div>
                    </div>
                    <span style={{fontFamily:'Space Mono',fontSize:12,color:r.is_overload?'var(--red)':r.is_high_usage?'var(--amber)':'var(--text)'}}>{r.usage_percent}%</span>
                  </div>
                </td>
                <td><span className={`badge ${r.is_overload?'badge-red':r.is_high_usage?'badge-amber':'badge-green'}`}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// PAGE: INCIDENT RESPONSE
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function ResponsePage() {
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [plan, setPlan] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [dispatched, setDispatched] = useState([]);

  const criticalIssues = MOCK_ISSUES.filter(i => ['critical','high'].includes(i.priority) && i.status !== 'resolved');

  const generatePlan = (issue) => {
    setSelectedIssue(issue);
    setGenerating(true);
    setPlan(null);
    setTimeout(() => {
      setGenerating(false);
      const PLANS = {
        water_leakage: {
          urgency:'HIGH', eta:25,
          teams:[
            {name:'Utility Team 1', type:'utility', distance:1.2, eta_minutes:8, contact:'555-0501'},
            {name:'Repair Team Beta', type:'repair', distance:2.1, eta_minutes:14, contact:'555-0102'},
          ],
          steps:['1. Shut off water supply to Block 4, Sector 7','2. Deploy Utility Team to locate leak source','3. Cordon off affected footpath','4. Repair pipeline breach','5. Restore supply and verify pressure'],
          nearest_hospital:{name:'City Hospital Annex',distance_km:2.1},
          nearest_police:{name:'Police Unit C',distance_km:1.8},
        },
        road_damage: {
          urgency:'HIGH', eta:35,
          teams:[
            {name:'Repair Team Alpha', type:'repair', distance:0.8, eta_minutes:6, contact:'555-0101'},
            {name:'Police Unit C', type:'police', distance:1.5, eta_minutes:10, contact:'555-0301'},
          ],
          steps:['1. Deploy police for traffic management','2. Mark and cordon road collapse area','3. Assess structural damage extent','4. Deploy repair crew','5. Emergency patching and reopening'],
          nearest_hospital:{name:'City Hospital Annex',distance_km:3.2},
          nearest_police:{name:'Police Unit C',distance_km:1.5},
        },
      };
      setPlan(PLANS[issue.issue_type] || PLANS['road_damage']);
    }, 1000);
  };

  const dispatch = (teamName) => {
    setDispatched([...dispatched, teamName]);
  };

  return (
    <div className="fade-in">
      <div className="grid-2" style={{alignItems:'start'}}>
        {/* Issue selection */}
        <div>
          <div className="section-header">
            <div className="section-title">Active Critical Incidents</div>
            <span className="badge badge-red">{criticalIssues.length} Urgent</span>
          </div>
          {criticalIssues.map(issue=>(
            <div key={issue.id} className="card" style={{marginBottom:10,cursor:'pointer',borderColor:selectedIssue?.id===issue.id?'rgba(0,212,255,0.5)':'var(--border)',transition:'all 0.2s'}}
              onClick={()=>generatePlan(issue)}>
              <div style={{display:'flex',justify:'space-between',alignItems:'flex-start'}}>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:600,marginBottom:4}}>{issueIcon(issue.issue_type)} {issue.title}</div>
                  <div style={{fontSize:12,color:'var(--text3)',marginBottom:8}}>{issue.address} â€¢ {issue.zone}</div>
                  <div style={{display:'flex',gap:6}}>
                    <span className={`badge ${issue.priority==='critical'?'badge-red':'badge-amber'}`}>{issue.priority}</span>
                    <span className={`badge ${statusBadge(issue.status)}`}>{issue.status.replace(/_/g,' ')}</span>
                    <span style={{fontFamily:'Space Mono',fontSize:10,color:'var(--text3)'}}>{issue.issue_id}</span>
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" style={{marginLeft:8}}>
                  {selectedIssue?.id===issue.id ? 'âœ“ Selected' : 'ðŸ¤– AI Plan'}
                </button>
              </div>
            </div>
          ))}

          {/* Teams status */}
          <div className="section-header" style={{marginTop:20}}>
            <div className="section-title">Response Teams</div>
          </div>
          <div className="card">
            <table className="data-table">
              <thead><tr><th>Team</th><th>Type</th><th>Zone</th><th>Status</th></tr></thead>
              <tbody>
                {MOCK_TEAMS.map(t=>(
                  <tr key={t.id}>
                    <td style={{fontSize:13}}>{teamIcon(t.team_type)} {t.name}</td>
                    <td style={{fontSize:11,color:'var(--text3)',textTransform:'capitalize'}}>{t.team_type}</td>
                    <td style={{fontSize:12}}>{t.zone}</td>
                    <td><span className={`badge ${statusBadge(t.status)}`}>{t.status.replace(/_/g,' ')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Response Plan */}
        <div>
          <div className="section-header">
            <div className="section-title">ðŸ¤– AI Response Plan</div>
          </div>
          {!selectedIssue && (
            <div className="card" style={{textAlign:'center',padding:'48px 24px'}}>
              <div style={{fontSize:48,marginBottom:12}}>ðŸš¨</div>
              <div style={{fontFamily:'Space Mono',fontSize:12,color:'var(--text3)'}}>SELECT AN INCIDENT</div>
              <div style={{fontSize:13,color:'var(--text3)',marginTop:8}}>Click a critical incident to generate an AI response plan</div>
            </div>
          )}
          {selectedIssue && generating && (
            <div className="card" style={{textAlign:'center',padding:'48px 24px'}}>
              <div style={{fontSize:36,animation:'pulse 1s infinite',marginBottom:12}}>ðŸ§ </div>
              <div style={{fontFamily:'Space Mono',fontSize:12,color:'var(--cyan)'}}>GENERATING RESPONSE PLAN...</div>
              <div style={{fontSize:12,color:'var(--text3)',marginTop:8}}>Locating nearest resources...</div>
            </div>
          )}
          {selectedIssue && !generating && plan && (
            <div className="fade-in">
              <div className="card" style={{marginBottom:14,borderColor:`rgba(${plan.urgency==='HIGH'?'255,71,87':'255,184,0'},0.3)`}}>
                <div style={{display:'flex',justify:'space-between',alignItems:'center',marginBottom:12}}>
                  <div>
                    <div style={{fontSize:13,fontWeight:600}}>Incident: {selectedIssue.title}</div>
                    <div style={{fontSize:11,color:'var(--text3)'}}>{selectedIssue.address}</div>
                  </div>
                  <span className={`badge ${plan.urgency==='HIGH'?'badge-red':'badge-amber'}`}>{plan.urgency}</span>
                </div>
                <div style={{display:'flex',gap:16}}>
                  <div><div className="card-title">Est. Response</div><div style={{fontFamily:'Space Mono',fontSize:20,color:'var(--cyan)'}}>{plan.eta}m</div></div>
                  <div><div className="card-title">Nearest Hospital</div><div style={{fontSize:13,color:'var(--text2)'}}>{plan.nearest_hospital?.name} ({plan.nearest_hospital?.distance_km}km)</div></div>
                  <div><div className="card-title">Nearest Police</div><div style={{fontSize:13,color:'var(--text2)'}}>{plan.nearest_police?.name} ({plan.nearest_police?.distance_km}km)</div></div>
                </div>
              </div>

              <div className="card" style={{marginBottom:14}}>
                <div className="section-title" style={{marginBottom:12}}>Recommended Teams</div>
                {plan.teams.map((t,i)=>(
                  <div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                    <div style={{fontSize:24}}>{teamIcon(t.type)}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:500}}>{t.name}</div>
                      <div style={{fontSize:11,color:'var(--text3)'}}>ðŸ“ {t.distance}km away â€¢ â±ï¸ ETA {t.eta_minutes} min â€¢ ðŸ“ž {t.contact}</div>
                    </div>
                    <button
                      className={`btn btn-sm ${dispatched.includes(t.name)?'btn-secondary':'btn-primary'}`}
                      onClick={()=>dispatch(t.name)}
                      disabled={dispatched.includes(t.name)}>
                      {dispatched.includes(t.name) ? 'âœ“ Dispatched' : 'ðŸš€ Dispatch'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="section-title" style={{marginBottom:12}}>Response Steps</div>
                {plan.steps.map((step,i)=>(
                  <div key={i} style={{display:'flex',gap:10,padding:'8px 0',borderBottom:'1px solid var(--border)',alignItems:'flex-start'}}>
                    <div style={{width:22,height:22,borderRadius:'50%',background:'rgba(0,212,255,0.1)',border:'1px solid rgba(0,212,255,0.3)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontFamily:'Space Mono',color:'var(--cyan)',flexShrink:0}}>{i+1}</div>
                    <span style={{fontSize:13,color:'var(--text2)'}}>{step.slice(3)}</span>
                  </div>
                ))}
              </div>

              <div style={{marginTop:14}}>
                <CityMap pins={[
                  {latitude:selectedIssue.latitude||28.61,longitude:selectedIssue.longitude||77.20,name:selectedIssue.title,zone:'Incident',issue_type:selectedIssue.issue_type},
                  ...MOCK_TEAMS.filter(t=>plan.teams.some(p=>p.name===t.name)).map(t=>({...t,latitude:t.latitude,longitude:t.longitude}))
                ]} type="teams"/>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// PAGE: ADMIN PANEL
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function AdminPage() {
  const users = [
    {id:1,username:'admin_chen',role:'admin',email:'chen@city.gov',zone:'All',last_active:'2 min ago'},
    {id:2,username:'officer_raj',role:'officer',email:'raj@city.gov',zone:'Downtown',last_active:'15 min ago'},
    {id:3,username:'maint_team1',role:'maintenance',email:'mt1@city.gov',zone:'Industrial',last_active:'1 hr ago'},
    {id:4,username:'citizen_priya',role:'citizen',email:'priya@email.com',zone:'Residential',last_active:'3 hr ago'},
  ];

  const logs = [
    {action:'Created infrastructure asset RD-002',module:'infrastructure',time:'2 min ago',user:'officer_raj'},
    {action:'Dispatched teams to ISS-00002',module:'response',time:'8 min ago',user:'admin_chen'},
    {action:'Reported issue ISS-00005',module:'citizen_issues',time:'1 hr ago',user:'citizen_sara'},
    {action:'Updated asset status BR-007',module:'infrastructure',time:'2 hr ago',user:'officer_raj'},
    {action:'Health analysis run on RD-001',module:'health',time:'3 hr ago',user:'admin_chen'},
  ];

  const moduleColors = { infrastructure:'#00d4ff',response:'#ff4757',citizen_issues:'#ffb800',health:'#00ff9d',auth:'#a78bfa' };

  return (
    <div className="fade-in">
      {/* KPIs */}
      <div className="stats-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="card" style={{borderLeft:'3px solid var(--cyan)'}}>
          <div className="card-title">Total Users</div>
          <div className="card-value" style={{color:'var(--cyan)'}}>247</div>
          <div className="card-delta">â†‘ 12 new this month</div>
        </div>
        <div className="card" style={{borderLeft:'3px solid var(--green)'}}>
          <div className="card-title">API Requests (Today)</div>
          <div className="card-value" style={{color:'var(--green)'}}>1,842</div>
          <div className="card-delta">â†‘ 23% from yesterday</div>
        </div>
        <div className="card" style={{borderLeft:'3px solid var(--amber)'}}>
          <div className="card-title">Resolution Rate</div>
          <div className="card-value" style={{color:'var(--amber)'}}>68.4%</div>
          <div className="card-delta">â†‘ 4.2% this week</div>
        </div>
        <div className="card" style={{borderLeft:'3px solid var(--purple)'}}>
          <div className="card-title">Avg Response Time</div>
          <div className="card-value" style={{color:'#a78bfa'}}>47m</div>
          <div className="card-delta">â†“ 12m improvement</div>
        </div>
      </div>

      <div className="grid-2">
        {/* User management */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">User Management</div>
            <button className="btn btn-primary btn-sm">+ Add User</button>
          </div>
          <table className="data-table">
            <thead><tr><th>Username</th><th>Role</th><th>Zone</th><th>Last Active</th><th></th></tr></thead>
            <tbody>
              {users.map(u=>(
                <tr key={u.id}>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div className="user-avatar" style={{width:24,height:24,fontSize:10}}>
                        {u.username[0].toUpperCase()}
                      </div>
                      <span style={{fontSize:13}}>{u.username}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${u.role==='admin'?'badge-red':u.role==='officer'?'badge-amber':u.role==='maintenance'?'badge-cyan':'badge-gray'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{fontSize:12,color:'var(--text3)'}}>{u.zone}</td>
                  <td style={{fontSize:11,color:'var(--text3)',fontFamily:'Space Mono'}}>{u.last_active}</td>
                  <td><button className="btn btn-xs btn-secondary">Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Activity log */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">Activity Log</div>
            <span className="badge badge-cyan">Live</span>
          </div>
          {logs.map((log,i)=>(
            <div key={i} style={{display:'flex',gap:10,padding:'10px 0',borderBottom:'1px solid var(--border)',alignItems:'flex-start'}}>
              <div style={{width:8,height:8,borderRadius:'50%',background:moduleColors[log.module]||'#8faec8',marginTop:4,flexShrink:0}}/>
              <div style={{flex:1}}>
                <div style={{fontSize:13,color:'var(--text2)'}}>{log.action}</div>
                <div style={{fontSize:11,color:'var(--text3)',fontFamily:'Space Mono',marginTop:2}}>
                  {log.user} â€¢ {log.time}
                </div>
              </div>
              <span style={{fontSize:9,padding:'2px 6px',background:'rgba(255,255,255,0.03)',border:'1px solid var(--border)',borderRadius:3,fontFamily:'Space Mono',color:moduleColors[log.module]||'#8faec8',textTransform:'uppercase',letterSpacing:0.5,flexShrink:0}}>
                {log.module.replace(/_/g,' ')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* API Status */}
      <div className="card" style={{marginTop:20}}>
        <div className="section-title" style={{marginBottom:14}}>API Endpoint Status</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:10}}>
          {[
            {ep:'POST /api/auth/login/',status:'200 OK',time:'42ms'},
            {ep:'GET /api/infrastructure/',status:'200 OK',time:'68ms'},
            {ep:'GET /api/health/overview/',status:'200 OK',time:'124ms'},
            {ep:'GET /api/issues/',status:'200 OK',time:'55ms'},
            {ep:'GET /api/capacity/',status:'200 OK',time:'38ms'},
            {ep:'POST /api/response/dispatch/',status:'200 OK',time:'89ms'},
          ].map((api,i)=>(
            <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 14px',background:'var(--bg2)',borderRadius:6,border:'1px solid var(--border)'}}>
              <span style={{fontFamily:'Space Mono',fontSize:11,color:'var(--text2)'}}>{api.ep}</span>
              <div style={{display:'flex',gap:8,alignItems:'center'}}>
                <span style={{fontFamily:'Space Mono',fontSize:10,color:'var(--green)'}}>{api.status}</span>
                <span style={{fontFamily:'Space Mono',fontSize:10,color:'var(--text3)'}}>{api.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// MAIN APP
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const NAV_ITEMS = [
  { id:'overview', label:'Overview', icon:'ðŸ“¡', section:'MONITOR' },
  { id:'health', label:'Health Analysis', icon:'ðŸ©º', section:'MONITOR' },
  { id:'capacity', label:'Capacity Monitor', icon:'ðŸ“Š', section:'MONITOR' },
  { id:'infrastructure', label:'Infrastructure', icon:'ðŸ—ï¸', section:'MANAGE' },
  { id:'issues', label:'Citizen Issues', icon:'ðŸ“¢', section:'MANAGE' },
  { id:'response', label:'Incident Response', icon:'ðŸš¨', section:'MANAGE' },
  { id:'admin', label:'Admin Panel', icon:'âš™ï¸', section:'ADMIN', roles:['admin'] },
];

const PAGE_TITLES = {
  overview:'System Overview',
  health:'Infrastructure Health & Anomaly Analysis',
  capacity:'Capacity & Utilization Monitoring',
  infrastructure:'Infrastructure Asset Management',
  issues:'Citizen Issue Processing',
  response:'Smart Response & Resource Coordination',
  admin:'Admin Control Panel',
};

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('overview');

  if (!user) return <LoginPage onLogin={setUser} />;

  const navItems = NAV_ITEMS.filter(n => !n.roles || n.roles.includes(user.role));
  const sections = [...new Set(navItems.map(n=>n.section))];

  return (
    <div className="app">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark"><div className="dot"/>UrbanPulse<span style={{color:'var(--green)'}}>AI</span></div>
          <div className="logo-sub">Smart City Intelligence</div>
        </div>

        {sections.map(sec=>(
          <div key={sec}>
            <div className="sidebar-section">{sec}</div>
            {navItems.filter(n=>n.section===sec).map(n=>(
              <div key={n.id} className={`nav-item${page===n.id?' active':''}`} onClick={()=>setPage(n.id)}>
                <span className="nav-icon">{n.icon}</span>
                {n.label}
              </div>
            ))}
          </div>
        ))}

        <div className="sidebar-bottom">
          <div className="user-chip" onClick={()=>setUser(null)}>
            <div className="user-avatar">{user.name[0]}</div>
            <div className="user-info">
              <div className="user-name">{user.name}</div>
              <div className="user-role">{user.role}</div>
            </div>
            <span style={{fontSize:12,color:'var(--text3)'}}>â†’</span>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="main">
        <div className="topbar">
          <div className="topbar-title">{PAGE_TITLES[page]}</div>
          <div style={{display:'flex',alignItems:'center',gap:16}}>
            <span style={{fontSize:11,fontFamily:'Space Mono',color:'var(--text3)'}}>{new Date().toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric'})}</span>
            <div className="topbar-status"><div className="status-dot"/>LIVE</div>
          </div>
        </div>

        <div className="page-content">
          {page === 'overview' && <OverviewPage />}
          {page === 'health' && <HealthPage />}
          {page === 'capacity' && <CapacityPage />}
          {page === 'infrastructure' && <InfrastructurePage />}
          {page === 'issues' && <CitizenIssuePage userRole={user.role} />}
          {page === 'response' && <ResponsePage />}
          {page === 'admin' && <AdminPage />}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

