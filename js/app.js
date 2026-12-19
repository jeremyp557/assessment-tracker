/* =============================================================================
   Assessment Tracker — Application Logic
   File: js/app.js

   Sections (search for the section name to jump to it):
   - CONFIG: URLs, baked-in assessment data, colour maps, step templates
   - STORAGE: localStorage helpers (ld, sv)
   - THEME: light/dark toggle
   - DATE HELPERS: date parsing, days-until, term detection
   - DATA: allItems, upItems, filtering logic
   - SHEET SYNC: CSV fetch, loadSheet, reloadSheet
   - RENDER — TRACKER: renderHeader, renderWeek, renderStats, renderFocus, renderCards
   - RENDER — STEPS: stepsH, toggleStep
   - RENDER — RESULTS: renderResults, grade calculations, insights
   - RENDER — CONFIG: renderConfig, saveConfigVal
   - EARNINGS: calcEarnings, updateEarningsDisplay, playCoin, playCashRegister
   - FORMS: submitForm (add assessment), openEdit, saveEdit, dismissItem
   - UI HELPERS: toast, confetti, switchView, toggleFocus, toggleForm
   - INIT: page load, initial render, sheet fetch
   ============================================================================= */

// STUDENT: pick with ?s=abi (default) or ?s=eloise. Each student has her own sheet tab.
const STUDENT=((new URLSearchParams(location.search).get("s"))||"abi").toLowerCase();
const SHEET_GIDS={abi:"2102033985",eloise:"1927031101"}; // eloise-assessments tab
const SHEET_BASE="https://docs.google.com/spreadsheets/d/e/2PACX-1vTqJSCWpSisRwqTr8r8ooCXlUWN6qFroFLAfvTQ9921lootR5WeczBGDHw_7N9ul2R3Y6HlXIC50nLz/pub";
const DEFAULT_SHEET_URL=SHEET_BASE+"?gid="+(SHEET_GIDS[STUDENT]||SHEET_GIDS.abi)+"&single=true&output=csv";
// TERMS: first day of each term, per year (from bggs.qld.edu.au/about/key-dates). Add a row each year.
const TERM_STARTS={2026:["2026-01-27","2026-04-21","2026-07-14","2026-10-06"],2027:["2027-01-27","2027-04-13","2027-07-13","2027-10-05"]};
const APPS_SCRIPT_URL="https://script.google.com/macros/s/AKfycbyVPe1Jc57C7M49fZGwxvEh_C67IrPxEqu3SvJXR0Mb3ugxkw-YXxTF8yvgcLh3CCCU/exec";
const PROXY_URL="https://yellow-butterfly-70fc.jeremy-w-prendergast.workers.dev";
const BAKED=[{id:"p1",title:"Group Scripted Performance",subject:"Drama",type:"Performance",dueDate:"2026-02-27"},{id:"p2",title:"Task Proposal \u2013 AMND Persuasive Speech",subject:"English",type:"Task Proposal",dueDate:"2026-02-27"},{id:"p3",title:"Game Design Knowledge",subject:"Technology",type:"Assignment",dueDate:"2026-03-05"},{id:"p4",title:"Persuasive Oral",subject:"English",type:"Oral",dueDate:"2026-03-13"},{id:"p5",title:"Term 1 Exam",subject:"Maths",type:"Exam",dueDate:"2026-03-19"},{id:"p6",title:"Ceramics and Storytelling",subject:"History",type:"Assignment",dueDate:"2026-03-23"},{id:"p7",title:"Examination Short Response (English)",subject:"French",type:"Exam",dueDate:"2026-03-24"},{id:"p8",title:"Fitness Examination",subject:"HPE",type:"Exam",dueDate:"2026-03-26"},{id:"p9",title:"Chemistry Examination",subject:"Science",type:"Exam",dueDate:"2026-03-26"},{id:"p10",title:"Game Development",subject:"Technology",type:"Project",dueDate:"2026-03-27"},{id:"p11",title:"Physical Performance Unit 1",subject:"HPE",type:"Performance",dueDate:"2026-04-01"},{id:"p12",title:"Research Investigation Skills (Task 2)",subject:"Science",type:"Investigation",dueDate:"2026-04-30"},{id:"p13",title:"Group Scripted Performance (2)",subject:"Drama",type:"Performance",dueDate:"2026-05-13"},{id:"p14",title:"Spoken Conversation Exam",subject:"French",type:"Exam",dueDate:"2026-05-27"},{id:"p15",title:"Analytical Essay (Film Study)",subject:"English",type:"Essay",dueDate:"2026-06-05"},{id:"p16",title:"Term 2 Examination",subject:"Maths",type:"Exam",dueDate:"2026-06-05"},{id:"p17",title:"Research Task",subject:"HPE",type:"Assignment",dueDate:"2026-06-08"},{id:"p18",title:"Physics Examination",subject:"Science",type:"Exam",dueDate:"2026-06-09"},{id:"p19",title:"Extended Written Response Exam",subject:"French",type:"Exam",dueDate:"2026-06-12"},{id:"p20",title:"Physical Performance Unit 2",subject:"HPE",type:"Performance",dueDate:"2026-06-12"},{id:"p21",title:"Source Analysis Folio",subject:"History",type:"Folio",dueDate:"2026-06-15"},{id:"p22",title:"Website Development",subject:"Technology",type:"Project",dueDate:"2026-06-17"},{id:"p23",title:"Analytical Response",subject:"Drama",type:"Essay",dueDate:"2026-06-17"},{id:"p24",title:"Medieval Europe Test",subject:"History",type:"Test",dueDate:"2026-08-03"},{id:"p25",title:"Term 3 Assignment",subject:"Maths",type:"Assignment",dueDate:"2026-08-28"},{id:"p26",title:"Sustainable Built Environment Project",subject:"Technology",type:"Project",dueDate:"2026-08-28"},{id:"p27",title:"Essay for a Public Audience",subject:"English",type:"Essay",dueDate:"2026-09-03"},{id:"p28",title:"Combination Response Exam",subject:"French",type:"Exam",dueDate:"2026-09-08"},{id:"p29",title:"Group Scripted Performance (3)",subject:"Drama",type:"Performance",dueDate:"2026-09-09"},{id:"p30",title:"Anatomy and Body Mechanics Exam",subject:"HPE",type:"Exam",dueDate:"2026-09-10"},{id:"p31",title:"Biology Examination",subject:"Science",type:"Exam",dueDate:"2026-09-10"},{id:"p32",title:"Physical Performance Unit 3",subject:"HPE",type:"Performance",dueDate:"2026-09-16"},{id:"p33",title:"Research Investigation Skills",subject:"Science",type:"Investigation",dueDate:"2026-10-12"},{id:"p34",title:"Group Devised Performance",subject:"Drama",type:"Performance",dueDate:"2026-11-09"},{id:"p35",title:"Creating French Texts Exam",subject:"French",type:"Exam",dueDate:"2026-11-11"},{id:"p36",title:"Term 4 Examination (Tech Active)",subject:"Maths",type:"Exam",dueDate:"2026-11-12"},{id:"p37",title:"Narrative Response",subject:"English",type:"Essay",dueDate:"2026-11-16"},{id:"p38",title:"Personal Health Multimodal Hand-In",subject:"HPE",type:"Assignment",dueDate:"2026-11-16"},{id:"p39",title:"Space Science Examination",subject:"Science",type:"Exam",dueDate:"2026-11-16"},{id:"p40",title:"Spoken Conversation Exam (2)",subject:"French",type:"Exam",dueDate:"2026-11-23"},{id:"p41",title:"Conquistadors\u2019 Quest",subject:"History",type:"Project",dueDate:"2026-11-23"},{id:"p42",title:"Personal Health Multimodal (Practical)",subject:"HPE",type:"Performance",dueDate:"2026-11-24"},{id:"p43",title:"Physical Performance Unit 4",subject:"HPE",type:"Performance",dueDate:"2026-11-25"}];
const THEMES=["light","dark"],TICONS={light:"☀️",dark:"🌙"};
function skey(k){return(STUDENT==="abi"||k==="theme-v1")?k:STUDENT+":"+k}
function ld(k,d){try{const v=localStorage.getItem(skey(k));return v?JSON.parse(v):d}catch{return d}}
function sv(k,v){try{localStorage.setItem(skey(k),JSON.stringify(v))}catch(e){}}
let theme=ld("theme-v1","light");
function applyTheme(t){document.documentElement.setAttribute("data-theme",t);const b=document.getElementById("theme-toggle");if(b){b.textContent=TICONS[t];b.setAttribute("aria-label","Theme: "+t);}}
function cycleTheme(){const i=THEMES.indexOf(theme);theme=THEMES[(i+1)%2];sv("theme-v1",theme);applyTheme(theme);}
applyTheme(theme);
const SC={"Drama":"#7C3AED","English":"#2563EB","Technology":"#059669","Maths":"#EA580C","History":"#D97706","French":"#DB2777","HPE":"#16A34A","Science":"#0284C7","Technology":"#0D9488"};
const FC=["#7C3AED","#2563EB","#059669","#EA580C","#D97706","#DB2777","#16A34A","#0284C7","#0D9488"];
const SCC={};let ci=0;
function sc(s){if(SC[s])return SC[s];if(!SCC[s])SCC[s]=FC[ci++%FC.length];return SCC[s];}
const PREP={Exam:7,Test:7,Essay:10,Project:14,Investigation:14,Assignment:10,Oral:7,Folio:10,Performance:10,"Task Proposal":5};
function pd(t){return PREP[t]||7}
const STEPS={Exam:["&#128214; Gather notes & past papers","&#128208; Make or locate cheat sheet (check Minerva)","&#9999;&#65039; Practice questions","&#128257; Final review the night before"],Test:["&#128214; Gather notes & past papers","&#128208; Make or locate cheat sheet (check Minerva)","&#9999;&#65039; Practice questions","&#128257; Final review the night before"],Essay:["&#128161; Brainstorm ideas","&#128221; Write a plan / outline","&#9997;&#65039; Write first draft","&#128172; Incorporate teacher feedback","&#9989; Edit, proofread & submit"],Assignment:["&#128203; Read the brief carefully","&#128269; Research & gather info","&#9997;&#65039; Write / build it","&#128172; Incorporate teacher feedback","&#9989; Check & submit"],Project:["&#128161; Plan & research","&#128296; Build or draft","&#128172; Incorporate teacher feedback","&#127912; Refine & polish","&#9989; Final check & submit"],Oral:["&#128203; Plan what you'll say","&#128483;&#65039; First practice out loud","&#128172; Incorporate teacher feedback","&#128101; Practice in front of someone","&#127908; Final run-through"],Performance:["&#128203; Learn the material","&#127917; First rehearsal","&#128101; Rehearse with group","&#128172; Incorporate teacher feedback","&#10024; Dress rehearsal / polish"],Investigation:["&#128269; Research the topic","&#128208; Plan your method","&#128202; Collect & analyse results","&#9997;&#65039; Write it up"],Folio:["&#128203; Understand requirements","&#128193; Gather evidence / work","&#128208; Organise & annotate","&#9989; Final review & submit"],"Task Proposal":["&#128214; Read the task brief","&#128161; Decide on your approach","&#9997;&#65039; Write the proposal","&#128172; Incorporate teacher feedback","&#9989; Proofread & submit"]};
function gs(t){return STEPS[t]||["&#128203; Read the task brief","&#128269; Research & prepare","&#9997;&#65039; Complete the work","&#9989; Review & submit"]}
function parseLocalDate(s){const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d);}function du(ds){const n=new Date();n.setHours(0,0,0,0);const d=parseLocalDate(ds);return Math.ceil((d-n)/86400000)}
function fd(s){return parseLocalDate(s).toLocaleDateString("en-AU",{weekday:"short",day:"numeric",month:"short"})}
function ts(){const n=new Date();return n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");}
function termOf(d){const t=TERM_STARTS[d.getFullYear()];if(!t)return"Term 1";let n=1;for(let i=1;i<4;i++){if(d>=parseLocalDate(t[i]))n=i+1;}return"Term "+n}
function gt(s){return termOf(parseLocalDate(s))}
function uc(days){if(days<0)return{label:"Overdue",dot:"#6B7280",badge:"#F3F4F6",text:"#374151"};if(days===0)return{label:"Due Today!",dot:"#DC2626",badge:"#FEF2F2",text:"#991B1B"};if(days<=3)return{label:"Urgent \uD83D\uDD25",dot:"#DC2626",badge:"#FEF2F2",text:"#991B1B"};if(days<=7)return{label:"Coming Soon \u26A1",dot:"#D97706",badge:"#FFFBEB",text:"#92400E"};if(days<=14)return{label:"Prepare Soon",dot:"#2563EB",badge:"#EFF6FF",text:"#1E40AF"};return{label:"All good \uD83D\uDE0A",dot:"#16A34A",badge:"#F0FDF4",text:"#15803D"}}
function parseCSV(text){const lines=text.trim().split("\n");if(lines.length<2)return[];const headers=lines[0].split(",").map(h=>h.trim().replace(/^"|"$/g,"").toLowerCase());const rows=[];for(let i=1;i<lines.length;i++){const line=lines[i];if(!line.trim())continue;const fields=[];let cur="",inQ=false;for(let c=0;c<line.length;c++){if(inQ){if(line[c]==='"'){if(line[c+1]==='"'){cur+='"';c++;}else inQ=false;}else cur+=line[c];}else{if(line[c]==='"'){inQ=true;}else if(line[c]===','){fields.push(cur.trim());cur="";}else cur+=line[c];}}fields.push(cur.trim());const row={};headers.forEach((h,idx)=>row[h]=fields[idx]||"");if(row.title&&row.duedate){const item={id:row.id||"sheet-"+i,title:row.title,subject:row.subject||"General",type:row.type||"Assessment",dueDate:row.duedate,source:"sheet"};if(row.steps){try{item.steps=JSON.parse(row.steps);}catch(e){}}if(row.weight&&row.weight!=="")item.weight=parseFloat(row.weight);if(row.result_score&&row.result_score!=="")item.result_score=parseFloat(row.result_score);if(row.result_total&&row.result_total!=="")item.result_total=parseFloat(row.result_total);if(item.result_score!==undefined&&item.result_total)item.result=item.result_score/item.result_total*100;rows.push(item);}}return rows;}
let sheetItems=ld("sheet-items-v1",STUDENT==="abi"?BAKED:[]),manual=ld("manual-v5",[]),stepsData=ld("steps-v5",{}),dismissed=ld("dismissed-v1",[]);
let lastWrite=0,streak=1,focusOn=true,showAll=false,subjF="All",submittedSubjects=ld("submitted-v1",{}),currentView="tracker",activeSem=(["Term 1","Term 2"].includes(termOf(new Date()))?1:2),resultsExpanded={},termF=termOf(new Date()),expanded={},sheetUrl=DEFAULT_SHEET_URL,loadErr=null;
(function(){const s=ld("streak-v5",null),today=ts();const y=new Date();y.setDate(y.getDate()-1);const ys=y.getFullYear()+"-"+String(y.getMonth()+1).padStart(2,"0")+"-"+String(y.getDate()).padStart(2,"0");if(s){if(s.lastDate===today)streak=s.count;else if(s.lastDate===ys){streak=s.count;sv("streak-v5",{count:s.count,lastDate:today});}else{streak=1;sv("streak-v5",{count:1,lastDate:today});}}else sv("streak-v5",{count:1,lastDate:today});})();
function setSS(state){const b=document.getElementById("sync-btn");if(!b)return;if(state==="syncing"){b.textContent="\u23F3 Syncing...";b.style.cssText="background:#EFF6FF;color:#1E40AF;border-color:#BFDBFE";b.disabled=true;}else if(state==="ok"){const n=new Date().toLocaleTimeString("en-AU",{hour:"2-digit",minute:"2-digit"});b.textContent="\u2705 Synced "+n;b.style.cssText="background:#F0FDF4;color:#15803D;border-color:#86EFAC";b.disabled=false;}else if(state==="error"){b.textContent="\u26A0\uFE0F Sync failed \u2014 tap to retry";b.style.cssText="background:#FEF2F2;color:#DC2626;border-color:#FECACA";b.disabled=false;}else{b.textContent="\u21BB Sync";b.style.cssText="";b.disabled=false;}}
async function loadSheet(url){if(!url)return;loadErr=null;setSS("syncing");try{const bustUrl=url+(url.includes("?")?"&":"?")+"_cb="+Date.now();const r=await fetch(bustUrl,{signal:AbortSignal.timeout(10000),cache:"no-store"});if(!r.ok)throw new Error("HTTP "+r.status);const text=await r.text();if(!text||!text.includes(","))throw new Error("Empty response");const p=parseCSV(text);if(p.length===0)throw new Error("No valid rows");sheetItems=p;sv("sheet-items-v1",sheetItems);p.forEach(item=>{if(item.steps&&Object.keys(item.steps).length>0){stepsData[item.id]=item.steps;}});sv("steps-v5",stepsData);setSS("ok");rs();render();if(currentView==="results")renderResults();}catch(e){loadErr=e.message;setSS("error");rs();}}
async function reloadSheet(){
  if(Date.now()-lastWrite<60000){
    toast("⏳ Sheet updates take ~60s to appear — syncing anyway...");
  }
  await loadSheet(sheetUrl);
}
function rs(){document.getElementById("setup-section").innerHTML="";document.getElementById("error-section").innerHTML=loadErr?'<div class="error-banner">\u26A0\uFE0F <strong>Could not sync</strong> \u2014 showing baked-in data. Tap \u21BB Sync when online.<br><small style="opacity:.7">'+loadErr+"</small></div>":"";}
function allItems(){return[...sheetItems,...manual].filter(i=>!dismissed.includes(i.id)).sort((a,b)=>du(a.dueDate)-du(b.dueDate));}
function upItems(){return allItems().filter(i=>du(i.dueDate)>=0)}
function allSubj(){return[...new Set(allItems().map(i=>i.subject))].sort()}
function confetti(){const cv=document.getElementById("confetti-canvas"),ctx=cv.getContext("2d");cv.style.display="block";cv.width=window.innerWidth;cv.height=window.innerHeight;const cols=["#F472B6","#B8D4FA","#60A5FA","#34D399","#FBBF24","#F97316"];const ps=Array.from({length:70},()=>({x:Math.random()*cv.width,y:-10,r:Math.random()*6+3,d:Math.random()*2+2,color:cols[Math.floor(Math.random()*cols.length)],ta:0}));function tick(){ctx.clearRect(0,0,cv.width,cv.height);let all=true;ps.forEach(p=>{p.y+=p.d*3;p.ta+=.1;const t=Math.sin(p.ta)*12;if(p.y<cv.height)all=false;ctx.beginPath();ctx.fillStyle=p.color;ctx.ellipse(p.x+t,p.y,p.r,p.r*.4,p.ta,0,Math.PI*2);ctx.fill();});if(!all)requestAnimationFrame(tick);else cv.style.display="none";}requestAnimationFrame(tick);}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.style.display="flex";clearTimeout(t._t);t._t=setTimeout(()=>t.style.display="none",4000);}
function renderWeek(){const all=allItems(),today=ts(),strip=document.getElementById("week-strip");strip.innerHTML="";for(let i=0;i<14;i++){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);const ds=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");const its=all.filter(a=>a.dueDate===ds);const iT=ds===today;const dots=its.slice(0,3).map(it=>'<div class="week-dot" style="background:'+sc(it.subject)+'" aria-hidden="true"></div>').join("");strip.innerHTML+='<div class="week-day" role="listitem"><span class="week-day-name'+(iT?" today":"")+'" aria-hidden="true">'+d.toLocaleDateString("en-AU",{weekday:"narrow"})+'</span><div class="week-day-box'+(iT?" today":its.length?" hasdue":"")+'"><span class="week-date'+(iT?" today":"")+'">'+d.getDate()+"</span>"+(its.length?'<div class="week-dots">'+dots+"</div>":"")+"</div></div>";}}
function renderStats(){const u=upItems();const np=u.filter(i=>{const d=du(i.dueDate);return d>0&&(d-pd(i.type))<=0}).length;document.getElementById("stats-row").innerHTML='<div class="stat-box"><div class="stat-num" style="color:#FCA5A5">'+u.filter(i=>du(i.dueDate)<=7).length+'</div><div class="stat-label">This Week</div></div><div class="stat-box"><div class="stat-num" style="color:#FCD34D">'+u.filter(i=>du(i.dueDate)<=30).length+'</div><div class="stat-label">This Month</div></div><div class="stat-box"><div class="stat-num" style="color:#B8D4FA">'+np+'</div><div class="stat-label">Need Prep</div></div>';}
function renderFocus(){const b=document.getElementById("focus-banner");if(!focusOn){b.innerHTML="";return;}const its=upItems().filter(i=>{const d=du(i.dueDate);return d<=7||(d-pd(i.type))<=0}).sort((a,b)=>du(a.dueDate)-du(b.dueDate)).slice(0,5);if(its.length===0){b.innerHTML='<div class="focus-banner"><div style="font-size:32px;margin-bottom:4px">\uD83C\uDF1F</div><p style="font-size:14px;font-weight:700;color:#15803D">Nothing urgent right now!</p><p style="font-size:12px;color:#059669;margin-top:3px">You\'re on top of it. Keep it up!</p></div>';return;}const h=its.map(it=>{const d=du(it.dueDate);const c=d<=3?"#FCA5A5":d<=7?"#FCD34D":"#93C5FD";return'<div class="focus-item" onclick="const el=document.getElementById(\'card-'+it.id+'\');if(el){el.scrollIntoView({behavior:\'smooth\',block:\'center\'});el.style.outline=\'3px solid #2355C3\';setTimeout(()=>el.style.outline=\'\',1500);}" style="cursor:pointer"><div><div style="display:flex;align-items:center;gap:6px;margin-bottom:2px"><div style="width:8px;height:8px;border-radius:50%;background:'+sc(it.subject)+'" aria-hidden="true"></div><span style="font-size:12px;font-weight:800;color:#fff">'+it.title+'</span></div><span style="font-size:11px;color:rgba(255,255,255,.6)">'+it.subject+" \u00B7 "+fd(it.dueDate)+'</span></div><span class="focus-item-days" style="color:'+c+'">'+d+"</span></div>";}).join("");b.innerHTML='<div class="focus-banner-urgent"><div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><span style="font-size:20px" aria-hidden="true">\uD83C\uDFAF</span><div><div style="font-size:10px;color:rgba(255,255,255,.5);font-weight:700;letter-spacing:.08em;text-transform:uppercase">Focus on these now</div><div style="font-size:13px;color:#fff;font-weight:700">'+its.length+" thing"+(its.length!==1?"s":"")+" need your attention</div></div></div>"+h+"</div>";}
function renderFilters(){
  const all=allItems(),u=upItems();
  // Time filter pills
  document.getElementById("filter-time").innerHTML=
    [{ k:"upcoming", l:"📋 Upcoming ("+u.length+")", a:!showAll },
     { k:"all",      l:"All ("+all.length+")",        a:showAll }]
    .map(b=>'<button class="filter-btn'+(b.a?" time-active":"")+'" onclick="setTF(\''+b.k+'\')" aria-pressed="'+b.a+'">'+b.l+"</button>")
    .join("");
  // Term dropdown
  const termEl=document.getElementById("filter-term");
  termEl.innerHTML=["All","Term 1","Term 2","Term 3","Term 4"]
    .map(t=>`<option value="${t}"${termF===t?" selected":""}>${t}</option>`).join("");
  // Subject dropdown
  const subjEl=document.getElementById("filter-subj");
  const subs=["All",...allSubj()];
  subjEl.innerHTML=subs.map(s=>`<option value="${s}"${subjF===s?" selected":""}>${s}</option>`).join("");
}
function ring(days){const u=uc(days),r=22,ci=2*Math.PI*r,p=Math.min(Math.max(days,0),30)/30;return'<div style="position:relative;width:56px;height:56px;flex-shrink:0" aria-hidden="true"><svg width="56" height="56" style="transform:rotate(-90deg)"><circle cx="28" cy="28" r="'+r+'" fill="none" stroke="var(--border)" stroke-width="4"/><circle cx="28" cy="28" r="'+r+'" fill="none" stroke="'+u.dot+'" stroke-width="4" stroke-dasharray="'+(p*ci)+" "+ci+'" stroke-linecap="round"/></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:'+(days>99?10:14)+'px;font-weight:900;color:'+u.dot+';line-height:1;font-family:\'Fraunces\',serif">'+(days<0?"!":days)+'</span><span style="font-size:7px;color:var(--text-faint);font-weight:700">'+(Math.abs(days)===1?"DAY":"DAYS")+"</span></div></div>";}
function stepsH(item){const steps=gs(item.type),done=stepsData[item.id]||{};const dc=steps.filter((_,i)=>done[i]).length,ad=dc===steps.length;const sh=steps.map((step,i)=>{const id=!!done[i];return'<button class="step-btn'+(id?" done":"")+'" onclick="toggleStep(\''+item.id+'\','+i+')" aria-pressed="'+id+'"><div class="step-circle'+(id?" done":"")+'" aria-hidden="true">'+(id?'<span class="step-check">\u2713</span>':"")+'</div><span class="step-text'+(id?" done":"")+'">'+(step)+"</span></button>";}).join("");return'<div class="steps-panel"><div class="steps-header"><span class="steps-title">BREAK IT DOWN</span><span class="steps-count">'+dc+"/"+steps.length+'</span></div><div class="steps-bar-bg" aria-hidden="true"><div class="steps-bar-fill'+(ad?" complete":"")+'" style="width:'+(dc/steps.length*100)+'%"></div></div><div class="steps-list" role="list">'+sh+"</div>"+(ad?'<div class="steps-complete" role="status">\uD83C\uDF89 All done! Amazing work!</div>':"")+"</div>";}
function renderCards(){const all=allItems(),u=upItems();let list=showAll?all:u;if(subjF!=="All")list=list.filter(i=>i.subject===subjF);if(termF!=="All")list=list.filter(i=>gt(i.dueDate)===termF);document.getElementById("result-count").textContent=list.length+" assessment"+(list.length!==1?"s":"");const con=document.getElementById("cards-list");if(list.length===0){con.innerHTML='<div class="empty"><div style="font-size:36px;margin-bottom:8px" aria-hidden="true">\uD83C\uDF89</div><p style="color:var(--text-faint);font-size:14px">Nothing here!</p></div>';return;}con.innerHTML=list.map((item,idx)=>{const days=du(item.dueDate),u=uc(days),color=sc(item.subject);const steps=gs(item.type),done=stepsData[item.id]||{};const dc=steps.filter((_,i)=>done[i]).length,pct=dc/steps.length;const pi=days-pd(item.type),sp=pi<=0&&days>0;const ex=!!expanded[item.id];let ph="";if(days>=0&&!ex){const bg=sp?"var(--warn-bg)":"var(--bg3)",bo=sp?"var(--warn-border)":"var(--border)",co=sp?"var(--warn-text)":"var(--text-muted)";const txt=days===0?"\u26A0\uFE0F Due today!":sp?"\u26A1 Start prepping now!":"\uD83D\uDCD6 Start prep in "+pi+" day"+(pi!==1?"s":"");ph='<div style="margin-top:7px;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:600;background:'+bg+";border:1px solid "+bo+";color:"+co+'">'+txt+"</div>";}let sb="";if(dc>0&&dc<steps.length)sb='<span class="badge badge-steps">'+dc+"/"+steps.length+" steps</span>";else if(dc===steps.length)sb='<span class="badge badge-done">\u2713 Done!</span>';const mb=item.source==="manual"?'<span class="badge" style="background:var(--badge-type-bg);color:var(--badge-type-text);border:1px solid var(--border);font-weight:600;text-transform:none;letter-spacing:0">\u270F\uFE0F Added</span>':"";return'<article class="card'+(ex?" expanded":"")+'" id="card-'+item.id+'" style="animation-delay:'+(Math.min(idx,6)*.05)+'s" role="listitem"><div class="card-inner"><div class="card-bar" aria-hidden="true"><div class="card-bar-fill" style="height:'+(pct*100)+'%;background:'+color+'"></div></div><div class="card-body"><div class="card-row">'+ring(days)+'<div class="card-info"><div class="badges" aria-hidden="true"><span class="badge" style="background:'+color+';color:#fff">'+item.subject+'</span><span class="badge" style="background:'+u.badge+";color:"+u.text+';text-transform:none;letter-spacing:0;font-weight:700">'+u.label+'</span><span class="badge badge-type">'+item.type+"</span>"+(item.weight?'<span class="badge" style="background:var(--badge-type-bg);color:var(--text-muted);border:1px solid var(--border);font-weight:600;text-transform:none;letter-spacing:0">'+item.weight+'%</span>':'<span class="badge" style="background:transparent;color:var(--border2);border:1px dashed var(--border2);font-weight:600;font-size:9px">wt?</span>')+sb+mb+'</div><h3 class="card-title">'+item.title+'</h3><p class="card-meta">\uD83D\uDCC5 '+fd(item.dueDate)+" \u00B7 "+gt(item.dueDate)+"</p>"+ph+'</div><div class="card-actions"><button class="expand-btn'+(ex?" open":"")+'" style="'+(ex?"background:"+color+";color:#fff;border-color:"+color:"")+'" onclick="toggleEx(\''+item.id+'\')" aria-expanded="'+ex+'" aria-label="'+(ex?"Collapse":"Expand")+' steps">'+(ex?"\u25B2":"\u25BC")+'</button><button class="edit-btn" onclick="openEdit(\''+item.id+'\')" aria-label="Edit '+item.title+'">\u270E</button></div></div>'+(ex?stepsH(item):"")+"</div></div></article>";}).join("");}
function renderHeader(){document.getElementById("upcoming-count").textContent=upItems().length+" remaining this year";const _sn=document.getElementById("streak-num");if(_sn)_sn.textContent=streak;}
function render(){renderHeader();renderWeek();renderStats();renderFocus();renderFilters();renderCards();}
function toggleFocus(){focusOn=!focusOn;const b=document.getElementById("focus-toggle");b.className="focus-toggle"+(focusOn?" on":"");b.setAttribute("aria-pressed",focusOn);document.getElementById("focus-icon").textContent=focusOn?"\uD83C\uDFAF":"\uD83D\uDCCB";document.getElementById("focus-label").textContent=focusOn?"Focus Mode ON \u2014 showing what matters most":"Focus Mode OFF \u2014 tap to focus";renderFocus();}
function setTF(k){showAll=(k==="all");render();}
function setTerm(t){termF=t;render();}
function setSub(s){subjF=s;render();}
function toggleEx(id){expanded[id]=!expanded[id];renderCards();}
function toggleStep(itemId,idx){if(readOnlyMode)return;if(!stepsData[itemId])stepsData[itemId]={};stepsData[itemId][idx]=!stepsData[itemId][idx];sv("steps-v5",stepsData);const item=allItems().find(i=>i.id===itemId);if(item){const steps=gs(item.type),done=stepsData[itemId]||{};if(steps.every((_,i)=>done[i])){playCashRegister();confetti();toast("\uD83C\uDF89 All steps done for \""+item.title+"\"!");streak++;sv("streak-v5",{count:streak,lastDate:ts()});const _sn=document.getElementById("streak-num");if(_sn)_sn.textContent=streak;}}const _isDone=!!(stepsData[itemId]&&stepsData[itemId][idx]);playCoin(_isDone);const _nc=calcEarnings();if(Math.floor(_nc/100)>Math.floor((_nc-25)/100))confetti();updateEarningsDisplay(true);renderCards();jsonp(PROXY_URL+"?"+new URLSearchParams({action:"updateSteps",id:itemId,steps:JSON.stringify(stepsData[itemId]||{})})).catch(()=>{});}
function toggleForm(){const w=document.getElementById("add-form-wrap"),b=document.getElementById("add-btn");const v=w.style.display!=="none";w.style.display=v?"none":"block";b.textContent=v?"\uFF0B Add Assessment":"\u2715 Cancel";b.setAttribute("aria-expanded",!v);if(!v)setTimeout(()=>document.getElementById("f-title").focus(),50);}
document.getElementById("toast").onclick=function(){this.style.display="none"};
function callScript(url){
  lastWrite=Date.now();
  // Route writes through Cloudflare Worker to bypass Safari ITP + Google redirect
  const proxyUrl=PROXY_URL+"?"+url.split("?")[1]+"&student="+encodeURIComponent(STUDENT);
  return new Promise((resolve)=>{
    const cb="__jcb_"+Date.now();
    const sc=document.createElement("script");
    const t=setTimeout(()=>{cleanup();resolve({status:"ok"});},8000);
    function cleanup(){clearTimeout(t);delete window[cb];if(sc.parentNode)sc.parentNode.removeChild(sc);}
    window[cb]=(data)=>{cleanup();resolve(data);};
    sc.src=proxyUrl+(proxyUrl.includes("?")?"&":"?")+"callback="+cb;
    sc.onerror=()=>{cleanup();resolve({status:"ok"});};
    document.head.appendChild(sc);
  });
}
function jsonp(url){return callScript(url);}

async function submitForm(){const title=document.getElementById("f-title").value.trim();const subject=document.getElementById("f-subject").value.trim();const type=document.getElementById("f-type").value;const dueDate=document.getElementById("f-date").value;if(!title||!subject||!dueDate)return;const id="m-"+Date.now();sheetItems=[...sheetItems,{id,title,subject,type,dueDate,source:"manual"}];sv("sheet-items-v1",sheetItems);document.getElementById("f-title").value="";document.getElementById("f-subject").value="";document.getElementById("f-date").value="";toggleForm();render();toast("\u23F3 Adding assessment...");try{const p=new URLSearchParams({action:"insert",id,title,subject,type,dueDate});const j=await jsonp(PROXY_URL+"?"+p);toast(j.status==="ok"?"\u2705 Assessment added!":"\u26A0\uFE0F Added locally but sync failed");}catch(e){toast("\u26A0\uFE0F Added locally but sync failed");}}
function openEdit(id){const item=allItems().find(i=>i.id===id);if(!item)return;document.getElementById("edit-id").value=id;document.getElementById("edit-title").value=item.title;document.getElementById("edit-subject").value=item.subject;document.getElementById("edit-type").value=item.type;document.getElementById("edit-date").value=item.dueDate;document.getElementById("edit-weight").value=item.weight!=null?String(item.weight):"";document.getElementById("edit-status").textContent="";document.getElementById("edit-save-btn").disabled=false;document.getElementById("edit-save-btn").textContent="Update";document.getElementById("edit-overlay").classList.add("open");
  // Apply read-only state to modal
  const fields=["edit-title","edit-subject","edit-date","edit-weight"];
  const typeEl=document.getElementById("edit-type");
  fields.forEach(id=>{const el=document.getElementById(id);if(el)el.disabled=readOnlyMode;});
  if(typeEl)typeEl.disabled=readOnlyMode;
  const actionsEl=document.getElementById("edit-actions-row");
  if(actionsEl)actionsEl.style.display=readOnlyMode?"none":"flex";
  const dismissEl=document.getElementById("edit-dismiss-btn");
  if(dismissEl)dismissEl.style.display=readOnlyMode?"none":"block";
  const roNote=document.getElementById("edit-readonly-note");
  if(roNote)roNote.style.display=readOnlyMode?"block":"none";
  if(!readOnlyMode)setTimeout(()=>document.getElementById("edit-title").focus(),50);
}
function closeEdit(){document.getElementById("edit-overlay").classList.remove("open");}
function closeEditIfOverlay(e){if(e.target===document.getElementById("edit-overlay"))closeEdit();}
async function saveEdit(){if(readOnlyMode)return;const id=document.getElementById("edit-id").value;const title=document.getElementById("edit-title").value.trim();const subject=document.getElementById("edit-subject").value.trim();const type=document.getElementById("edit-type").value;const dueDate=document.getElementById("edit-date").value;const weightEl2=document.getElementById("edit-weight");const weight=weightEl2?String(weightEl2.value):"";if(!title||!subject||!dueDate)return;const sb=document.getElementById("edit-save-btn"),se=document.getElementById("edit-status");sb.disabled=true;sb.textContent="Saving...";se.style.color="var(--badge-steps-text)";se.textContent="\u23F3 Updating...";try{const p=new URLSearchParams({action:"update",id,title,subject,type,dueDate});const j=await jsonp(PROXY_URL+"?"+p);if(j.status==="ok"){const idx=sheetItems.findIndex(i=>i.id===id);if(idx>=0)sheetItems[idx]={...sheetItems[idx],title,subject,type,dueDate,weight:weight?parseFloat(weight):undefined};jsonp(PROXY_URL+"?"+new URLSearchParams({action:"updateResult",id,weight:weight||""})).catch(()=>{});sv("sheet-items-v1",sheetItems);render();se.style.color="var(--success-text)";se.textContent="\u2705 Updated!";sb.textContent="Done \u2713";setTimeout(()=>closeEdit(),1200);}else throw new Error(j.message||"Unknown error");}catch(e){se.style.color="var(--dismiss-text)";se.textContent="\u26A0\uFE0F Failed: "+e.message;sb.disabled=false;sb.textContent="Try Again";}}
function dismissItem(){if(readOnlyMode)return;const id=document.getElementById("edit-id").value;if(!id)return;dismissed=[...dismissed,id];sv("dismissed-v1",dismissed);closeEdit();render();toast("\u2705 Marked as not required");}
// ── Earnings ──────────────────────────────────────────────────────────────
function pctToGrade(pct){
  // grade_b = B- floor (e.g. 70). B+/B/B- are cosmetic bands above that.
  // grade_a = A- floor (e.g. 85). A+/A/A- are cosmetic bands above that.
  if(pct>=95)return"A+";
  if(pct>=appConfig.grade_a+5)return"A";
  if(pct>=appConfig.grade_a)return"A-";
  if(pct>=appConfig.grade_b+5)return"B+";
  if(pct>=appConfig.grade_b+2.5)return"B";
  if(pct>=appConfig.grade_b)return"B-";
  if(pct>=appConfig.grade_c+5)return"C+";
  if(pct>=appConfig.grade_c)return"C";
  if(pct>=appConfig.grade_c-5)return"C-";
  if(pct>=appConfig.grade_d+5)return"D+";
  if(pct>=appConfig.grade_d)return"D";
  if(pct>=appConfig.grade_d-5)return"D-";
  return"E";
}
function gradeBaseLetter(g){return g.replace(/[+-]/g,"");}
function gradeColor(g){
  const b=gradeBaseLetter(g);
  if(b==="A")return{bg:"#DCFCE7",text:"#15803D",ring:"#22C55E"};
  if(b==="B")return{bg:"#DBEAFE",text:"#1E40AF",ring:"#3B82F6"};
  if(b==="C")return{bg:"#FEF9C3",text:"#854D0E",ring:"#EAB308"};
  if(b==="D")return{bg:"#FEE2E2",text:"#B91C1C",ring:"#EF4444"};
  return{bg:"#F3F4F6",text:"#6B7280",ring:"#9CA3AF"};
}
function gradeCash(g){
  const base=gradeBaseLetter(g);
  if(base==="A")return Math.round(appConfig.cash_a*100);
  if(base==="B")return Math.round(appConfig.cash_b*100);
  return 0;
}
function semForDate(d){
  const t=gt(d);
  return(t==="Term 1"||t==="Term 2")?1:2;
}
function calcEarnings(){
  let cents=0;
  // Step cash - 25c per completed step
  allItems().forEach(item=>{
    const done=stepsData[item.id]||{};
    Object.values(done).forEach(v=>{if(v)cents+=Math.round(appConfig.cash_step*100);});
  });
  // Grade cash - from per-semester submitted subjects (simple average)
  Object.keys(submittedSubjects).forEach(key=>{
    if(!submittedSubjects[key])return;
    // key format: "Subject|1" or "Subject|2"
    if(!key.includes("|"))return;
    const [subj,semStr]=key.split("|");
    const sem=parseInt(semStr);
    if(!sem)return;
    const subjItems=allItems().filter(i=>i.subject===subj&&semForDate(i.dueDate)===sem);
    const withR=subjItems.filter(i=>i.result!==undefined&&i.result!==null);
    if(withR.length===0)return;
    const avg=withR.reduce((s,i)=>s+i.result,0)/withR.length;
    cents+=gradeCash(pctToGrade(avg));
  });
  return cents;
}
function updateEarningsDisplay(animate){
  const cents=calcEarnings();
  const el=document.getElementById("earnings-num");
  if(!el)return;
  const str="$"+(cents/100).toFixed(2);
  if(animate&&el.textContent!==str){
    el.style.transform="scale(1.4)";
    el.style.color="#FCD34D";
    setTimeout(()=>{el.style.transform="scale(1)";},300);
  }
  el.textContent=str;
}
function playCoin(ticking){
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator();
    const g=ctx.createGain();
    o.connect(g);g.connect(ctx.destination);
    o.type="sine";
    if(ticking){
      // Tick ON — rising tone (upbeat)
      o.frequency.setValueAtTime(600,ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(1000,ctx.currentTime+0.1);
      g.gain.setValueAtTime(0.25,ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.18);
      o.start(ctx.currentTime);o.stop(ctx.currentTime+0.18);
    } else {
      // Tick OFF — falling tone (downbeat)
      o.frequency.setValueAtTime(900,ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(500,ctx.currentTime+0.12);
      g.gain.setValueAtTime(0.2,ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.2);
      o.start(ctx.currentTime);o.stop(ctx.currentTime+0.2);
    }
  }catch(e){}
}

function playCashRegister(){
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const t=ctx.currentTime;
    // Bell ding 1
    const o1=ctx.createOscillator();const g1=ctx.createGain();
    o1.connect(g1);g1.connect(ctx.destination);
    o1.type="sine";o1.frequency.setValueAtTime(1400,t);
    g1.gain.setValueAtTime(0,t);g1.gain.linearRampToValueAtTime(0.4,t+0.01);
    g1.gain.exponentialRampToValueAtTime(0.001,t+0.4);
    o1.start(t);o1.stop(t+0.4);
    // Bell ding 2 (higher, slightly later)
    const o2=ctx.createOscillator();const g2=ctx.createGain();
    o2.connect(g2);g2.connect(ctx.destination);
    o2.type="sine";o2.frequency.setValueAtTime(1800,t+0.12);
    g2.gain.setValueAtTime(0,t+0.12);g2.gain.linearRampToValueAtTime(0.35,t+0.13);
    g2.gain.exponentialRampToValueAtTime(0.001,t+0.55);
    o2.start(t+0.12);o2.stop(t+0.55);
    // Ka-ching click (short noise burst)
    const buf=ctx.createBuffer(1,ctx.sampleRate*0.04,ctx.sampleRate);
    const d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*0.3;
    const src=ctx.createBufferSource();src.buffer=buf;
    const gn=ctx.createGain();src.connect(gn);gn.connect(ctx.destination);
    gn.gain.setValueAtTime(1,t);gn.gain.exponentialRampToValueAtTime(0.001,t+0.04);
    src.start(t);src.stop(t+0.04);
  }catch(e){}
}
function showRedeem(){
  if(readOnlyMode){toast("👁 View only mode — no changes can be made");return;}
  const cents=calcEarnings();
  document.getElementById("redeem-amount").textContent="$"+(cents/100).toFixed(2);
  document.getElementById("redeem-overlay").style.display="flex";
}
function closeRedeem(){
  document.getElementById("redeem-overlay").style.display="none";
}
async function confirmRedeem(){
  if(readOnlyMode)return;
  // Clear locally
  stepsData={};
  sv("steps-v5",stepsData);
  closeRedeem();
  updateEarningsDisplay(false);
  confetti();
  toast("🎉 Redeemed! Clearing sheet...");
  renderCards();
  // Clear all steps in the sheet
  const items=allItems();
  const clears=items.map(item=>
    jsonp(PROXY_URL+"?"+new URLSearchParams({action:"updateSteps",id:item.id,steps:"{}"}))
      .catch(()=>{})
  );
  await Promise.all(clears);
  toast("🎉 Redeemed! Fresh start for next term.");
}


// ── Subject submit/unlock ─────────────────────────────────────────────────
function submitKey(subj,sem){return subj+"|"+sem;}

function submitSubject(subj,sem){
  const key=submitKey(subj,sem);
  submittedSubjects[key]=true;
  sv("submitted-v1",submittedSubjects);
  jsonp(PROXY_URL+"?"+new URLSearchParams({action:"setConfig",key:"submitted_"+key,value:"1"})).catch(()=>{});
  updateEarningsDisplay(true);
  playFanfare();
  renderResults();
}

function submitSubjectYear(subj){
  if(readOnlyMode)return;
  const key="year_"+subj;
  submittedSubjects[key]=true;
  sv("submitted-v1",submittedSubjects);
  jsonp(PROXY_URL+"?"+new URLSearchParams({action:"setConfig",key:"submitted_"+key,value:"1"})).catch(()=>{});
  updateEarningsDisplay(true);
  playFanfare();
  renderResults();
}

function unlockSubject(key){
  if(readOnlyMode)return;
  delete submittedSubjects[key];
  sv("submitted-v1",submittedSubjects);
  jsonp(PROXY_URL+"?"+new URLSearchParams({action:"setConfig",key:"submitted_"+key,value:""})).catch(()=>{});
  updateEarningsDisplay(true);
  renderResults();
}

function playFanfare(){
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const t=ctx.currentTime;
    // Ascending fanfare - 4 notes
    const notes=[523,659,784,1047];// C5 E5 G5 C6
    notes.forEach((freq,i)=>{
      const o=ctx.createOscillator();
      const g=ctx.createGain();
      o.connect(g);g.connect(ctx.destination);
      o.type="sine";
      o.frequency.setValueAtTime(freq,t+i*0.12);
      g.gain.setValueAtTime(0,t+i*0.12);
      g.gain.linearRampToValueAtTime(0.35,t+i*0.12+0.02);
      g.gain.exponentialRampToValueAtTime(0.001,t+i*0.12+0.35);
      o.start(t+i*0.12);o.stop(t+i*0.12+0.35);
    });
    // Final chord
    [523,659,784,1047].forEach(freq=>{
      const o=ctx.createOscillator();
      const g=ctx.createGain();
      o.connect(g);g.connect(ctx.destination);
      o.type="sine";
      o.frequency.setValueAtTime(freq,t+0.55);
      g.gain.setValueAtTime(0,t+0.55);
      g.gain.linearRampToValueAtTime(0.25,t+0.57);
      g.gain.exponentialRampToValueAtTime(0.001,t+1.2);
      o.start(t+0.55);o.stop(t+1.2);
    });
  }catch(e){}
}

