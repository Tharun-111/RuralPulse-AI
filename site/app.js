'use strict';
const D=Rural, key='ruralpulse-demo-v1';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(v,label,selected)=>`<option value="${esc(v)}"${v===selected?' selected':''}>${esc(label)}</option>`;
const options=(obj,selected)=>Object.entries(obj).map(([k,v])=>option(k,Array.isArray(v)?v[0]:v,selected)).join('');
const wards=(selected)=>D.WARDS.map(w=>option(w,w,selected)).join('');
const fmt=v=>String(v).replaceAll('_',' ').replace(/^./,x=>x.toUpperCase());
const tag=v=>`<span class="tag ${esc(String(v).toLowerCase().replaceAll(' ','-'))}">${esc(fmt(v))}</span>`;
const pct=(v)=>Math.max(0,Math.min(100,v));
const progress=(v,risk=false)=>`<div class="progress ${risk?'bar-critical':''}" aria-label="${v}%"><span style="width:${pct(v)}%"></span></div>`;
let warning='';
function load(){
 try{const raw=JSON.parse(localStorage.getItem(key));if(raw&&Array.isArray(raw.assets)&&Array.isArray(raw.issues)&&Array.isArray(raw.resources)&&Array.isArray(raw.teams)&&Array.isArray(raw.audit)&&Number.isInteger(raw.seq)){raw.assets.forEach(D.validateAsset);raw.issues.forEach(D.validateIssue);raw.resources.forEach(D.resource);return raw;}}catch{warning='Previous demo records could not be restored.'}return D.seed();
}
let state=load(),role='officer',editId=null,filters={ward:'all',search:''};
const el=id=>document.getElementById(id);
const pages={overview:['◈','Village overview'],assets:['▦','Asset register'],health:['✚','Health checks'],issues:['◉','Grievances'],capacity:['▥','Service demand'],response:['▸','Work coordination'],admin:['⚙','Administration']};
const manage=()=>['officer','admin'].includes(role);
const field=()=>manage()||role==='worker';
function displayNotice(msg,error=false){el('notice').innerHTML=msg?`<div class="notice${error?' error':''}">${esc(msg)}</div>`:''}
function save(action){
 state.audit.unshift({time:new Date().toISOString(),role,action});
 try{localStorage.setItem(key,JSON.stringify(state));displayNotice(action+'. Saved on this device.')}catch{displayNotice(action+'. Browser storage unavailable; changes will not survive reload.',true)}
}
const allowed=()=>Object.keys(pages).filter(p=>p!=='admin'||role==='admin');
function page(){const candidate=location.hash.slice(1);return allowed().includes(candidate)?candidate:'overview'}
function setNav(){el('navigation').innerHTML=allowed().map(p=>`<a href="#${p}" ${page()===p?'aria-current="page"':''}>${pages[p][0]} &nbsp;${pages[p][1]}</a>`).join('')}
function header(title,subtitle){return `<div class="title-row"><div><h1>${esc(title)}</h1><p class="sub">${esc(subtitle)}</p></div></div>`}
const card=(title,body)=>`<section class="card"><h2>${esc(title)}</h2>${body}</section>`;
const active=()=>state.issues.filter(i=>!['resolved','closed'].includes(i.status));
const ordered=()=>[...active()].sort((a,b)=>D.priority(b).score-D.priority(a).score);
function overview(){
 const checks=state.assets.map(a=>D.health(a)),urgent=ordered().filter(i=>D.priority(i).level==='Urgent'),available=state.teams.filter(t=>t.status==='available').length;
 const metric=(label,value,sub)=>`<div class="card"><small>${label}</small><div class="metric">${value}</div><small>${sub}</small></div>`;
 return `<section class="hero"><small>GRAM PANCHAYAT · SERVICE PLANNING</small><h1>A healthier, connected village.</h1><p>Monitor rural public assets, prioritize household grievances and coordinate field crews across hamlets.</p><span class="tag">Fictional village</span><span class="tag">Local records only</span></section>
 <div class="grid metrics">${metric('Registered assets',state.assets.length,'Village facilities')}${metric('Critical assets',checks.filter(x=>x.level==='Critical').length,'Inspection-based checks')}${metric('Open grievances',active().length,urgent.length+' urgent')}${metric('Available crews',available,'Simulated resources')}</div>
 <div class="grid">${card('Hamlet coverage',D.WARDS.map(w=>{const as=state.assets.filter(a=>a.ward===w);return `<div class="ward"><span><strong>${esc(w)}</strong><br><small>${as.length} registered assets · ${active().filter(i=>i.ward===w).length} open issues</small></span><span>${progress(as.length?Math.round(as.reduce((s,a)=>s+D.health(a).score,0)/as.length):0)}<small>Mean health score</small></span></div>`}).join(''))}
 ${card('Priority grievance queue',`<div class="rows">${ordered().slice(0,5).map(i=>`<div class="queue-row"><span><strong>${esc(i.title)}</strong><small>${esc(i.ward)} · ${i.households} estimated households</small></span>${tag(D.priority(i).level+'')}</div>`).join('')||'<p>No open grievances.</p>'}</div><div class="buttons"><a href="#issues">View all grievances →</a></div>`)}</div>
 ${card('Village service demand',state.resources.slice(0,4).map(r=>`<div class="ward"><span>${esc(D.RESOURCES[r.type][0])}<br><small>${esc(r.ward)}</small></span><span>${D.resource(r).pct}% · ${tag(D.resource(r).level)} ${progress(D.resource(r).pct,D.resource(r).pct>90)}</span></div>`).join('')+'<a href="#capacity">Review allocations →</a>')}`;
}
function filtered(arr){return arr.filter(a=>(filters.ward==='all'||a.ward===filters.ward)&&(!filters.search||JSON.stringify(a).toLowerCase().includes(filters.search.toLowerCase())))}
function toolbar(){return `<div class="toolbar"><label>Hamlet<select id="filter-ward">${option('all','All hamlets',filters.ward)}${wards(filters.ward)}</select></label><label>Search<input id="filter-search" value="${esc(filters.search)}" placeholder="Name or issue"></label><button class="secondary" id="apply-filter">Apply filters</button></div>`}
const label=(s,inner,wide=false)=>`<label${wide?' class="wide"':''}>${s}${inner}</label>`;
const input=(name,v,type='text',attrs='')=>`<input name="${name}" type="${type}" value="${esc(v)}" required ${attrs}>`;
const select=(name,opts)=>`<select name="${name}" required>${opts}</select>`;
function assets(){
 const a=state.assets.find(x=>x.id===editId)||{name:'',type:'pump',ward:D.WARDS[0],condition:75,households:1,inspected:D.today(),capacity:0,load:0};
 const form=manage()?card(editId?'Edit village asset':'Register village asset',`<form id="asset-form"><div class="form-grid">
 ${label('Asset name',input('name',a.name,'text','maxlength="120"'))}${label('Asset type',select('type',options(D.TYPES,a.type)))}${label('Hamlet',select('ward',wards(a.ward)))}
 ${label('Inspection condition (0–100)',input('condition',a.condition,'number','min="0" max="100"'))}${label('Households served (estimate)',input('households',a.households,'number','min="1" max="10000"'))}${label('Last inspected',input('inspected',a.inspected,'date','max="'+D.today()+'"'))}${label('Service capacity (same unit as load; 0 if not applicable)',input('capacity',a.capacity,'number','min="0" max="100000000" step="any"'))}${label('Current load (same unit as capacity)',input('load',a.load,'number','min="0" max="100000000" step="any"'))}</div><div class="buttons"><button>Save asset</button>${editId?'<button type="button" class="secondary" id="cancel-edit">Cancel</button>':''}</div></form>`):'';
 return header('Village asset register','Track roads, water facilities, schools, health centres and other rural public assets.')+toolbar()+`<div class="table-wrap"><table><thead><tr><th>Asset</th><th>Hamlet</th><th>Condition</th><th>Households</th><th>Last inspected</th>${manage()?'<th>Actions</th>':''}</tr></thead><tbody>${filtered(state.assets).map(x=>`<tr><td><strong>${esc(x.name)}</strong><small>${esc(D.TYPES[x.type][0])}</small></td><td>${esc(x.ward)}</td><td>${x.condition}/100 · ${tag(D.health(x).level)}</td><td>${x.households}</td><td>${x.inspected}</td>${manage()?`<td><button class="secondary" data-edit="${x.id}">Edit</button> <button class="danger" data-delete="${x.id}">Delete</button></td>`:''}</tr>`).join('')||'<tr><td colspan="6">No matching assets.</td></tr>'}</tbody></table></div><br>${form}`;
}
function health(){
 return header('Infrastructure health checks','Transparent screening from inspection condition, inspection age and recorded utilization. Not a structural-safety assessment.')+toolbar()+`<div class="grid">${filtered(state.assets).map(a=>{const h=D.health(a);return card(a.name,`<p>${esc(D.TYPES[a.type][0])} · ${esc(a.ward)}</p><div class="title-row"><strong class="metric">${h.score}/100</strong>${tag(h.level)}</div>${progress(h.score,h.score<40)}<p class="details">Inspection age: ${h.age} days · Utilization: ${h.utilization===null?'Not applicable':h.utilization+'%'}</p><p>${h.alerts.length?h.alerts.map(esc).join(' · '):'No threshold flags'}</p><small>Suggested next step: ${esc(h.recommendation)}</small>`)}).join('')||'<p>No matching assets.</p>'}</div>`;
}
function issues(){
 const rows=filtered([...state.issues].sort((a,b)=>D.priority(b).score-D.priority(a).score));
 return header('Village grievances','Every fictional issue is scored by severity, household impact, essential-service category and waiting time.')+toolbar()+`<div class="table-wrap"><table><thead><tr><th>Grievance</th><th>Hamlet</th><th>Priority</th><th>Status / crew</th><th>Next action</th></tr></thead><tbody>${rows.map(i=>{const p=D.priority(i);return `<tr><td><strong>${esc(i.title)}</strong><small>${esc(D.ISSUES[i.type][0])} · ${esc(i.description)}</small></td><td>${esc(i.ward)}<br><small>${i.households} households · ${i.reported}</small></td><td>${tag(p.level)} ${p.score}/100</td><td>${tag(i.status)}<br><small>${esc(state.teams.find(t=>t.id===i.team)?.name||'Unassigned')}</small></td><td>${i.status==='reported'&&manage()?'<a href="#response">Plan crew</a>':(['assigned','in_progress'].includes(i.status)&&field()||i.status==='resolved'&&manage())?`<button data-next="${i.id}">${fmt(D.transitions[i.status][0])}</button>`:'—'}</td></tr>`}).join('')||'<tr><td colspan="5">No matching grievances.</td></tr>'}</tbody></table></div><br>`+card('Report a village issue',`<form id="issue-form"><div class="form-grid">${label('Issue title',input('title','','text','maxlength="120"'))}${label('Issue category',select('type',options(D.ISSUES,'pump')))}${label('Hamlet',select('ward',wards()))}${label('Severity (1 routine – 5 severe service loss)',input('severity',3,'number','min="1" max="5"'))}${label('Estimated households affected',input('households',1,'number','min="1" max="10000"'))}${label('Description (fictional, no personal data)','<textarea name="description" maxlength="500" required></textarea>',true)}</div><div class="buttons"><button type="button" class="secondary" id="suggest-category">Suggest category from wording</button><button>Submit grievance</button></div></form>`);
}
function capacity(){
 return header('Rural service demand','Compare recorded demand and allocation in explicitly named units; these are fictional daily readings.')+`<div class="resource-grid">${state.resources.map((r,n)=>{const h=D.resource(r),[name,unit]=D.RESOURCES[r.type];return card(name,`<p>${esc(r.ward)} · ${esc(unit)}</p><div class="title-row"><strong class="metric">${h.pct}%</strong>${tag(h.level)}</div>${progress(h.pct,h.pct>90)}<p><strong>${r.usage}</strong> demand / ${r.capacity} capacity</p>${manage()?`<form class="capacity-form" data-index="${n}"><div class="form-grid">${label('Demand',input('usage',r.usage,'number','min="0" max="100000000" step="any"'))}${label('Capacity',input('capacity',r.capacity,'number','min="1" max="100000000" step="any"'))}</div><div class="buttons"><button>Update reading</button></div></form>`:''}`)}).join('')}</div>`;
}
function response(){
 return header('Work coordination','Recommended available crews based on task category and illustrative hamlet distance. This never contacts or dispatches a real crew.')+`<div class="risk-box">Planning only: distance is a fictional ward-index heuristic, not GPS routing or an actual arrival estimate. Human review is required before any real action.</div>`+card('Open work plans',ordered().map(i=>{const teams=D.suggest(i,state.teams);return `<div class="queue-row"><span><strong>${esc(i.title)} ${tag(D.priority(i).level)}</strong><small>${esc(i.ward)} · ${i.households} households · ${tag(i.status)}</small><p class="details">${esc(D.ACTIONS[D.ISSUES[i.type][1]])}</p>${i.status==='reported'?(teams.length?`<p>Suggested: ${esc(teams[0].name)} · ${teams[0].distance} illustrative km / ${teams[0].eta} indicative min</p>`:'<p>No suitable available crew; officer review required.</p>'):`<small>Assigned: ${esc(state.teams.find(t=>t.id===i.team)?.name||'Unknown')}</small>`}</span>${i.status==='reported'&&manage()&&teams.length?`<button data-assign="${i.id}" data-team="${teams[0].id}">Assign demo crew</button>`:''}</div>`}).join('')||'<p>No open work plans.</p>')+card('Field crews',`<div class="rows">${state.teams.map(t=>`<div class="queue-row"><span><strong>${esc(t.name)}</strong><small>${esc(t.ward)}</small></span>${tag(t.status)}</div>`).join('')}</div>`);
}
function admin(){
 return header('Demo administration','Role previews are not authentication. All storage is local to the browser.')+card('Data portability',`<p>Download a CSV of current fictional asset records or reset this device to the seed scenario.</p><div class="buttons"><button id="csv">Export assets CSV</button><button class="danger" id="reset">Reset fictional demo</button></div>`)+card('Action history',state.audit.length?`<div class="table-wrap"><table><thead><tr><th>Time</th><th>Role</th><th>Action</th></tr></thead><tbody>${state.audit.map(a=>`<tr><td>${esc(new Date(a.time).toLocaleString())}</td><td>${esc(D.ROLES[a.role])}</td><td>${esc(a.action)}</td></tr>`).join('')}</tbody></table></div>`:'<p>No actions recorded this session.</p>');
}
const views={overview,assets,health,issues,capacity,response,admin};
function render(){setNav();el('view').innerHTML=views[page()]();bind()}
function guard(fn){try{fn()}catch(e){displayNotice(e.message,true)}}
function formData(form){return Object.fromEntries(new FormData(form))}
function bind(){
 if(el('apply-filter'))el('apply-filter').onclick=()=>{filters.ward=el('filter-ward').value;filters.search=el('filter-search').value.trim();render()};
 if(el('asset-form'))el('asset-form').onsubmit=e=>{e.preventDefault();guard(()=>{if(!manage())return;let v=formData(e.target);['condition','households','capacity','load'].forEach(k=>v[k]=Number(v[k]));v.id=editId||'A-'+state.seq++;D.validateAsset(v);if(editId)state.assets=state.assets.map(a=>a.id===editId?v:a);else state.assets.push(v);editId=null;save('Saved asset '+v.name);render()})};
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{editId=b.dataset.edit;render();el('asset-form').scrollIntoView({block:'start'})});
 document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(!manage()||!confirm('Delete this fictional asset?'))return;state.assets=state.assets.filter(a=>a.id!==b.dataset.delete);if(editId===b.dataset.delete)editId=null;save('Removed demo asset');render()});
 if(el('cancel-edit'))el('cancel-edit').onclick=()=>{editId=null;render()};
 if(el('suggest-category'))el('suggest-category').onclick=()=>{const f=el('issue-form');const c=D.classify(f.elements.title.value+' '+f.elements.description.value);if(c){f.elements.type.value=c;displayNotice('Suggested '+D.ISSUES[c][0]+'. Review before submitting.')}else displayNotice('No match. Select the category manually.',true)};
 if(el('issue-form'))el('issue-form').onsubmit=e=>{e.preventDefault();guard(()=>{const v=formData(e.target);v.severity=Number(v.severity);v.households=Number(v.households);v.reported=D.today();v.status='reported';v.team=null;v.id='I-'+state.seq++;D.validateIssue(v);state.issues.push(v);save('Reported '+v.title);render()})};
 document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>guard(()=>{const i=state.issues.find(x=>x.id===b.dataset.next),next=D.transitions[i.status][0];if(next==='closed'?!manage():!field())return;Object.assign(i,D.transition(i,next));if(next==='resolved'){const t=state.teams.find(x=>x.id===i.team);if(t)t.status='available'}save('Moved '+i.title+' to '+fmt(next));render()}));
 document.querySelectorAll('[data-assign]').forEach(b=>b.onclick=()=>guard(()=>{if(!manage())return;const i=state.issues.find(x=>x.id===b.dataset.assign),t=D.suggest(i,state.teams).find(t=>t.id===b.dataset.team);if(!t)throw Error('Crew no longer available.');Object.assign(i,D.transition(i,'assigned',t.id));state.teams.find(x=>x.id===t.id).status='assigned';save('Simulated assignment for '+i.title);render()}));
 document.querySelectorAll('.capacity-form').forEach(f=>f.onsubmit=e=>{e.preventDefault();guard(()=>{if(!manage())return;const idx=Number(f.dataset.index),v=formData(f),r={...state.resources[idx],usage:Number(v.usage),capacity:Number(v.capacity)};D.resource(r);state.resources[idx]=r;save('Updated '+D.RESOURCES[r.type][0]);render()})});
 if(el('reset'))el('reset').onclick=()=>{if(role==='admin'&&confirm('Reset all fictional demo records?')){state=D.seed();save('Reset to fictional seed records');render()}};
 if(el('csv'))el('csv').onclick=()=>{const cell=x=>'"'+String(x).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';const csv=[['ID','Name','Category','Hamlet','Condition','Households','Inspected'],...state.assets.map(a=>[a.id,a.name,D.TYPES[a.type][0],a.ward,a.condition,a.households,a.inspected])].map(r=>r.map(cell).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='ruralpulse-assets.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
}
el('role').innerHTML=options(D.ROLES,role);
el('role').onchange=()=>{role=el('role').value;editId=null;filters={ward:'all',search:''};displayNotice('Viewing '+D.ROLES[role]+' demo permissions.');if(page()!==location.hash.slice(1))location.hash='#overview';render()};
addEventListener('hashchange',()=>{editId=null;filters={ward:'all',search:''};render()});
render();
if(warning)displayNotice(warning,true);
