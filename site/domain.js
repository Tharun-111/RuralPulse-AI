(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Rural=factory()})(globalThis,function(){
'use strict';
const WARDS=['Village centre','East hamlet','Tank-side hamlet','Hill hamlet','Farm belt'];
const TYPES={
road:['Village access road','Road and culvert crew'],culvert:['Drainage culvert','Road and culvert crew'],
pump:['Drinking-water borewell','Water and pump crew'],tank:['Overhead water tank','Water and pump crew'],
irrigation:['Irrigation canal','Water and pump crew'],solar:['Solar street light','Electrical crew'],
health:['Primary health centre','PHC support crew'],school:['Government school','General works crew'],
sanitation:['Community sanitation block','Sanitation crew'],drain:['Stormwater drain','Sanitation crew'],
ration:['Fair-price shop','General works crew'],bus:['Rural bus stop','General works crew']
};
const ISSUES={road:['Road erosion / access blocked','road'],culvert:['Culvert blockage','culvert'],pump:['Drinking-water pump failure','pump'],tank:['Empty tank / supply interruption','tank'],irrigation:['Irrigation channel obstruction','irrigation'],solar:['Solar light / electricity fault','solar'],health:['PHC access / facility fault','health'],school:['School facility damage','school'],sanitation:['Toilet or waste problem','sanitation'],drain:['Waterlogging / blocked drain','drain'],ration:['Ration shop facility fault','ration'],bus:['Bus shelter or access issue','bus']};
const RESOURCES={drinking:['Drinking water demand','litres/day'],irrigation:['Irrigation allocation','m³/day'],health:['PHC appointment load','visits/day'],sanitation:['Waste collection demand','kg/day'],power:['Solar battery load','Wh/day'],ration:['Ration distribution','households/day'],transport:['Bus seat demand','seats/day']};
const ROLES={officer:'Panchayat officer',worker:'Field maintenance worker',resident:'Village resident',admin:'Demo administrator'};
const ACTIONS={road:'Arrange site assessment and temporary access; inspect drainage before repairs.',culvert:'Inspect upstream build-up; arrange safe clearing and route notice.',pump:'Check power and pump; arrange safe alternative drinking-water supply.',tank:'Verify levels and supply schedule; inspect tank fittings and coordinate distribution.',irrigation:'Check canal blockage and coordinate water-user group clearing.',solar:'Arrange qualified electrical inspection and isolate faulty equipment safely.',health:'Notify PHC facility lead; arrange accessible temporary service point if required.',school:'Notify school lead; cordon unsafe sections and inspect before reopening.',sanitation:'Schedule sanitation inspection and cleaning; arrange temporary alternative.',drain:'Inspect drainage pathways and arrange safe clearing.',ration:'Coordinate with fair-price shop lead; inspect access and facilities.',bus:'Assess shelter access and arrange temporary safe waiting area.'};
const transitions={reported:['assigned'],assigned:['in_progress'],in_progress:['resolved'],resolved:['closed'],closed:[]};
const num=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const text=(x,max=120)=>typeof x==='string'&&x.trim().length>0&&x.trim().length<=max;
const day=(v)=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const today=()=>new Date().toISOString().slice(0,10);
const offset=(n)=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
function validateAsset(a){
 if(!text(a.name)||!Object.hasOwn(TYPES,a.type)||!WARDS.includes(a.ward)||!num(a.condition,0,100)||!num(a.households,1,10000)||!Number.isInteger(a.households)||!day(a.inspected)||a.inspected>today()||!num(a.capacity,0,100000000)||!num(a.load,0,100000000)||(!a.capacity&&a.load))throw Error('Enter valid village, asset, condition, household count, inspection date and capacity/load.');
 return a;
}
function validateIssue(i){
 if(!text(i.title)||!text(i.description,500)||!Object.hasOwn(ISSUES,i.type)||!WARDS.includes(i.ward)||!num(i.severity,1,5)||!Number.isInteger(i.severity)||!num(i.households,1,10000)||!Number.isInteger(i.households))throw Error('Complete the issue form with a severity from 1–5 and valid household count.');
 return i;
}
function health(a,date=today()){
 validateAsset(a);const age=Math.max(0,Math.floor((Date.parse(date)-Date.parse(a.inspected))/86400000));
 const overdue=age>180;const utilization=a.capacity?Math.round(a.load/a.capacity*100):null;
 let score=Math.max(0,Math.min(100,a.condition-(overdue?Math.min(25,5+Math.floor((age-180)/30)):0)-(utilization!==null&&utilization>90?10:0)));
 return {score,age,utilization,level:score<40?'Critical':score<65?'Needs attention':score<85?'Fair':'Good',overdue,
 alerts:[...(a.condition<40?['Low inspection condition']:[]),...(overdue?['Inspection older than 180 days']:[]),...(utilization!==null&&utilization>90?['High utilization']:[])],recommendation:ACTIONS[a.type]};
}
function priority(i,date=today()){
 validateIssue(i);const essential=['pump','tank','health','culvert','road','drain'].includes(i.type);
 const age=Math.max(0,Math.round((Date.parse(date)-Date.parse(i.reported||date))/86400000));
 const score=Math.min(100, i.severity*12+Math.min(20,Math.round(i.households/10))+(essential?10:0)+Math.min(10,age));
 return {score,level:score>=80?'Urgent':score>=60?'High':score>=35?'Medium':'Routine',essential,age};
}
function classify(s){
 const q=s.toLowerCase(),patterns={pump:/borewell|pump/,tank:/water tank|empty tank|drinking.water/,irrigation:/irrigation|canal/,culvert:/culvert/,road:/road|pothole|erosion|washed out/,solar:/solar|light|electric/,health:/phc|clinic|health centre/,school:/school|classroom/,sanitation:/toilet|waste|garbage/,drain:/waterlog|drain|flood/,ration:/ration|fair.price/,bus:/bus|shelter/};
 return Object.keys(patterns).find(k=>patterns[k].test(q))||null;
}
function transition(issue,next,team){
 if(!transitions[issue.status]?.includes(next))throw Error('This lifecycle transition is not allowed.');
 if(next==='assigned'&&!team)throw Error('Select an available crew.');
 return {...issue,status:next,team:next==='assigned'?team:issue.team};
}
function resource(r){
 if(!Object.hasOwn(RESOURCES,r.type)||!WARDS.includes(r.ward)||!num(r.capacity,1,100000000)||!num(r.usage,0,100000000))throw Error('Enter valid capacity and usage.');
 const pct=Math.round(r.usage/r.capacity*100);return {pct,level:pct>100?'Shortfall':pct>90?'High demand':'Within capacity'};
}
function suggest(issue,teams){
 const category=TYPES[ISSUES[issue.type][1]][1];const idx=WARDS.indexOf(issue.ward);
 return teams.filter(t=>t.status==='available'&&t.category===category).map(t=>({...t,distance:Math.abs(WARDS.indexOf(t.ward)-idx)*2.5+1})).sort((a,b)=>a.distance-b.distance).map(t=>({...t,eta:Math.ceil(t.distance/20*60)+10,plan:ACTIONS[ISSUES[issue.type][1]]}));
}
function seed(){
 const raw=[
 ['Farm-to-market link','road','Farm belt',30,185,-220,100,85],
 ['Seasonal stream crossing','culvert','Hill hamlet',53,120,-192,100,70],
 ['Community borewell 2','pump','East hamlet',36,240,-212,1200,1180],
 ['Overhead tank','tank','Village centre',75,420,-36,5000,4400],
 ['Field channel No. 3','irrigation','Farm belt',66,95,-95,400,360],
 ['Solar lights along footpath','solar','Hill hamlet',49,65,-200,20,18],
 ['PHC building','health','Village centre',83,550,-45,55,51],
 ['School toilets and roof','school','East hamlet',70,115,-80,150,130],
 ['Community toilet block','sanitation','Tank-side hamlet',61,90,-100,45,42],
 ['Rainwater drain','drain','Tank-side hamlet',45,125,-205,100,95],
 ['Fair-price shop shelter','ration','Village centre',88,380,-30,100,70],
 ['Hill hamlet bus shelter','bus','Hill hamlet',63,110,-132,32,26]
 ];
 const assets=raw.map((r,n)=>({id:'A-'+(n+1),name:r[0],type:r[1],ward:r[2],condition:r[3],households:r[4],inspected:offset(r[5]),capacity:r[6],load:r[7]}));
 const issues=[['Borewell stops intermittently','Pump fails during morning distribution','pump','East hamlet',5,240,-3,'reported',null],['Road washout after rain','Farm transport link partly blocked','road','Farm belt',4,185,-5,'assigned','T-1'],['Blocked drain by pond','Waterlogging after seasonal rain','drain','Tank-side hamlet',4,125,-2,'reported',null],['Broken solar lamp','Footpath lighting unavailable','solar','Hill hamlet',2,65,-1,'reported',null],['School washroom inspection','School caretaker reported damaged fixture','school','East hamlet',2,115,-10,'resolved','T-5']];
 const rows=issues.map((r,n)=>({id:'I-'+(n+1),title:r[0],description:r[1],type:r[2],ward:r[3],severity:r[4],households:r[5],reported:offset(r[6]),status:r[7],team:r[8]}));
 const teams=Object.values(TYPES).map(x=>x[1]).filter((v,i,a)=>a.indexOf(v)===i).map((category,n)=>({id:'T-'+(n+1),name:category,category,ward:WARDS[n%WARDS.length],status:n===0?'assigned':'available'}));
 return {assets,issues:rows,teams,resources:[{type:'drinking',ward:'East hamlet',capacity:1200,usage:1450},{type:'irrigation',ward:'Farm belt',capacity:400,usage:360},{type:'health',ward:'Village centre',capacity:55,usage:51},{type:'sanitation',ward:'Tank-side hamlet',capacity:80,usage:65},{type:'power',ward:'Hill hamlet',capacity:500,usage:460},{type:'ration',ward:'Village centre',capacity:100,usage:85},{type:'transport',ward:'Hill hamlet',capacity:32,usage:38}],audit:[],seq:100};
}
return {WARDS,TYPES,ISSUES,RESOURCES,ROLES,ACTIONS,transitions,today,validateAsset,validateIssue,health,priority,classify,transition,resource,suggest,seed};
});