// ── Normalise weights ─────────────────────────────────────────────────────
function normaliseWeights(subj){
  if(readOnlyMode)return;
  const subjItems=allItems().filter(i=>i.subject===subj&&i.weight);
  const total=subjItems.reduce((s,i)=>s+(i.weight||0),0);
  if(total===0||Math.abs(total-100)<0.1)return;
  subjItems.forEach(item=>{
    const newW=Math.round((item.weight/total)*100*10)/10;
    item.weight=newW;
    // Update local state
    const si=sheetItems.findIndex(i=>i.id===item.id);
    if(si>=0)sheetItems[si].weight=newW;
    const mi=manual.findIndex(i=>i.id===item.id);
    if(mi>=0)manual[mi].weight=newW;
    // Write to sheet
    jsonp(PROXY_URL+"?"+new URLSearchParams({action:"updateResult",id:item.id,weight:newW})).catch(()=>{});
  });
  sv("sheet-items-v1",sheetItems);
  sv("manual-v5",manual);
  renderResults();
}

// ── View switching ─────────────────────────────────────────────────────
function switchView(v){
  currentView=v;
  const tracker=document.getElementById("tracker-view");
  const results=document.getElementById("results-view");
  const btnT=document.getElementById("btn-tracker");
  const btnR=document.getElementById("btn-results");
  // Header sections that belong to tracker view only
  const headerSections=["week-strip-section","stats-section","focus-section"];
  const mainEl=document.querySelector("main#body");
  const configEl=document.getElementById("config-view");
  const btnC=document.getElementById("btn-config");
  [btnT,btnR,btnC].forEach(b=>{if(b){b.classList.remove("active");b.setAttribute("aria-selected","false");}});
  if(mainEl)mainEl.style.display="none";
  results.style.display="none";
  if(configEl)configEl.style.display="none";
  headerSections.forEach(id=>{const el=document.getElementById(id);if(el)el.style.display="none";});
  if(v==="tracker"){
    if(mainEl)mainEl.style.display="";
    btnT.classList.add("active");btnT.setAttribute("aria-selected","true");
    headerSections.forEach(id=>{const el=document.getElementById(id);if(el)el.style.display="";});
  }else if(v==="results"){
    results.style.display="block";
    btnR.classList.add("active");btnR.setAttribute("aria-selected","true");
    renderResults();
  }else if(v==="config"){
    if(configEl)configEl.style.display="block";
    if(btnC)btnC.classList.add("active");if(btnC)btnC.setAttribute("aria-selected","true");
    // Show gate, hide content
    const gate=document.getElementById("config-gate-wrap");
    const cont=document.getElementById("config-content");
    if(gate)gate.style.display="flex";
    if(cont)cont.style.display="none";
    setTimeout(()=>{const inp=document.getElementById("config-pin-input");if(inp)inp.focus();},100);
  }
}

// ── Results rendering ──────────────────────────────────────────────────
function semItems(sem){
  if(sem===0)return allItems();
  return allItems().filter(i=>semForDate(i.dueDate)===sem);
}

function subjectYearAvg(subj){
  // Average of sem1 and sem2 weighted averages (each sem counts 50%)
  const calc=(sem)=>{
    const items=allItems().filter(i=>i.subject===subj&&semForDate(i.dueDate)===sem);
    const withR=items.filter(i=>i.result!==undefined&&i.result!==null&&i.weight);
    const tw=withR.reduce((s,i)=>s+(i.weight||0),0);
    const ws=withR.reduce((s,i)=>s+(i.result*(i.weight||0)),0);
    return tw>0?ws/tw:null;
  };
  const s1=calc(1),s2=calc(2);
  if(s1!==null&&s2!==null)return(s1+s2)/2;
  if(s1!==null)return s1;
  if(s2!==null)return s2;
  return null;
}

function renderResults(){
  const items=semItems(activeSem);

  // Sem toggle
  const sumEl=document.getElementById("results-summary-row");
  sumEl.innerHTML=`
    <div style="display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap">
      <button class="sem-btn${activeSem===0?" active":""}" onclick="setSem(0)">Overall</button>
      <button class="sem-btn${activeSem===1?" active":""}" onclick="setSem(1)">Semester 1</button>
      <button class="sem-btn${activeSem===2?" active":""}" onclick="setSem(2)">Semester 2</button>
    </div>
  `;
  sumEl.style.display="block";

  const subjects=[...new Set(allItems().map(i=>i.subject))].sort();
  const cardsEl=document.getElementById("results-cards");
  if(subjects.length===0){cardsEl.innerHTML='<div class="no-results-empty">📭 No assessments yet</div>';return;}

  cardsEl.innerHTML=subjects.map(subj=>{
    const allSubjItems=allItems().filter(i=>i.subject===subj);
    const subjItems=activeSem===0?allSubjItems:allSubjItems.filter(i=>semForDate(i.dueDate)===activeSem);
    const color=sc(subj);
    const ex=!!resultsExpanded[subj];

    // Year weight check (for display only)
    const yearWeightSum=allSubjItems.reduce((s,i)=>s+(i.weight||0),0);
    const yearWeightOk=Math.abs(yearWeightSum-100)<0.1;
    const yearWeightWarn=yearWeightSum>0&&!yearWeightOk;

    // Weighted average for current view (for insight)
    const withR=subjItems.filter(i=>i.result!==undefined&&i.result!==null);
    const withRW=withR.filter(i=>i.weight);
    const tw=withRW.reduce((s,i)=>s+(i.weight||0),0);
    const ws=withRW.reduce((s,i)=>s+(i.result*(i.weight||0)),0);
    const weightedAvg=tw>0?ws/tw:null;

    // Simple average for cash/grade (no weighting needed)
    const simpleAvg=withR.length>0?withR.reduce((s,i)=>s+i.result,0)/withR.length:null;

    // Display avg - use weighted if available, else simple
    const subjAvg=weightedAvg!==null?weightedAvg:simpleAvg;
    const subjGrade=subjAvg!==null?pctToGrade(subjAvg):null;
    const subjGC=gradeColor(subjGrade||"E");

    // Cash based on simple average per semester
    const cashA=Math.round(appConfig.cash_a);
    const cashB=Math.round(appConfig.cash_b);

    // Submit key - per semester
    const subKey=activeSem===0?"overall_"+subj:submitKey(subj,activeSem);
    const isSubmitted=activeSem!==0&&!!submittedSubjects[subKey];

    // Cash earned if submitted this semester
    const semCashGrade=simpleAvg!==null?pctToGrade(simpleAvg):null;
    const subjCash=isSubmitted&&semCashGrade?gradeCash(semCashGrade):0;

    // Coverage for weight bar
    const coveragePct=Math.min(tw,100);

    // Meta
    const semWeightSum=subjItems.reduce((s,i)=>s+(i.weight||0),0);
    const metaWeight=activeSem===0
      ?`${yearWeightSum.toFixed(0)}% weighted${yearWeightOk?" ✓":yearWeightWarn?" ⚠️":""}`
      :`${semWeightSum.toFixed(0)}% of year`;

    // Insight
    let insight="";
    if(activeSem===0){
      // Overall - read only summary
      const s1Items=allSubjItems.filter(i=>semForDate(i.dueDate)===1&&i.result!==undefined);
      const s2Items=allSubjItems.filter(i=>semForDate(i.dueDate)===2&&i.result!==undefined);
      const s1Avg=s1Items.length>0?s1Items.reduce((s,i)=>s+i.result,0)/s1Items.length:null;
      const s2Avg=s2Items.length>0?s2Items.reduce((s,i)=>s+i.result,0)/s2Items.length:null;
      const s1Key=submitKey(subj,1),s2Key=submitKey(subj,2);
      const s1Sub=!!submittedSubjects[s1Key],s2Sub=!!submittedSubjects[s2Key];
      const s1Cash=s1Sub&&s1Avg!==null?gradeCash(pctToGrade(s1Avg))/100:0;
      const s2Cash=s2Sub&&s2Avg!==null?gradeCash(pctToGrade(s2Avg))/100:0;
      const totalCash=s1Cash+s2Cash;
      if(totalCash>0) insight=`🎉 $${totalCash.toFixed(0)} earned this year${s1Avg!==null?" · Sem 1: "+pctToGrade(s1Avg):""}${s2Avg!==null?" · Sem 2: "+pctToGrade(s2Avg):""}`;
      else if(subjAvg!==null) insight=`Current average: ${subjAvg.toFixed(0)}% (${subjGrade}). Submit each semester to claim rewards.`;
      else insight=`Enter results as they come in. An A earns $${cashA}, a B earns $${cashB} per semester.`;
    } else if(isSubmitted){
      const earned=subjCash/100;
      insight=earned>0?`🎉 Submitted! You earned $${earned.toFixed(0)} for your ${semCashGrade} this semester.`:"Submitted. No cash reward — aim for a B or A next semester!";
    } else if(simpleAvg!==null){
      const remaining=subjItems.filter(i=>i.result===undefined||i.result===null).length;
      const neededForB=((appConfig.grade_b*subjItems.length-withR.reduce((s,i)=>s+i.result,0))/Math.max(remaining,1));
      const neededForA=((appConfig.grade_a*subjItems.length-withR.reduce((s,i)=>s+i.result,0))/Math.max(remaining,1));
      if(simpleAvg>=appConfig.grade_a){
        insight=remaining>0?`🌟 Tracking for an A (${simpleAvg.toFixed(0)}%) — ${remaining} result${remaining!==1?"s":""} still to come.`:`All results in — tracking for an A! Submit to claim $${cashA} 🎉`;
      } else if(simpleAvg>=appConfig.grade_b){
        insight=remaining>0
          ?(neededForA<=100?`Tracking for a B (${simpleAvg.toFixed(0)}%). Need ${neededForA.toFixed(0)}% on remaining to reach an A ($${cashA}).`:`Tracking for a B (${simpleAvg.toFixed(0)}%) — submit to claim $${cashB}!`)
          :`All results in — tracking for a B! Submit to claim $${cashB} 🎉`;
      } else if(simpleAvg>=appConfig.grade_c){
        insight=remaining>0&&neededForB<=100?`Tracking for a C (${simpleAvg.toFixed(0)}%). Need ${neededForB.toFixed(0)}% on remaining to reach a B ($${cashB}).`:`Tracking for a C — keep working hard!`;
      } else {
        insight=`Currently averaging ${simpleAvg.toFixed(0)}% (${pctToGrade(simpleAvg)}). A B earns $${cashB}, an A earns $${cashA}.`;
      }
    } else {
      insight=`Enter results as they come in. An A earns $${cashA}, a B earns $${cashB} per semester.`;
    }

    const rows=subjItems.map(item=>{
      const hasR=item.result!==undefined&&item.result!==null;
      const g=hasR?pctToGrade(item.result):null;
      const gc2=gradeColor(g||"E");
      const w=item.weight;
      const ci=2*Math.PI*15;
      const pct=hasR?item.result/100:0;
      return`<div class="assess-result-row">
        <div class="assess-result-circle" style="border-color:${hasR?gc2.ring:"var(--border)"};background:${hasR?gc2.bg:"transparent"};color:${hasR?gc2.text:"var(--text-faint)"}">
          ${hasR?`<svg width="38" height="38" style="position:absolute;transform:rotate(-90deg)"><circle cx="19" cy="19" r="15" fill="none" stroke="${gc2.ring}33" stroke-width="3"/><circle cx="19" cy="19" r="15" fill="none" stroke="${gc2.ring}" stroke-width="3" stroke-dasharray="${pct*ci} ${ci}" stroke-linecap="round"/></svg>${g}`:"?"}
        </div>
        <div class="assess-result-info">
          <div class="assess-result-title">${item.title}</div>
          <div class="assess-result-type">${item.type}</div>
          ${activeSem===0?`<span style="display:inline-block;font-size:9px;font-weight:700;padding:1px 6px;border-radius:8px;margin-top:2px;background:${semForDate(item.dueDate)===1?"rgba(26,58,92,.15)":"rgba(184,147,90,.15)"};color:${semForDate(item.dueDate)===1?"#1A3A5C":"#B8935A"}">Sem ${semForDate(item.dueDate)}</span>`:""}
        </div>
        <div class="assess-result-actions">
          <div class="result-input-wrap">
            <select class="result-mini-input" ${isSubmitted?"disabled":""} onchange="saveResult('${item.id}','result_score',this.value)" oninput="liveResult('${item.id}','result_score',this.value)" title="Marks received" tabindex="0">
              <option value="">Got</option>
              ${Array.from({length:101},(_,v)=>`<option value="${v}"${item.result_score===v?" selected":""}>${v}</option>`).join("")}
            </select>
            <span style="font-size:11px;color:var(--text-faint);font-weight:700">/</span>
            <select class="result-mini-input" ${isSubmitted?"disabled":""} onchange="saveResult('${item.id}','result_total',this.value)" oninput="liveResult('${item.id}','result_total',this.value)" title="Total marks" tabindex="0">
              <option value="">Of</option>
              ${Array.from({length:100},(_,v)=>`<option value="${v+1}"${item.result_total===v+1?" selected":""}>${v+1}</option>`).join("")}
            </select>
            ${w!==undefined?`<div style="min-width:56px;height:30px;border-radius:8px;border:1.5px solid var(--border);background:var(--bg3);color:var(--text-faint);font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center">${w}%</div>`:`<div style="min-width:56px;height:30px;border-radius:8px;border:1.5px dashed var(--border);font-size:10px;color:var(--text-faint);display:flex;align-items:center;justify-content:center">no wt</div>`}
            ${hasR&&!isSubmitted?`<button onclick="clearResult('${item.id}')" style="background:none;border:none;cursor:pointer;color:var(--dismiss-text);font-size:16px;min-width:28px;min-height:28px;padding:0;line-height:1;border-radius:6px" title="Clear result" tabindex="-1">✕</button>`:""}
          </div>
          ${hasR?`<div style="font-size:10px;color:var(--text-faint);text-align:right">${item.result.toFixed(1)}%</div>`:""}
        </div>
      </div>`;
    }).join("");

    // Submit button - Sem 1 and Sem 2 only, not Overall
    let submitBtn="";
    if(activeSem!==0){
      if(isSubmitted){
        submitBtn=`<button onclick="unlockSubject('${subKey}')" style="width:100%;margin-top:10px;min-height:44px;border-radius:12px;border:1.5px solid var(--border);background:transparent;color:var(--text-muted);font-size:13px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif">🔓 Unlock to edit results</button>`;
      } else if(withR.length>0&&subjItems.every(i=>i.result!==undefined&&i.result!==null)){
        const cashAmt=gradeCash(semCashGrade||"E")/100;
        submitBtn=`<button onclick="submitSubject('${subj}',${activeSem})" style="width:100%;margin-top:10px;min-height:48px;border-radius:12px;border:none;background:linear-gradient(135deg,#1A3A5C,#B8935A);color:#fff;font-size:15px;font-weight:800;cursor:pointer;font-family:'DM Sans',sans-serif">🎉 Submit Sem ${activeSem}${cashAmt>0?" & Claim $"+cashAmt.toFixed(0):""}</button>`;
      } else if(withR.length>0){
        submitBtn=`<div style="margin-top:10px;padding:10px 14px;background:var(--warn-bg);border:1px solid var(--warn-border);border-radius:10px;font-size:12px;color:var(--warn-text);font-weight:600">Enter all results to unlock Submit</div>`;
      }
    }

    return`<div class="subj-result-card${ex?" expanded":""}">
      <div class="subj-result-header" onclick="toggleResultExpand('${subj}')">
        <div class="subj-result-bar" style="background:${color}"></div>
        <div class="subj-result-info">
          <div class="subj-result-name">${subj}</div>
          <div class="subj-result-meta" style="${yearWeightOk?"color:var(--success-text)":yearWeightWarn?"color:var(--warn-text)":""}">${subjItems.length} assessment${subjItems.length!==1?"s":""} · ${metaWeight}</div>
        </div>
        <div class="subj-result-right">
          ${subjGrade?(()=>{
  const r=22,ci=2*Math.PI*r,pct=(subjAvg||0)/100;
  return`<div style="position:relative;width:56px;height:56px;flex-shrink:0">
    <svg width="56" height="56" style="transform:rotate(-90deg)">
      <circle cx="28" cy="28" r="${r}" fill="none" stroke="var(--border)" stroke-width="4"/>
      <circle cx="28" cy="28" r="${r}" fill="none" stroke="${subjGC.ring}" stroke-width="4" stroke-dasharray="${pct*ci} ${ci}" stroke-linecap="round"/>
    </svg>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0">
      <span style="font-size:16px;font-weight:900;color:${subjGC.ring};line-height:1;font-family:'Fraunces',serif">${subjGrade}</span>
      <span style="font-size:9px;color:var(--text-faint);font-weight:700">${subjAvg!==null?subjAvg.toFixed(0)+"%":""}</span>
    </div>
  </div>`;
})():`<div style="width:56px;height:56px;border-radius:50%;border:2px solid var(--border);display:flex;align-items:center;justify-content:center;flex-shrink:0"><span style="font-size:10px;color:var(--text-faint);font-weight:600">—</span></div>`}
          ${subjCash>0?`<div class="result-cash">+$${(subjCash/100).toFixed(0)}</div>`:""}
        </div>
        <div style="margin-left:8px;font-size:12px;color:var(--text-faint)" tabindex="-1">${ex?"▲":"▼"}</div>
      </div>
      ${ex?`<div class="subj-result-body">
        <div class="weight-bar-bg"><div class="weight-bar-fill" style="width:${coveragePct}%"></div></div>
        ${rows}
        <div class="insight-card"><div class="insight-title">💡 Insight</div><div class="insight-text">${insight}</div></div>
        ${submitBtn}
      </div>`:""}
    </div>`;
  }).join("");
}


function toggleResultExpand(subj){
  resultsExpanded[subj]=!resultsExpanded[subj];
  renderResults();
}

function setSem(s){activeSem=s;renderResults();}

function liveResult(id,field,val){
  const num=parseFloat(val);
  if(isNaN(num))return;
  const item=[...sheetItems,...manual].find(i=>i.id===id);
  if(item){
    item[field]=num;
    if(item.result_score!==undefined&&item.result_total)
      item.result=item.result_score/item.result_total*100;
    updateEarningsDisplay(true);
  }
}

function clearResult(id){
  if(readOnlyMode)return;
  const item=[...sheetItems,...manual].find(i=>i.id===id);
  if(item){
    delete item.result_score;
    delete item.result_total;
    delete item.result;
    sv("sheet-items-v1",sheetItems);
    updateEarningsDisplay(true);
    renderResults();
  }
  const params={action:"updateResult",id,result_score:"",result_total:""};
  jsonp(PROXY_URL+"?"+new URLSearchParams(params)).catch(()=>{});
}
function saveResult(id,field,val){
  if(readOnlyMode)return;
  const isEmpty=val===""||val===null||val===undefined;
  const num=isEmpty?null:parseFloat(val);
  if(!isEmpty&&isNaN(num))return;
  const item=[...sheetItems,...manual].find(i=>i.id===id);
  if(item){
    if(isEmpty){delete item[field];}else{item[field]=num;}
    if(item.result_score!==undefined&&item.result_total)
      item.result=item.result_score/item.result_total*100;
    else delete item.result;
    sv("sheet-items-v1",sheetItems);
    updateEarningsDisplay(true);
    renderResults();
  }
  const params={action:"updateResult",id};
  params[field]=isEmpty?"":num;
  jsonp(PROXY_URL+"?"+new URLSearchParams(params)).catch(()=>{});
}

async function checkConfigPin(){
  const val=document.getElementById("config-pin-input").value;
  const hash=await sha256(val);
  const err=document.getElementById("config-pin-error");
  if(hash===PASSWORD_HASH){
    document.getElementById("config-gate-wrap").style.display="none";
    document.getElementById("config-content").style.display="block";
    document.getElementById("config-pin-input").value="";
  }else{
    err.textContent="Incorrect password";
    document.getElementById("config-pin-input").value="";
    setTimeout(()=>err.textContent="",3000);
  }
}
// ── Config ────────────────────────────────────────────────────────────────
const CONFIG_DEFAULTS={grade_a:80,grade_b:65,grade_c:50,grade_d:35,cash_a:50,cash_b:20,cash_step:0.25,prep_exam:7,prep_essay:10,prep_assign:10,prep_project:14,prep_oral:7,prep_task:5};
let appConfig={...CONFIG_DEFAULTS};

function applyConfig(cfg){
  appConfig={...CONFIG_DEFAULTS,...cfg};
  // Update PREP object
  PREP.Exam=appConfig.prep_exam;PREP.Test=appConfig.prep_exam;
  PREP.Essay=appConfig.prep_essay;PREP.Folio=appConfig.prep_essay;
  PREP.Assignment=appConfig.prep_assign;
  PREP.Project=appConfig.prep_project;PREP.Investigation=appConfig.prep_project;
  PREP.Oral=appConfig.prep_oral;PREP.Performance=appConfig.prep_oral;
  PREP["Task Proposal"]=appConfig.prep_task;
}

function loadConfigFromSheet(){
  jsonp(PROXY_URL+"?"+new URLSearchParams({action:"getConfig"}))
    .then(r=>{
      if(r.status==="ok"&&r.config){
        const cfg={};
        const submitted={};
        Object.keys(r.config).forEach(k=>{
          if(k.startsWith("submitted_")){
            const key=k.replace("submitted_","");
            if(r.config[k]==="1")submitted[key]=true;
          } else {
            cfg[k]=parseFloat(r.config[k])||r.config[k];
          }
        });
        applyConfig(cfg);
        updateConfigInputs();
        // The sheet is the source of truth for submitted subjects, so a reset there
        // (new school year) also clears flags kept on each device.
        submittedSubjects=submitted;
        sv("submitted-v1",submittedSubjects);
        updateEarningsDisplay(false);
        render();
        if(currentView==="results")renderResults();
      }
    }).catch(()=>{});
}

function updateConfigInputs(){
  const map={
    'cfg-grade-a':'grade_a','cfg-grade-b':'grade_b','cfg-grade-c':'grade_c','cfg-grade-d':'grade_d',
    'cfg-cash-a':'cash_a','cfg-cash-b':'cash_b','cfg-cash-step':'cash_step',
    'cfg-prep-exam':'prep_exam','cfg-prep-essay':'prep_essay','cfg-prep-assign':'prep_assign',
    'cfg-prep-project':'prep_project','cfg-prep-oral':'prep_oral','cfg-prep-task':'prep_task'
  };
  Object.entries(map).forEach(([id,key])=>{
    const el=document.getElementById(id);
    if(el)el.value=appConfig[key];
  });
}

function saveConfigVal(key,val){
  if(readOnlyMode)return;
  const num=parseFloat(val);
  if(isNaN(num))return;
  appConfig[key]=num;
  applyConfig(appConfig);
  updateEarningsDisplay(true);
  render();
  const status=document.getElementById('config-save-status');
  if(status){status.textContent='Saving...';status.style.color='var(--text-faint)';}
  jsonp(PROXY_URL+"?"+new URLSearchParams({action:"setConfig",key,value:num}))
    .then(r=>{
      if(status){
        status.textContent=r.status==="ok"?'✅ Saved':'⚠️ Save failed';
        status.style.color=r.status==="ok"?'var(--success-text)':'var(--dismiss-text)';
        setTimeout(()=>{if(status)status.textContent='';},2000);
      }
    }).catch(()=>{if(status){status.textContent='⚠️ Save failed';setTimeout(()=>{status.textContent='';},2000);}});
}

rs();render();if(sheetUrl)loadSheet(sheetUrl);loadConfigFromSheet();
updateEarningsDisplay(false);
