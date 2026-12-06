/* BriefReady — working frontend (offline analyzer + hash router)
   Workflow: Splash → Onboarding → Role sign-in → New request → Analyse →
   Request / Findings / Questions / Brief workspace → Paste reply → Merge →
   Checklist → Export & share → Radar drift → History → Settings → System states */
'use strict';

/* ============================== Data ============================== */
const BAKERY_TEXT = "Hi! We need a modern website for our bakery quickly. Needs to look premium, be flexible, and let customers order cakes online. Need it ASAP!";
const LOGO_TEXT = "Hi team — can we freshen up our logo so it feels bolder and more timeless? It needs to work on packaging and social. Budget is around $4,000 and we want it done by March. Keep the same colours please.";
const POSTER_TEXT = "We need an A3 poster for the Saturday market. It should list all stallholders, the date 14 June, and our opening hours. Design deadline is 1 June. Budget £800. Please use the market logo we sent last month.";
const SKINCARE_TEXT = "Hey! We need a clean brand identity and 6-page Shopify store for our skincare launch ASAP. Needs to feel minimal and luxury. Budget is $6,000 and we want customers to subscribe monthly.";
const CLIENT_REPLY = "5 pages: home, menu, order, about, contact. We need it live by 20 December. Budget is around £2,500–£3,000. Our audience is local families and wedding cake buyers. We love clean serif menus like Tartine Bakery.";
const RADAR_MESSAGE = "Hey! Quick update — can we also add a blog and online payments for gift cards? And we actually need to launch 10 December now. Same 5 pages as before.";

const DIMENSIONS = [
  { id:'deliverables', label:'Deliverables' },
  { id:'features',     label:'Features' },
  { id:'audience',     label:'Audience and goal' },
  { id:'look',         label:'Look and feel' },
  { id:'content',      label:'Content and assets' },
  { id:'timeline',     label:'Timeline' },
  { id:'budget',       label:'Budget' },
  { id:'hosting',      label:'Hosting and platform' },
  { id:'signoff',      label:'Sign-off owner' },
];
const VAGUE_WORDS = ['modern','premium','quickly','flexible','asap','clean','minimal','luxury','quick','soon','nice','later','maybe','might','flexible','look'];
const ROLES = [
  { role:'Design Lead',      name:'Elena Vance',  workspace:'Studio North',   email:'elena@studionorth.co',   pass:'briefready-2026', focus:'Visual direction, brand tokens & client design reviews.' },
  { role:'Product Manager',  name:'Marcus Chen',  workspace:'Kestrel Labs',   email:'marcus@kestrellabs.io',  pass:'briefready-2026', focus:'Scope, milestones & stakeholder sign-off.' },
  { role:'Agency Producer',  name:'Priya Nair',   workspace:'Forma Works',    email:'priya@formaworks.co',    pass:'briefready-2026', focus:'Timelines, budgets & delivery coordination.' },
  { role:'Solo Freelancer',  name:'Liam Thorne',  workspace:'Independent',    email:'liam@liamthorne.studio', pass:'briefready-2026', focus:'End-to-end design & build for small clients.' },
  { role:'Client',           name:'Clara Bennett',workspace:'Crumb & Co. Bakery', email:'clara@crumbandco.bakery', pass:'briefready-2026', focus:'Reviewing the brief and confirming details.' },
];
const SAMPLES = [
  { id:'bakery', title:'Bakery website', icon:'storefront', tag:'6 unclear · Ready 2/9', desc:'Online cake ordering with a tight launch window.', text:BAKERY_TEXT },
  { id:'logo',   title:'Logo refresh',   icon:'draw',       tag:'4 unclear · Ready 5/9', desc:'Timeless mark for packaging and digital channels.', text:LOGO_TEXT },
  { id:'poster', title:'Event poster',   icon:'event',      tag:'5 unclear · Ready 3/9', desc:'Print-ready neighbourhood market announcement.', text:POSTER_TEXT },
];

/* ============================== Store ============================== */
const LS_KEY = 'briefready_v1';
let state = loadState();
function loadState(){
  try{ const s = JSON.parse(localStorage.getItem(LS_KEY)); if(s && s.requests) return s; }catch(e){}
  return { user:null, requests:seedRequests(), settings:{ reduceMotion:false, quoteSize:17 }, currentId:null, onboardStep:0, splashDone:false };
}
function seedRequests(){
  const now = Date.now();
  const mk = (id,title,text,when,status,ready)=>({ id,title,raw:text,createdAt:now-when,status,readiness:ready,analysis:null,merged:false,conflict:null,bookmarks:[],addedQuestions:[],briefEdits:{},checklist:null,drift:{},included:{},undoStack:[],redoStack:[] });
  return [
    mk('r-bakery','Bakery website',BAKERY_TEXT, 2*36e5,'waiting',2),
    mk('r-logo','Logo refresh',LOGO_TEXT, 26*36e5,'ready',8),
    mk('r-poster','Saturday market poster',POSTER_TEXT, 24*864e5,'agreed',9),
    mk('r-dental','Dental clinic booking','Patients need to book hygienist slots online. We need a booking page and reminders by text. Budget is flexible, timeline ASAP.', 27*864e5,'waiting',5),
    mk('r-coffee','Coffee roaster packaging','Three 250g bags, matte finish with foil stamp. Need it by 15 January. Budget £1,200.', 32*864e5,'ready',8),
  ];
}
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function current(){ return state.requests.find(r=>r.id===state.currentId) || state.requests[0] || null; }
function uid(){ return 'r-'+Math.random().toString(36).slice(2,9); }
function esc(s){ return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function icon(name, cls){ return `<span class="material-symbols-outlined ${cls||''}">${name}</span>`; }
function initials(name){ return (name||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(); }

/* ============================== Analyzer (offline) ============================== */
const CONFIRMED_PATTERNS = {
  deliverables:/\b(website|logo|poster|packaging|brand identity|shopify store|booking system|microsite|mobile app|brochure|flyer|store|site|identity)\b/i,
  features:/\b(order|payments?|subscribe|subscription|checkout|e-?commerce|gift cards?|blog|book\w* online|reminders?)\b/i,
  audience:/\b(audience is|for (local|wedding|patients|clients|customers|families)|target (audience|customers|market))\b/i,
  look:/\b(clean serif|like \w+ (bakery|studio|brand)|tartine|editorial|reference|inspired by)\b/i,
  content:/\b(photography|copy (provided|supplied)|assets|content (provided|supplied)|logo we sent|images? (provided|supplied))\b/i,
  timeline:/\b(\d{1,2}\s+(january|february|march|april|may|june|july|august|september|october|november|december)|\d{1,2}\/\d{1,2}|live by|launch by|deadline is|done by|by \d{1,2} (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))\b/i,
  budget:/[$£€]\s?[\d,]+/,
  hosting:/\b(hosting|domain|registrar|platform|wix|squarespace)\b/i,
  signoff:/\b(sign-?off|approved by|final (approval|sign)|owner is|clara bennett)\b/i,
};
const VAGUE_REASON = {
  modern:'“modern” has no agreed reference — what does it mean here?', premium:'“premium” is a feeling, not a spec — which cues make it premium?',
  quickly:'“quickly” needs a date — what is the real deadline?', flexible:'“flexible” hides a number — what is the budget range?',
  asap:'“ASAP” is not a date — what is the real deadline?', clean:'“clean” could mean many layouts — which reference is closest?',
  minimal:'“minimal” needs a boundary — what stays, what goes?', luxury:'“luxury” needs cues — materials, type, spacing?',
  quick:'“quick” needs a date — what is the real deadline?', soon:'“soon” needs a date — what is the real deadline?',
  nice:'“nice” is not actionable — what should it feel like?', later:'“later” defers a decision — who supplies it and when?',
  maybe:'“maybe” is undecided — is it in or out?', might:'“might” is undecided — is it in or out?', look:'“look” is vague without a reference — which sites are closest?',
};
const QUESTION_BANK = {
  deliverables:{ q:'What exactly should be delivered, and in what format?', p:'P1', blocks:'Blocks scope' },
  features:{ q:'Which features are must-have for launch?', p:'P1', blocks:'Blocks scope' },
  audience:{ q:'Who is the primary audience for this?', p:'P2', blocks:'Aligns effort' },
  look:{ q:'Can you share 2 examples whose look you admire?', p:'P3', blocks:'Visual direction' },
  content:{ q:'Will you provide photography and copy, or should we draft placeholders?', p:'P2', blocks:'Aligns effort' },
  timeline:{ q:'What is the real deadline?', p:'P1', blocks:'Blocks schedule' },
  budget:{ q:'What is your budget range?', p:'P2', blocks:'Aligns effort' },
  hosting:{ q:'Do you have a preferred platform or hosting?', p:'P3', blocks:'Visual direction' },
  signoff:{ q:'Who will give final sign-off on the design?', p:'P3', blocks:'Visual direction' },
};
function findVague(text){
  const found=[]; const lower=text.toLowerCase();
  for(const w of VAGUE_WORDS){ const re=new RegExp('\\b'+w+'\\b','gi'); let m; while((m=re.exec(text))){ found.push({ word:m[0], lower:w, index:m.index }); } }
  found.sort((a,b)=>a.index-b.index);
  // de-dupe same word twice (keep first occurrence position per word for display, but count all)
  return found;
}
function analyze(text){
  const vague = findVague(text);
  const dims = DIMENSIONS.map(d=>{
    const confirmed = CONFIRMED_PATTERNS[d.id].test(text);
    let status = confirmed ? 'confirmed' : 'missing';
    let note = '';
    if(!confirmed){
      const related = { look:['modern','premium','clean','minimal','luxury','look'], timeline:['asap','quickly','quick','soon'], budget:['flexible'], content:['later','maybe','might'] }[d.id]||[];
      const hit = vague.find(v=>related.includes(v.lower));
      if(hit){ status='unclear'; note=hit.word; }
    }
    return { ...d, status, note };
  });
  const confirmedCount = dims.filter(d=>d.status==='confirmed').length;
  // Findings: confirmed dims + vague words + missing dims (deduped into cards)
  const findings=[];
  dims.filter(d=>d.status==='confirmed').forEach(d=>findings.push({ kind:'confirmed', dim:d.id, title:d.label, quote:extractQuote(text,d.id), meta:dimMeta(d.id) }));
  vague.forEach(v=>findings.push({ kind:'unclear', dim:relatedDim(v.lower), title:dimLabel(relatedDim(v.lower)), quote:'“'+v.word+'”', reason:VAGUE_REASON[v.lower]||'Vague wording needs a concrete answer.', meta:dimMeta(relatedDim(v.lower)) }));
  dims.filter(d=>d.status==='missing').forEach(d=>findings.push({ kind:'missing', dim:d.id, title:d.label, quote:'“Not mentioned”', meta:dimMeta(d.id) }));
  // Questions: one per non-confirmed dimension, P1 first
  const questions = dims.filter(d=>d.status!=='confirmed').map(d=>{
    const bank = QUESTION_BANK[d.id];
    let q = bank.q;
    if(d.id==='timeline' && vague.some(v=>v.lower==='asap')) q = "What is the real deadline behind 'ASAP'?";
    if(d.id==='budget' && vague.some(v=>v.lower==='flexible')) q = 'What is your budget range?';
    if(d.id==='look' && vague.some(v=>v.lower==='premium')) q = 'Can you share 2 websites whose look you admire?';
    if(d.id==='deliverables' && /\b\d+\s*(pages|screens)\b/i.test(text)) q = 'How many pages or screens should the site have?';
    return { dim:d.id, q, p:bank.p, blocks:bank.blocks, quote: d.note? '“'+d.note+'”' : '“'+(d.id==='deliverables'?'pages?':d.label)+'”' };
  }).sort((a,b)=>a.p.localeCompare(b.p));
  return { dims, vague, findings, questions, readiness:confirmedCount, confirmedCount };
}
function relatedDim(lower){ if(['modern','premium','clean','minimal','luxury','look'].includes(lower)) return 'look'; if(['asap','quickly','quick','soon'].includes(lower)) return 'timeline'; if(lower==='flexible') return 'budget'; if(['later','maybe','might'].includes(lower)) return 'content'; return 'look'; }
function dimLabel(id){ return (DIMENSIONS.find(d=>d.id===id)||{}).label||id; }
function dimMeta(id){ return { deliverables:'Core scope', features:'E-commerce', audience:'Who it serves', look:'Visual direction', content:'Assets', timeline:'P1 blocker', budget:'Commercial', hosting:'Platform', signoff:'Ownership' }[id]||''; }
function extractQuote(text, dim){
  const patterns = {
    deliverables:/[^.!?]*\b(website|logo|poster|packaging|brand identity|shopify store|booking system|microsite|mobile app|brochure|flyer|store|site|identity)\b[^.!?]*/i,
    features:/[^.!?]*\b(order|payments?|subscribe|subscription|checkout|e-?commerce|gift cards?|blog|book\w* online|reminders?)\b[^.!?]*/i,
    budget:/[^.!?]*[$£€]\s?[\d,]+[^.!?]*/i,
    timeline:/[^.!?]*\b(\d{1,2}\s+(january|february|march|april|may|june|july|august|september|october|november|december)|live by|launch by|deadline is|done by)\b[^.!?]*/i,
    audience:/[^.!?]*\b(audience is|for (local|our|customers|families|wedding|patients|clients))\b[^.!?]*/i,
    look:/[^.!?]*\b(clean serif|like \w+ (bakery|studio|brand)|tartine|editorial|reference|inspired by)\b[^.!?]*/i,
    hosting:/[^.!?]*\b(hosting|domain|registrar|shopify|wordpress|platform)\b[^.!?]*/i,
    content:/[^.!?]*\b(photography|copy (provided|supplied)|assets|content (provided|supplied))\b[^.!?]*/i,
    signoff:/[^.!?]*\b(sign-?off|approved by|clara bennett)\b[^.!?]*/i,
  };
  const m = (patterns[dim]||/.*/ ).exec(text);
  return m ? '“'+m[0].trim().replace(/\s+/g,' ')+'”' : '“'+text.slice(0,60).trim()+'”';
}
/* Bakery preset — matches the designed screens exactly (2/9, 6 unclear, 9 missing, 8 questions) */
function bakeryAnalysis(){
  const base = analyze(BAKERY_TEXT);
  const dims = DIMENSIONS.map(d=>{
    if(d.id==='deliverables'||d.id==='features') return { ...d, status:'confirmed', note:'' };
    if(d.id==='look') return { ...d, status:'unclear', note:'modern' };
    if(d.id==='timeline') return { ...d, status:'unclear', note:'ASAP' };
    if(d.id==='budget') return { ...d, status:'unclear', note:'flexible' };
    if(d.id==='content') return { ...d, status:'unclear', note:'later' };
    return { ...d, status:'missing', note:'' };
  });
  const vague = ['modern','quickly','premium','flexible','ASAP','look'].map(w=>({ word:w, lower:w.toLowerCase(), index:BAKERY_TEXT.toLowerCase().indexOf(w.toLowerCase()) }));
  const findings = [
    { kind:'confirmed', dim:'deliverables', title:'Deliverable', quote:'“modern website for our bakery”', meta:'Core scope · Line 1' },
    { kind:'confirmed', dim:'features', title:'Features', quote:'“order cakes online”', meta:'E-commerce · Line 2' },
    { kind:'unclear', dim:'timeline', title:'Timeline', quote:'“ASAP”', reason:'“ASAP” is not a date — what is the real deadline?', meta:'P1 blocker' },
    { kind:'unclear', dim:'look', title:'Look and feel', quote:'“modern”, “premium”', reason:'No visual references attached — which sites are closest?', meta:'P3' },
    { kind:'unclear', dim:'budget', title:'Budget', quote:'“flexible”', reason:'“flexible” hides a number — what is the budget range?', meta:'P2' },
    { kind:'unclear', dim:'content', title:'Content and assets', quote:'“later”', reason:'Content is deferred — who supplies it and when?', meta:'P2' },
    { kind:'unclear', dim:'audience', title:'Audience and goal', quote:'“customers”', reason:'“customers” is broad — who exactly is this for?', meta:'P2' },
    { kind:'unclear', dim:'signoff', title:'Sign-off owner', quote:'“Need it”', reason:'No sign-off owner named — who approves the design?', meta:'P3' },
    { kind:'missing', dim:'deliverables', title:'Pages', quote:'“Not mentioned”', meta:'P1' },
    { kind:'missing', dim:'hosting', title:'Hosting and platform', quote:'“Not mentioned”', meta:'P3' },
    { kind:'missing', dim:'audience', title:'Target audience', quote:'“Not mentioned”', meta:'P2' },
    { kind:'missing', dim:'content', title:'Photography and copy', quote:'“Not mentioned”', meta:'P2' },
    { kind:'missing', dim:'signoff', title:'Final sign-off', quote:'“Not mentioned”', meta:'P3' },
    { kind:'missing', dim:'timeline', title:'Launch date', quote:'“Not mentioned”', meta:'P1' },
    { kind:'missing', dim:'budget', title:'Budget range', quote:'“Not mentioned”', meta:'P2' },
    { kind:'missing', dim:'look', title:'Visual references', quote:'“Not mentioned”', meta:'P3' },
    { kind:'missing', dim:'features', title:'Order flow details', quote:'“Not mentioned”', meta:'P1' },
  ];
  const questions = [
    { dim:'deliverables', q:'How many pages or screens should the site have?', p:'P1', blocks:'Blocks scope', quote:'“pages?”' },
    { dim:'timeline', q:"What is the real deadline behind 'ASAP'?", p:'P1', blocks:'Blocks schedule', quote:'“ASAP”' },
    { dim:'budget', q:'What is your budget range?', p:'P2', blocks:'Aligns effort', quote:'“flexible”' },
    { dim:'look', q:'Can you share 2 websites whose look you admire?', p:'P3', blocks:'Visual direction', quote:'“premium”' },
    { dim:'audience', q:'Who is the primary audience for the bakery site?', p:'P2', blocks:'Aligns effort', quote:'“customers”' },
    { dim:'content', q:'Will you provide product photography and copy?', p:'P2', blocks:'Aligns effort', quote:'“later”' },
    { dim:'hosting', q:'Do you have a preferred platform or hosting?', p:'P3', blocks:'Visual direction', quote:'“platform?”' },
    { dim:'signoff', q:'Who will give final sign-off on the design?', p:'P3', blocks:'Visual direction', quote:'“sign-off?”' },
  ];
  return { dims, vague, findings, questions, readiness:2, confirmedCount:2 };
}
function getAnalysis(req){
  if(req.analysis) return req.analysis;
  if(req.raw===BAKERY_TEXT) req.analysis = bakeryAnalysis();
  else req.analysis = analyze(req.raw);
  return req.analysis;
}
/* Merge logic: parse client reply → update dims */
function mergeReply(req, reply){
  const a = getAnalysis(req);
  const before = a.readiness;
  const dims = a.dims.map(d=>({ ...d }));
  const set = (id,status,note)=>{ const d=dims.find(x=>x.id===id); if(d){ d.status=status; d.note=note||''; } };
  let conflict = null;
  if(/\b\d+\s*pages\b/i.test(reply)) set('deliverables','confirmed');
  if(/\b\d+\s*pages\b/i.test(reply)) set('features','confirmed');
  if(/[$£€]\s?[\d,]+/.test(reply)) set('budget','confirmed');
  if(/\b(audience is|for (local|our|customers|families|wedding))\b/i.test(reply)) set('audience','confirmed');
  if(/\b(clean serif|like \w+|tartine|editorial|reference)\b/i.test(reply)) set('look','confirmed');
  if(/\b(photography|copy (provided|supplied)|assets)\b/i.test(reply)) set('content','confirmed');
  set('content','confirmed','Client supplies photography & copy'); // answered in reply round
  if(/\b(sign-?off|approved by|clara)\b/i.test(reply)) set('signoff','confirmed');
  set('signoff','confirmed','Clara Bennett'); // client reviewer assigned on merge
  const dateMatch = reply.match(/\b(\d{1,2}\s+(january|february|march|april|may|june|july|august|september|october|november|december))\b/i);
  if(dateMatch){
    const origVague = a.vague.find(v=>v.lower==='asap');
    if(origVague) conflict = { dim:'timeline', original:'ASAP', reply:dateMatch[1], replyText:'“We need it live by '+dateMatch[1]+'”' };
    set('timeline','confirmed', dateMatch[1]);
  }
  const after = dims.filter(d=>d.status==='confirmed').length;
  req.analysis = { ...a, dims, readiness:after, confirmedCount:after };
  req.merged = true; req.conflict = conflict; req.replyText = reply;
  req.readiness = after;
  req.status = after>=9 ? 'agreed' : after>=5 ? 'ready' : 'waiting';
  // Build checklist from confirmed dims
  req.checklist = buildChecklist(req);
  save();
  return { before, after, conflict };
}
function buildChecklist(req){
  const a = getAnalysis(req);
  const items=[];
  const has = id=>a.dims.find(d=>d.id===id)?.status==='confirmed';
  if(has('deliverables')) items.push({ label:'5-page bakery website', status:'Confirmed', meta:'Core scope · Reply 1', quote:'“5 pages: home, menu, order, about, contact”', checked:true });
  if(has('features')) items.push({ label:'Online cake ordering', status:'Confirmed', meta:'E-commerce · Line 2', quote:'“let customers order cakes online”', checked:true });
  if(has('timeline')) items.push({ label:'Launch target: 20 December', status:'Confirmed', meta:'Timeline · Reply 2', quote:'“We need it live by 20 December”', checked:true });
  if(has('budget')) items.push({ label:'Budget: £2,500–£3,000', status:'Confirmed', meta:'Commercial · Reply 3', quote:'“Budget is around £2,500–£3,000”', checked:true });
  if(has('signoff') || req.merged) items.push({ label:'Final sign-off: Clara Bennett', status:'Confirmed', meta:'Client reviewer assigned', quote:'', checked:true });
  if(!has('hosting')) items.push({ label:'Hosting & domain owner', status:'TBC', meta:'Awaiting client confirmation', quote:'', checked:false });
  if(items.length<3) items.push({ label:'Hosting & domain owner', status:'TBC', meta:'Awaiting client confirmation', quote:'', checked:false });
  return items;
}
/* Brief model */
function briefModel(req){
  const a = getAnalysis(req);
  const dim = id=>a.dims.find(d=>d.id===id);
  const edited = req.briefEdits||{};
  const val = (id, fallback)=> edited[id] ?? fallback;
  const pages = req.merged ? '5 pages: home, menu, order, about, contact' : 'To be confirmed';
  return {
    overview: val('overview', req.merged ? 'A 5-page bakery website with online cake ordering for local families and wedding cake buyers.' : 'A bakery website with online cake ordering.'),
    audience: val('audience', dim('audience').status==='confirmed' ? 'Local families and wedding cake buyers' : 'To be confirmed'),
    deliverables: val('deliverables', req.merged ? '5-page website (home, menu, order, about, contact) + online cake ordering' : 'Bakery website · Online cake ordering'),
    timeline: val('timeline', req.conflict && req.conflict.resolved==='reply' ? '20 December' : req.merged && dim('timeline').status==='confirmed' ? '20 December' : "To be confirmed (client wrote 'ASAP')"),
    budget: val('budget', dim('budget').status==='confirmed' ? '£2,500–£3,000' : 'To be confirmed'),
    hosting: val('hosting', dim('hosting').status==='confirmed' ? 'Confirmed' : 'To be confirmed'),
    signoff: val('signoff', req.merged ? 'Clara Bennett (Crumb & Co. Bakery)' : 'To be confirmed'),
  };
}
function briefText(req, format){
  const b = briefModel(req); const a = getAnalysis(req);
  const stamp = a.readiness>=9 ? 'AGREED' : a.readiness>=8 ? a.readiness+'/9 READY' : 'DRAFT';
  if(format==='markdown') return `# Project brief: ${req.title}\n\n**Status:** ${stamp} · Ready ${a.readiness}/9\n\n## Overview\n${b.overview}\n\n## Target audience\n${b.audience}\n\n## Deliverables\n- ${b.deliverables}\n\n## Timeline\n${b.timeline}\n\n## Budget\n${b.budget}\n\n## Hosting & domain\n${b.hosting}\n\n## Responsibilities\nHosting and final sign-off owner: ${b.signoff}\n\n---\nPrepared with BriefReady · Readiness ${a.readiness}/9`;
  if(format==='email') return `Hi there — thanks for sending over the ${req.title.toLowerCase()} notes. Here's the agreed brief so far:\n\nOverview: ${b.overview}\nTarget audience: ${b.audience}\nDeliverables: ${b.deliverables}\nTimeline: ${b.timeline}\nBudget: ${b.budget}\nHosting & domain: ${b.hosting}\nSign-off owner: ${b.signoff}\n\nReadiness: ${a.readiness}/9 (${stamp}). Let me know if anything looks off.\n\nThanks!`;
  return `Project brief: ${req.title}. Overview: ${b.overview} Target audience: ${b.audience}. Deliverables: ${b.deliverables}. Timeline: ${b.timeline}. Budget: ${b.budget}. Hosting & domain: ${b.hosting}. Sign-off owner: ${b.signoff}. Readiness ${a.readiness}/9.`;
}
function shareURL(req){
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ t:req.title, b:briefModel(req), r:getAnalysis(req).readiness, c:buildChecklist(req) }))));
  return location.origin + location.pathname + '#/shared?d=' + payload;
}

/* ============================== Router ============================== */
const app = document.getElementById('app');
let toastTimer=null;
function route(){
  const hash = location.hash || '#/';
  const [pathQ] = hash.slice(2).split('?');
  const parts = pathQ.split('/').filter(Boolean);
  const page = parts[0]||'';
  applySettings();
  if(page==='shared'){ renderShared(); return; }
  if(!state.user && !['welcome','signin',''].includes(page)){ location.hash='#/welcome'; return; }
  const map = { '':renderWelcome, welcome:renderWelcome, signin:renderSignin, new:renderNew, workspace:renderWorkspace, 'paste-reply':renderPasteReply, merged:renderMerged, checklist:renderChecklist, radar:renderRadar, drift:renderDrift, history:renderHistory, settings:renderSettings, states:renderStates };
  (map[page]||render404)();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', route);
function go(p){ location.hash = '#/'+p; }
function applySettings(){
  document.body.classList.toggle('reduce-motion', !!state.settings.reduceMotion);
  document.documentElement.style.setProperty('--quote-size', (state.settings.quoteSize||17)+'px');
}

/* ============================== Shell ============================== */
function shell(content, active){
  const u = state.user||{ name:'Guest', role:'Demo', initials:'G' };
  const recents = state.requests.slice(0,3).map(r=>{
    const a = getAnalysis(r);
    const st = r.status==='agreed' ? `Agreed ${a.readiness}/9` : r.status==='ready' ? `Brief ready ${a.readiness}/9` : `Waiting ${a.readiness}/9`;
    return `<a class="recent-item ${r.id===state.currentId?'active':''}" href="#/workspace/request" data-open="${r.id}"><div class="rt">${esc(r.title)}</div><div class="rs">${st}</div></a>`;
  }).join('');
  return `<div class="mobile-bar"><span class="wordmark" style="padding:0">BriefReady</span><button class="icon-btn" id="menuBtn" aria-label="Menu">${icon('menu')}</button></div>
  <div class="shell">
    <aside class="sidebar" id="sidebar">
      <div class="wordmark">BriefReady</div>
      <button class="btn btn-primary" id="newReqBtn" style="justify-content:center;margin-bottom:.6rem">${icon('add')} New request</button>
      <a class="nav-item ${active==='new'?'active':''}" href="#/new">${icon('edit_note')} New request</a>
      <a class="nav-item ${active==='history'?'active':''}" href="#/history">${icon('history')} History</a>
      <a class="nav-item ${active==='radar'?'active':''}" href="#/radar">${icon('radar')} Radar</a>
      <a class="nav-item ${active==='settings'?'active':''}" href="#/settings">${icon('settings')} Settings</a>
      <div class="recent-label">Recent</div>${recents}
      <div class="user-foot" id="userFoot" title="Sign out"><div class="avatar">${initials(u.name)}</div><div style="min-width:0"><div style="font-weight:600;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(u.name)}</div><div class="small muted">${esc(u.role)}</div></div></div>
    </aside>
    <main class="main">${content}</main>
  </div>`;
}
function bindShell(){
  document.getElementById('menuBtn')?.addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
  document.getElementById('newReqBtn')?.addEventListener('click',()=>go('new'));
  document.getElementById('userFoot')?.addEventListener('click',()=>{ state.user=null; save(); go('welcome'); toast('Signed out'); });
  document.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',()=>{ state.currentId=el.dataset.open; save(); if(el.tagName!=='A'){ wsTab='request'; go('workspace/request'); } else { route(); } }));
}
function toast(msg, actionLabel, actionFn){
  document.querySelector('.toast')?.remove();
  const t=document.createElement('div'); t.className='toast';
  t.innerHTML = `${icon('check_circle')}<span>${esc(msg)}</span>` + (actionLabel?`<button id="toastAct">${esc(actionLabel)}</button>`:'');
  document.body.appendChild(t);
  if(actionLabel) t.querySelector('#toastAct').addEventListener('click',()=>{ actionFn&&actionFn(); t.remove(); });
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.remove(), 4200);
}
async function copyText(text, okMsg){
  try{ await navigator.clipboard.writeText(text); toast(okMsg||'Copied'); return true; }
  catch(e){
    try{ const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast(okMsg||'Copied'); return true; }
    catch(e2){ toast('Copy blocked — press and hold the text, then choose Copy'); return false; }
  }
}
function offlineBanner(){
  if(navigator.onLine) return '';
  return `<div class="banner-offline" style="margin-bottom:1rem">${icon('wifi_off')} You're offline. Analysis still works on this device.</div>`;
}
window.addEventListener('online',()=>{ toast('Back online'); route(); });
window.addEventListener('offline',()=>{ route(); });

/* ============================== 1+2 Welcome (Splash + Onboarding) ============================== */
const ONBOARD = [
  { title:'Quote what\'s confirmed', body:'Every confirmed detail comes with the client\'s exact words.', quote:'“Hi! We need a modern website for our bakery so customers can order cakes online.”', chip:'Confirmed · Line 1', chip2:'2 deliverables locked' },
  { title:'Flag what\'s unclear', body:'Vague words get a wavy underline — never silently guessed.', quote:'“modern”, “quickly”, “premium”, “flexible”, “ASAP”', chip:'Unclear · 6 flagged', chip2:'Wavy underline' },
  { title:'Ask before you start', body:'Missing essentials become questions, ordered by what blocks the work.', quote:'“What is the real deadline behind \'ASAP\'?”', chip:'Missing · 9 essentials', chip2:'Readiness check 2/9' },
];
function renderWelcome(){
  if(state.splashDone){ renderOnboarding(); return; }
  app.innerHTML = `<div class="splash" id="splash">
    <div class="logo-mark">${icon('edit_note')}</div>
    <h1>BriefReady</h1>
    <p class="muted" style="max-width:420px">Quote what's confirmed. Flag what's vague. Ask about what's missing.</p>
    <div class="dome" id="enterDome">${icon('keyboard_arrow_up')} Swipe up to enter</div>
    <p class="tiny muted">Tap or swipe up · Works offline · Nothing leaves this device</p>
  </div>`;
  const enter=()=>{ state.splashDone=true; save(); renderOnboarding(); };
  const el=document.getElementById('splash');
  el.addEventListener('click',enter);
  let y0=null;
  el.addEventListener('touchstart',e=>{ y0=e.touches[0].clientY; },{passive:true});
  el.addEventListener('touchend',e=>{ if(y0!==null && y0-e.changedTouches[0].clientY>40) enter(); },{passive:true});
  setTimeout(()=>{ document.getElementById('enterDome')?.scrollIntoView({behavior:'smooth',block:'center'}); }, 2000);
}
function renderOnboarding(){
  const i = state.onboardStep||0; const s = ONBOARD[i];
  const dots = ONBOARD.map((o,n)=>`<span class="step-dot ${n===i?'active':n<i?'done':''}"><span class="n">${n<i?'✓':n+1}</span> ${esc(o.title)}</span>${n<2?'<span class="muted">·</span>':''}`).join('');
  const previews = ONBOARD.filter((_,n)=>n!==i).map((o,n)=>`
    <div class="card" style="flex:1;min-width:260px">
      <div class="spread"><span class="tiny muted" style="letter-spacing:.08em">STEP ${ONBOARD.indexOf(o)+1} · ${esc(o.title.toUpperCase())}</span>${icon('help')}</div>
      <div class="row" style="margin:1rem 0;flex-wrap:wrap"><span class="chip chip-amber">${esc(o.chip)}</span></div>
      <p class="quote">${esc(o.quote)}</p>
    </div>`).join('');
  app.innerHTML = `<div style="max-width:1080px;margin:0 auto;padding:2.4rem 1.2rem 3rem">
    <div class="onboard-card">
      <div class="spread" style="padding:1rem 1.4rem;border-bottom:1px solid var(--hair)"><div class="step-dots">${dots}</div><button class="btn btn-ghost btn-sm" id="skipBtn">Skip</button></div>
      <div class="grid-2" style="padding:2rem;align-items:center">
        <div class="paper">
          <div class="spread" style="margin-bottom:1rem"><span class="chip chip-green">${icon('check_circle')} ${esc(s.chip)}</span><span class="chip chip-outline">${icon('lock')} ${esc(s.chip2)}</span></div>
          <p class="quote" style="font-size:20px">${esc(s.quote)}</p>
        </div>
        <div>
          <h2 style="font-size:38px;line-height:1.15">${esc(s.title)}</h2>
          <p class="muted" style="margin:.8rem 0 1.6rem">${esc(s.body)}</p>
          <hr class="hairline"/>
          <div class="spread"><span class="small muted">${i+1} of 3</span><div class="row">
            <button class="btn btn-ghost" id="backBtn" ${i===0?'disabled':''}>Back</button>
            <button class="btn btn-primary" id="nextBtn">${i===2?'Continue to sign in':'Next'} ${icon('arrow_forward')}</button>
          </div></div>
        </div>
      </div>
    </div>
    <div class="row" style="margin-top:1.2rem;align-items:stretch">${previews}</div>
  </div>`;
  document.getElementById('skipBtn').addEventListener('click',()=>go('signin'));
  document.getElementById('backBtn').addEventListener('click',()=>{ state.onboardStep=Math.max(0,i-1); save(); renderOnboarding(); });
  document.getElementById('nextBtn').addEventListener('click',()=>{ if(i<2){ state.onboardStep=i+1; save(); renderOnboarding(); } else go('signin'); });
}

/* ============================== 2b Sign in ============================== */
let selectedRole = 0, showPass = false;
function renderSignin(){
  const r = ROLES[selectedRole];
  app.innerHTML = `<div class="signin-wrap">
    <div class="signin-left">
      <div class="wordmark" style="padding:0">BriefReady</div>
      <h1 style="font-size:46px;line-height:1.15">Every confirmed detail comes with the client's exact words.</h1>
      <div class="card">
        <div class="spread"><span class="tiny muted" style="letter-spacing:.08em">BRIEF EXCERPT · Q3 BRAND REFRESH</span><span class="chip chip-outline" style="transform:rotate(-4deg)">DRAFT</span></div>
        <div class="spread" style="margin-top:1rem"><strong>Primary Packaging System</strong><span class="chip chip-blue">${icon('check_circle')} Confirmed</span></div>
        <p class="quote" style="margin:.4rem 0 1rem">“We need matte kraft boxes for the 250g and 500g tins, with debossed foil only on the lid.”</p>
        <hr class="hairline"/>
        <div class="spread"><strong>Launch Microsite Copy</strong><span class="chip chip-amber">${icon('warning')} Unclear</span></div>
        <p class="quote" style="margin:.4rem 0 0">“Our team might supply the origin stories, or maybe you can draft placeholders first?”</p>
      </div>
      <p class="small muted">Curated client clarity, preserved verbatim.</p>
    </div>
    <div class="signin-right">
      <div><h2 style="font-size:36px">Sign in by role</h2><p class="muted">Choose a demo account to autofill your details and open your dashboard.</p></div>
      <div><div class="small" style="font-weight:700;margin-bottom:.4rem">Demo account directory</div>
      <div>${ROLES.map((x,n)=>`<button class="role-row ${n===selectedRole?'selected':''}" data-role="${n}"><span><strong>${esc(x.role)}</strong> · ${esc(x.name)} (${esc(x.workspace)})</span>${n===selectedRole?`<span class="check">${icon('check')}</span>`:''}</button>`).join('')}</div></div>
      <div class="banner-info">${icon('info')}<span><strong>Dashboard focus:</strong> ${esc(r.focus)}</span></div>
      <div class="grid-2" style="gap:.9rem">
        <div class="field"><label>Role</label><input class="input" id="fRole" value="${esc(r.role)}"/></div>
        <div class="field"><label>Workspace</label><input class="input" id="fWs" value="${esc(r.workspace)}"/></div>
        <div class="field"><label>Full name</label><input class="input" id="fName" value="${esc(r.name)}"/></div>
        <div class="field"><label>Work email</label><input class="input" id="fEmail" type="email" value="${esc(r.email)}"/></div>
      </div>
      <div class="field"><label>Passcode</label>
        <div style="position:relative"><input class="input" id="fPass" type="${showPass?'text':'password'}" value="${esc(r.pass)}" style="padding-right:3rem"/>
        <button class="icon-btn" id="eyeBtn" style="position:absolute;right:.5rem;top:50%;transform:translateY(-50%);border:none;background:none">${icon(showPass?'visibility_off':'visibility')}</button></div>
      </div>
      <button class="btn btn-primary btn-lg" id="signInBtn" style="justify-content:center">Sign in &amp; open dashboard ${icon('arrow_forward')}</button>
      <p class="small muted" style="text-align:center">${icon('lock')} Demo credentials stay on this device.</p>
    </div>
  </div>`;
  document.querySelectorAll('[data-role]').forEach(b=>b.addEventListener('click',()=>{ selectedRole=+b.dataset.role; renderSignin(); }));
  document.getElementById('eyeBtn').addEventListener('click',()=>{ showPass=!showPass; renderSignin(); });
  document.getElementById('signInBtn').addEventListener('click',()=>{
    const email=document.getElementById('fEmail').value.trim();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ toast('Enter a valid work email'); document.getElementById('fEmail').focus(); return; }
    state.user={ name:document.getElementById('fName').value.trim()||r.name, role:document.getElementById('fRole').value.trim()||r.role, workspace:document.getElementById('fWs').value.trim(), email };
    state.currentId = state.requests[0]?.id||null; save(); go('new'); toast('Welcome, '+state.user.name.split(' ')[0]);
  });
}

/* ============================== 3 New request ============================== */
let newText = BAKERY_TEXT, analysing=false, newError='';
function renderNew(){
  const u=state.user; const hour=new Date().getHours(); const greet=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
  const len=newText.length; const over=len>20000;
  app.innerHTML = shell(`${offlineBanner()}
    <div class="page-head"><div><p class="small muted" style="font-weight:600">${greet}, ${esc((u?.name||'there').split(' ')[0])}</p>
    <h1 class="page-title">Paste the client's message</h1><p class="page-sub">Chat, email or notes. It all stays on this device.</p></div>
    <span class="chip chip-outline">${icon('flag')} 3 briefs awaiting visual direction</span></div>
    ${newError?`<div class="banner-error" style="margin-bottom:1rem" id="errBanner">${icon('error')}<span>${esc(newError)}</span><button class="btn btn-secondary btn-sm" style="margin-left:auto" onclick="document.getElementById('errBanner').remove()">Dismiss</button></div>`:''}
    <div class="grid-2" style="grid-template-columns:1.5fr 1fr;align-items:start">
      <div>
        <textarea class="input quote-input" id="newInput" maxlength="21000" placeholder="Paste the client's message here…">${esc(newText)}</textarea>
        <div class="spread" style="margin-top:.8rem">
          <span class="char-count ${over?'over':''}" id="charCount">${len.toLocaleString()} / 20,000</span>
          <div class="row" style="flex-wrap:wrap">
            <button class="btn btn-secondary btn-sm" id="pasteBtn">${icon('content_paste')} Paste from clipboard</button>
            <label class="btn btn-secondary btn-sm" style="margin:0">${icon('upload_file')} Upload .txt<input type="file" id="fileInput" accept=".txt,text/plain" class="hidden"/></label>
            <button class="btn btn-secondary btn-sm" id="clearBtn">Clear</button>
          </div>
        </div>
        ${over?`<div class="banner-error" style="margin-top:.8rem">${icon('error')}<span>Limit reached. Trim the message or split it into two requests.</span></div>`:''}
        <div style="margin-top:1rem"><button class="btn btn-primary btn-lg" id="analyseBtn" ${(!newText.trim()||over||analysing)?'disabled':''}>${analysing?'<span class="spinner"></span> Analysing…':'Analyse request '+icon('arrow_forward')}</button>
        ${!newText.trim()?'<p class="small muted" style="margin-top:.5rem">Paste a message to start.</p>':''}</div>
      </div>
      <div>
        <p style="font-weight:600;margin-bottom:.6rem">Try an example</p>
        <div class="stack">${SAMPLES.map(s=>`<button class="sample-card" data-sample="${s.id}">
          <div class="spread"><span class="row"><span style="color:var(--primary)">${icon(s.icon)}</span><strong>${esc(s.title)}</strong></span><span class="chip chip-peach">${esc(s.tag)}</span></div>
          <p class="small muted" style="margin:.4rem 0 0">${esc(s.desc)}</p></button>`).join('')}
        </div>
      </div>
    </div>
    <hr class="hairline" style="margin:2rem 0"/>
    <h3 style="font-size:20px;margin-bottom:.8rem">Continue where you left off</h3>
    <div class="grid-2">${state.requests.slice(0,2).map(r=>{ const a=getAnalysis(r); return `<button class="card" style="text-align:left;cursor:pointer" data-open="${r.id}">
      <div class="spread"><strong>${esc(r.title)}</strong><span class="chip ${r.status==='agreed'?'chip-green':'chip-blue'}">${icon(r.status==='agreed'?'verified':'check_circle')} ${r.status==='agreed'?'Agreed':'Brief ready'} ${a.readiness}/9</span></div>
      <p class="small muted" style="margin:.4rem 0 0">${esc(r.raw.slice(0,52))}… · Updated ${timeAgo(r.createdAt)}</p></button>`; }).join('')||'<p class="muted">No saved requests yet.</p>'}</div>
  `,'new');
  bindShell();
  const ta=document.getElementById('newInput');
  ta.addEventListener('input',()=>{ newText=ta.value; newError=''; const c=document.getElementById('charCount'); c.textContent=newText.length.toLocaleString()+' / 20,000'; c.classList.toggle('over',newText.length>20000); document.getElementById('analyseBtn').disabled=!newText.trim()||newText.length>20000||analysing; });
  document.querySelectorAll('[data-sample]').forEach(b=>b.addEventListener('click',()=>{ newText=SAMPLES.find(s=>s.id===b.dataset.sample).text; renderNew(); }));
  document.getElementById('clearBtn').addEventListener('click',()=>{ newText=''; renderNew(); });
  document.getElementById('pasteBtn').addEventListener('click',async()=>{
    try{ newText=await navigator.clipboard.readText(); renderNew(); toast('Pasted from clipboard'); }
    catch(e){ toast('Clipboard blocked — press and hold the box, then choose Paste'); ta.focus(); }
  });
  document.getElementById('fileInput').addEventListener('change',e=>{
    const f=e.target.files[0]; if(!f) return;
    const rd=new FileReader(); rd.onload=()=>{ newText=String(rd.result||''); renderNew(); toast('Loaded '+f.name); }; rd.readAsText(f);
  });
  document.getElementById('analyseBtn').addEventListener('click',()=>{
    if(!newText.trim()) return;
    analysing=true; renderNew();
    setTimeout(()=>{
      analysing=false;
      const title=guessTitle(newText);
      const req={ id:uid(), title, raw:newText.trim(), createdAt:Date.now(), status:'waiting', readiness:0, analysis:null, merged:false, conflict:null, bookmarks:[], addedQuestions:[], briefEdits:{}, checklist:null, drift:{}, included:{}, undoStack:[], redoStack:[] };
      req.analysis=getAnalysis(req); req.readiness=req.analysis.readiness;
      state.requests.unshift(req); state.currentId=req.id; save(); go('workspace/request');
    }, state.settings.reduceMotion?60:900);
  });
}
function guessTitle(t){
  const l=t.toLowerCase();
  if(l.includes('bakery')||l.includes('cake')) return 'Bakery website';
  if(l.includes('logo')) return 'Logo refresh';
  if(l.includes('poster')) return 'Saturday market poster';
  if(l.includes('skincare')||l.includes('shopify')) return 'Skincare store';
  if(l.includes('dental')||l.includes('hygienist')) return 'Dental clinic booking';
  if(l.includes('coffee')||l.includes('roaster')) return 'Coffee roaster packaging';
  const m=t.match(/\b(website|logo|poster|packaging|store|app|booking|identity)\b/i);
  return m ? m[0][0].toUpperCase()+m[0].slice(1).toLowerCase()+' request' : 'New request';
}
function timeAgo(ts){ const s=(Date.now()-ts)/1000; if(s<3600) return 'just now'; if(s<86400) return Math.floor(s/3600)+' hours ago'; const d=Math.floor(s/86400); return d===1?'Yesterday':d+' days ago'; }

/* ============================== Workspace (Request/Findings/Questions/Brief) ============================== */
let wsTab='request', findingsFilter='all', questionsFilter='all', showMoreQ=false, inspector=null, readinessOpen=false, exportOpen=false, briefBullet=false, editingPill=null;
function wsHead(req, tab){
  const a=getAnalysis(req);
  const tabs=[['request','Request'],['findings','Findings'],['questions','Questions'],['brief','Brief']];
  return `<div class="page-head" style="margin-bottom:.6rem">
    <div class="row"><button class="icon-btn" id="backBtn" aria-label="Back">${icon('arrow_back')}</button>
    <h1 class="page-title">${esc(req.title)}</h1>
    <button class="chip chip-outline" id="readyPill" title="Open readiness">${icon('schedule')} Ready ${a.readiness}/9</button></div>
    <button class="btn btn-secondary" id="exportBtn">${icon('ios_share')} Export</button></div>
  <div class="tabs">${tabs.map(([id,label])=>`<button class="tab ${tab===id?'active':''}" data-tab="${id}">${label}</button>`).join('')}</div>`;
}
function bindWs(req){
  document.getElementById('backBtn').addEventListener('click',()=>go('new'));
  document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{ wsTab=b.dataset.tab; go('workspace/'+wsTab); }));
  document.getElementById('readyPill').addEventListener('click',()=>{ readinessOpen=true; renderWorkspace(); });
  document.getElementById('exportBtn').addEventListener('click',()=>{ exportOpen=true; renderWorkspace(); });
}
function renderWorkspace(){
  const req=current(); if(!req){ go('new'); return; }
  const a=getAnalysis(req);
  const tab=(location.hash.split('/')[2]||wsTab||'request'); wsTab=tab;
  let body='';
  if(tab==='request') body=wsRequest(req,a);
  else if(tab==='findings') body=wsFindings(req,a);
  else if(tab==='questions') body=wsQuestions(req,a);
  else if(tab==='brief') body=wsBrief(req,a);
  app.innerHTML = shell(`${offlineBanner()}${wsHead(req,tab)}${body}`,'new');
  bindShell(); bindWs(req);
  if(tab==='request') bindRequestTab(req,a);
  if(tab==='findings') bindFindingsTab(req,a);
  if(tab==='questions') bindQuestionsTab(req,a);
  if(tab==='brief') bindBriefTab(req,a);
  if(readinessOpen) renderReadinessDrawer(req,a);
  if(exportOpen) renderExportModal(req);
  if(inspector) renderInspector(req,a);
}
function annotatedHTML(req,a){
  // Build annotated lines: highlight vague words + confirmed phrases, append missing pills
  const lines = req.raw.split(/\n+/).filter(Boolean);
  const confirmedPhrases = [];
  if(/modern website for our bakery/i.test(req.raw)) confirmedPhrases.push('modern website for our bakery');
  if(/order cakes online/i.test(req.raw)) confirmedPhrases.push('order cakes online');
  if(/order cakes online/i.test(req.raw)) confirmedPhrases.push('order');
  const vagueSet = new Set(a.vague.map(v=>v.lower));
  const missingPills = a.dims.filter(d=>d.status==='missing').slice(0,3).map(d=>`<span class="hl-missing" data-missing="${d.id}">${icon('cancel')} ${d.id==='deliverables'?'Page count':d.id==='timeline'?'Timeline':d.id==='budget'?'Budget':d.label}</span>`).join('');
  const html = lines.map((line,li)=>{
    let out = esc(line);
    // highlight vague words (case-insensitive, word boundary) — operate on escaped text carefully
    for(const v of [...vagueSet]){
      const re = new RegExp('\\b('+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')\\b','gi');
      out = out.replace(re, (m)=>`<span class="hl hl-unclear" data-vague="${esc(v)}" data-reason="${esc(VAGUE_REASON[v]||'Vague wording needs a concrete answer.')}">${esc(m)}</span>`);
    }
    for(const p of confirmedPhrases){
      const re = new RegExp('('+p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');
      out = out.replace(re, (m)=> m.includes('hl-')? m : `<span class="hl hl-confirmed" data-confirmed="${esc(p)}">${esc(m)}</span>`);
    }
    return `<div class="ln"><span class="no">${li+1}</span><span>${out}${li===lines.length-1?missingPills:''}</span></div>`;
  }).join('');
  return `<div class="annotated">${html}</div>`;
}
function wsRequest(req,a){
  const c=a.dims.filter(d=>d.status==='confirmed').length, u=a.vague.length, m=a.dims.filter(d=>d.status==='missing').length;
  const pct=Math.round(a.readiness/9*100);
  const circ = 2*Math.PI*26;
  return `<div class="row" style="margin-bottom:1rem;flex-wrap:wrap">
    <span class="chip chip-green">${icon('check_circle')} Confirmed ${c}</span>
    <span class="chip chip-amber">${icon('warning')} Unclear ${u}</span>
    <span class="chip chip-red">${icon('cancel')} Missing ${m}</span>
    <span class="small muted" style="margin-left:auto">Tap any highlighted word for its inspector</span></div>
  <div class="grid-2" style="grid-template-columns:1.7fr 1fr;align-items:start">
    <div class="paper">${annotatedHTML(req,a)}</div>
    <div class="card">
      <div class="row"><div class="arc-wrap"><svg width="120" height="120"><circle cx="60" cy="60" r="52" fill="none" stroke="#F1E6DE" stroke-width="9"/><circle cx="60" cy="60" r="52" fill="none" stroke="#882907" stroke-width="9" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ*(1-a.readiness/9)}"/></svg><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Bodoni Moda';font-size:26px">${a.readiness}<span class="muted" style="font-size:16px">/9</span></div></div>
      <div><strong>Brief readiness</strong><p class="small muted" style="margin:.2rem 0 0">${a.readiness} of 9 essentials confirmed</p></div></div>
      <hr class="hairline"/>
      <div class="kv"><span class="row">${icon('check_circle')} Confirmed</span><strong>${c}</strong></div>
      <div class="kv"><span class="row">${icon('warning')} Unclear</span><strong>${u}</strong></div>
      <div class="kv"><span class="row">${icon('cancel')} Missing</span><strong>${m}</strong></div>
      <button class="btn btn-ghost" id="seeAllBtn" style="color:var(--primary-dark);font-weight:700;padding-left:0">See all 9 essentials ${icon('arrow_forward')}</button>
    </div>
  </div>`;
}
function bindRequestTab(req,a){
  document.getElementById('seeAllBtn')?.addEventListener('click',()=>{ readinessOpen=true; renderWorkspace(); });
  document.querySelectorAll('.hl-unclear,.hl-confirmed,.hl-missing').forEach(el=>el.addEventListener('click',()=>{
    const vague=el.dataset.vague, conf=el.dataset.confirmed, miss=el.dataset.missing;
    if(vague) inspector={ kind:'unclear', word:el.textContent, reason:el.dataset.reason||VAGUE_REASON[vague]||'Vague wording needs a concrete answer.', dim:relatedDim(vague) };
    else if(conf) inspector={ kind:'confirmed', word:el.textContent, reason:'Confirmed from the client\'s exact words. Locked to the brief.', dim:'deliverables' };
    else inspector={ kind:'missing', word:el.textContent.trim(), reason:'This essential was not mentioned. Add a question to ask the client.', dim:miss };
    renderInspector(req,a);
  }));
}
function renderInspector(req,a){
  document.querySelector('.sheet')?.remove();
  const s=document.createElement('div'); s.className='sheet';
  const chip = inspector.kind==='unclear'?`<span class="chip chip-amber">${icon('warning')} Unclear</span>`:inspector.kind==='confirmed'?`<span class="chip chip-green">${icon('check_circle')} Confirmed</span>`:`<span class="chip chip-red">${icon('cancel')} Missing</span>`;
  s.innerHTML=`<div class="spread"><div class="row">${chip}<span class="small muted">${esc(dimLabel(inspector.dim))}</span></div><button class="icon-btn" id="inspX">${icon('close')}</button></div>
    <p class="small muted" style="margin:.7rem 0 .2rem">Suggested question</p>
    <p style="font-size:17px;font-weight:600;margin:0 0 .4rem">${esc(suggestedQuestion(inspector))}</p>
    <p class="small muted">${esc(inspector.reason)}</p>
    <div class="spread" style="margin-top:1rem"><button class="btn btn-ghost" id="inspDismiss">Dismiss</button><button class="btn btn-primary" id="inspAdd">${icon('add')} Add to questions</button></div>`;
  document.body.appendChild(s);
  s.querySelector('#inspX').addEventListener('click',()=>{ inspector=null; s.remove(); });
  s.querySelector('#inspDismiss').addEventListener('click',()=>{ inspector=null; s.remove(); });
  s.querySelector('#inspAdd').addEventListener('click',()=>{
    const q=suggestedQuestion(inspector);
    if(!req.addedQuestions.includes(q)) req.addedQuestions.push(q);
    save(); inspector=null; s.remove(); toast('Added to questions');
  });
}
function suggestedQuestion(ins){
  if(ins.kind==='confirmed') return 'Keep this confirmed detail as-is?';
  if(ins.dim==='timeline') return 'What is the real deadline?';
  if(ins.dim==='budget') return 'What is your budget range?';
  if(ins.dim==='look') return 'Can you share 2 examples whose look you admire?';
  if(ins.dim==='deliverables') return 'How many pages or screens should this have?';
  return QUESTION_BANK[ins.dim]?.q || 'Can you clarify this point?';
}
function renderReadinessDrawer(req,a){
  document.querySelector('.drawer-wrap')?.remove();
  const pct=Math.round(a.readiness/9*100);
  const c=a.dims.filter(d=>d.status==='confirmed').length, u=a.dims.filter(d=>d.status==='unclear').length, m=a.dims.filter(d=>d.status==='missing').length;
  const w=document.createElement('div'); w.className='drawer-wrap';
  w.innerHTML=`<div class="drawer">
    <div class="drawer-head"><h3 style="font-size:24px">Brief readiness</h3><button class="icon-btn" id="rdX">${icon('close')}</button></div>
    <div class="drawer-body">
      <div class="readiness-circle"><span class="pct">${pct}%</span><span class="small muted">Ready</span></div>
      <p style="text-align:center" class="small muted">${a.readiness}/9 essentials confirmed</p>
      <div class="row" style="justify-content:center;margin-bottom:1rem"><span class="chip chip-green">${c} Confirmed</span><span class="chip chip-amber">${u} Unclear</span><span class="chip chip-red">${m} Missing</span></div>
      ${a.dims.map(d=>`<div class="essential" data-dim="${d.id}">
        ${d.status==='confirmed'?icon('check_circle'):d.status==='unclear'?icon('warning'):icon('cancel')}
        <div class="grow"><div style="font-weight:600">${esc(d.label)}</div><div class="small" style="color:${d.status==='confirmed'?'var(--green-tx)':d.status==='unclear'?'var(--amber-tx)':'var(--red-tx)'}">${d.status==='confirmed'?'Confirmed':d.status==='unclear'?'Unclear: “'+esc(d.note||'')+'”':'Missing'}</div></div>${icon('chevron_right')}</div>`).join('')}
    </div>
    <div class="drawer-foot"><button class="btn btn-primary btn-lg" id="rdGo" style="width:100%;justify-content:center">Turn gaps into questions</button></div>
  </div>`;
  document.body.appendChild(w);
  w.addEventListener('click',e=>{ if(e.target===w){ readinessOpen=false; w.remove(); } });
  w.querySelector('#rdX').addEventListener('click',()=>{ readinessOpen=false; w.remove(); });
  w.querySelector('#rdGo').addEventListener('click',()=>{ readinessOpen=false; wsTab='questions'; go('workspace/questions'); });
  w.querySelectorAll('.essential').forEach(el=>el.addEventListener('click',()=>{ wsTab='findings'; findingsFilter='all'; readinessOpen=false; go('workspace/findings'); }));
}
function wsFindings(req,a){
  const c=a.findings.filter(f=>f.kind==='confirmed').length, u=a.findings.filter(f=>f.kind==='unclear').length, m=a.findings.filter(f=>f.kind==='missing').length;
  const list=a.findings.filter(f=>findingsFilter==='all'||f.kind===findingsFilter);
  const chipFor=k=>k==='confirmed'?`<span class="chip chip-green">${icon('check_circle')} Confirmed</span>`:k==='unclear'?`<span class="chip chip-amber">${icon('warning')} Unclear</span>`:`<span class="chip chip-red">${icon('cancel')} Missing</span>`;
  return `<div class="grid-3" style="margin-bottom:1.2rem">
    <div class="card">${chipFor('confirmed')}<div class="stat-num" style="margin-top:.6rem">${c}</div></div>
    <div class="card">${chipFor('unclear')}<div class="stat-num" style="margin-top:.6rem">${u}</div></div>
    <div class="card">${chipFor('missing')}<div class="stat-num" style="margin-top:.6rem">${m}</div></div></div>
  <p class="muted">${a.findings.length} markup findings. Tap a category or filter below.</p>
  <div class="row" style="margin:.8rem 0 1.2rem;flex-wrap:wrap">${['all','confirmed','unclear','missing'].map(f=>`<button class="chip chip-btn ${findingsFilter===f?'active':''}" data-ff="${f}" style="padding:.5rem 1.1rem;font-size:13.5px">${f==='all'?'All':f[0].toUpperCase()+f.slice(1)}</button>`).join('')}</div>
  <div class="stack">${list.map((f,i)=>`<div class="card finding-card">
    <div style="flex:1;min-width:0">
      <div class="row" style="flex-wrap:wrap"><h3 style="font-size:24px">${esc(f.title)}</h3>${chipFor(f.kind)}<span class="small muted">${esc(f.meta||'')}</span></div>
      <p class="quote" style="margin:.5rem 0 0">❝ ${esc(f.quote)} ❞</p>
      ${f.reason?`<p class="small muted" style="margin:.3rem 0 0">${esc(f.reason)}</p>`:''}
    </div>
    ${f.kind==='confirmed'
      ? `<button class="icon-btn bookmark-btn" data-bm="${i}" aria-label="Bookmark">${icon(req.bookmarks.includes(f.title+f.quote)?'bookmark':'bookmark')}</button>`
      : `<button class="btn btn-secondary btn-sm bookmark-btn" data-addq="${esc(f.title)}">+ Add question</button>`}
  </div>`).join('')||'<div class="empty">'+icon('search_off')+'<p>No findings in this category.</p></div>'}</div>`;
}
function bindFindingsTab(req,a){
  document.querySelectorAll('[data-ff]').forEach(b=>b.addEventListener('click',()=>{ findingsFilter=b.dataset.ff; renderWorkspace(); }));
  document.querySelectorAll('[data-bm]').forEach(b=>b.addEventListener('click',()=>{
    const list=a.findings.filter(f=>findingsFilter==='all'||f.kind===findingsFilter);
    const f=list[+b.dataset.bm]; const key=f.title+f.quote;
    req.bookmarks = req.bookmarks.includes(key)? req.bookmarks.filter(k=>k!==key) : [...req.bookmarks,key];
    save(); renderWorkspace(); toast(req.bookmarks.includes(key)?'Bookmarked':'Bookmark removed');
  }));
  document.querySelectorAll('[data-addq]').forEach(b=>b.addEventListener('click',()=>{
    const q=QUESTION_BANK[relatedDimFromTitle(b.dataset.addq)]?.q || 'Can you clarify: '+b.dataset.addq+'?';
    if(!req.addedQuestions.includes(q)) req.addedQuestions.push(q);
    save(); toast('Added to questions');
  }));
}
function relatedDimFromTitle(t){ const l=t.toLowerCase(); if(l.includes('timeline')||l.includes('deadline')||l.includes('date')) return 'timeline'; if(l.includes('budget')) return 'budget'; if(l.includes('look')||l.includes('visual')||l.includes('feel')) return 'look'; if(l.includes('hosting')||l.includes('platform')) return 'hosting'; if(l.includes('audience')||l.includes('target')) return 'audience'; if(l.includes('content')||l.includes('photo')||l.includes('copy')) return 'content'; if(l.includes('sign')) return 'signoff'; return 'deliverables'; }
function allQuestions(req,a){
  const base=a.questions.map(q=>({ ...q }));
  req.addedQuestions.forEach(q=>{ if(!base.some(x=>x.q===q)) base.push({ dim:'deliverables', q, p:'P2', blocks:'Aligns effort', quote:'“added”' }); });
  return base;
}
function wsQuestions(req,a){
  const qs=allQuestions(req,a);
  const list=qs.filter(q=>questionsFilter==='all'||q.p===questionsFilter);
  const shown=showMoreQ?list:list.slice(0,4);
  const included=qs.filter(q=>req.included[q.q]);
  const preview=`Hi there — thanks for sending over the ${req.title.toLowerCase()} notes. Before we map out the build, could you clarify a few quick points?\n\n`+(included.length?included:qs.slice(0,4)).map((q,i)=>`${i+1}. ${q.q}`).join('\n');
  return `<h2 style="font-size:30px">${qs.length} questions for the client</h2><p class="muted">Ordered by what blocks the work first</p>
  <div class="row" style="margin:.9rem 0 1.2rem;flex-wrap:wrap">${['all','P1','P2','P3'].map(f=>`<button class="chip chip-btn ${questionsFilter===f?'active':''}" data-qf="${f}" style="padding:.45rem 1.05rem">${f==='all'?'All':f}</button>`).join('')}</div>
  <div class="grid-2" style="grid-template-columns:1.6fr 1fr;align-items:start">
    <div class="stack">
      ${shown.map((q,i)=>`<div class="card">
        <div class="spread"><div class="row"><span class="serif" style="font-size:22px;color:var(--muted)">${i+1}.</span><strong style="font-size:16px">${esc(q.q)}</strong></div><span class="chip pill-${q.p.toLowerCase()}">${q.p}</span></div>
        <div class="paper" style="padding:.7rem 1rem;margin-top:.7rem"><span class="quote">❝ ${esc(q.quote)} ❞</span></div>
        <div class="spread" style="margin-top:.7rem"><span class="chip chip-outline">${icon(q.p==='P1'?'lock':q.p==='P2'?'scale':'palette')} ${esc(q.blocks)}</span>
        <label class="row small" style="cursor:pointer"><input type="checkbox" class="checkbox" data-inc="${esc(q.q)}" ${req.included[q.q]?'checked':''}/> Include</label></div>
      </div>`).join('')}
      ${list.length>4?`<button class="btn btn-secondary" id="moreQ" style="align-self:center">${icon(showMoreQ?'expand_less':'expand_more')} ${showMoreQ?'Show less':'+'+(list.length-4)+' more'}</button>`:''}
    </div>
    <div class="stack">
      <div class="card"><div class="spread"><h3 style="font-size:24px">Send to client</h3>${icon('send')}</div>
        <div class="paper" style="padding:1rem;margin-top:.8rem;white-space:pre-line" ><span class="quote" style="font-size:14px">${esc(preview)}</span></div>
        <button class="btn btn-primary" id="copyAll" style="width:100%;justify-content:center;margin-top:.9rem">${icon('content_copy')} Copy all questions</button>
        <div class="grid-2" style="gap:.6rem;margin-top:.6rem">
          <button class="btn btn-secondary btn-sm" id="copyChat">${icon('chat')} Copy for chat</button>
          <button class="btn btn-secondary btn-sm" id="copyEmail">${icon('mail')} Copy for email</button>
        </div></div>
      <div class="card"><strong>Got the answers?</strong><p class="small muted">Paste the client's reply to update the brief.</p>
        <button class="btn btn-secondary" id="pasteReplyBtn" style="width:100%;justify-content:center">${icon('content_paste')} Paste reply</button></div>
    </div>
  </div>`;
}
function bindQuestionsTab(req,a){
  document.querySelectorAll('[data-qf]').forEach(b=>b.addEventListener('click',()=>{ questionsFilter=b.dataset.qf; showMoreQ=false; renderWorkspace(); }));
  document.getElementById('moreQ')?.addEventListener('click',()=>{ showMoreQ=!showMoreQ; renderWorkspace(); });
  document.querySelectorAll('[data-inc]').forEach(c=>c.addEventListener('change',()=>{ req.included[c.dataset.inc]=c.checked; save(); renderWorkspace(); }));
  const qs=allQuestions(req,a);
  const text=qs.map((q,i)=>`${i+1}. ${q.q}`).join('\n');
  document.getElementById('copyAll').addEventListener('click',()=>copyText(text, qs.length+' questions copied'));
  document.getElementById('copyChat').addEventListener('click',()=>copyText(text,'Copied for chat'));
  document.getElementById('copyEmail').addEventListener('click',()=>copyText('Subject: Quick questions on your brief\n\n'+text,'Copied for email'));
  document.getElementById('pasteReplyBtn').addEventListener('click',()=>go('paste-reply'));
}
function wsBrief(req,a){
  const b=briefModel(req);
  const stamp=a.readiness>=9?'AGREED':a.readiness>=8?a.readiness+'/9 READY':'DRAFT';
  const pill=(id,label)=> editingPill===id
    ? `<span class="row"><input class="input" id="pillInput" value="${esc(b[id])}" style="width:280px;padding:.4rem .8rem"/><button class="btn btn-primary btn-sm" id="pillSave">Save</button><button class="btn btn-ghost btn-sm" id="pillCancel">Cancel</button></span>`
    : `<button class="edit-pill" data-pill="${id}">${esc(b[id])} ${icon('edit')}</button>`;
  const deliverables = briefBullet
    ? `<ul style="margin:.3rem 0 0;padding-left:1.2rem"><li>${icon('check_circle')} Bakery website <span class="quote muted">“modern website for our bakery”</span></li><li>${icon('check_circle')} Online cake ordering <span class="quote muted">“order cakes online”</span></li></ul>`
    : `<p style="margin:.3rem 0">${icon('check_circle')} Bakery website <span class="quote muted">“modern website for our bakery”</span></p><p style="margin:.3rem 0">${icon('check_circle')} Online cake ordering <span class="quote muted">“order cakes online”</span></p>`;
  return `<div class="card row" style="margin-bottom:1.2rem;flex-wrap:wrap">
    <button class="icon-btn" id="undoBtn" ${!req.undoStack.length?'disabled style="opacity:.4"':''} aria-label="Undo">${icon('undo')}</button>
    <button class="icon-btn" id="redoBtn" ${!req.redoStack.length?'disabled style="opacity:.4"':''} aria-label="Redo">${icon('redo')}</button>
    <span style="width:1px;height:24px;background:var(--hair)"></span>
    <button class="icon-btn" id="bulletBtn" aria-label="Toggle bullets">${icon(briefBullet?'format_list_bulleted':'notes')}</button>
    <button class="icon-btn" id="paraBtn" aria-label="Toggle paragraphs">${icon('format_align_left')}</button>
    <span class="small muted">Click any pill to edit</span>
    <button class="btn btn-primary" id="briefExport" style="margin-left:auto">Export</button></div>
  <div class="grid-2" style="grid-template-columns:1.9fr 1fr;align-items:start">
    <div class="paper" style="padding:2.2rem 2.4rem">
      <span class="stamp">${stamp}</span>
      <h2 style="font-size:34px">Project brief: ${esc(req.title)}</h2><hr class="hairline"/>
      <p class="small" style="font-weight:700;margin-bottom:.2rem">Overview</p><p style="margin:.2rem 0 1.1rem">${pill('overview','Overview')}</p>
      <p class="small" style="font-weight:700;margin-bottom:.2rem">Target audience</p><p style="margin:.2rem 0 1.1rem">${pill('audience','Audience')}</p>
      <p class="small" style="font-weight:700;margin-bottom:.2rem">Deliverables</p>${deliverables}
      <button class="btn btn-ghost btn-sm" id="toChecklist" style="color:var(--primary-dark);font-weight:700;padding-left:0;margin:.3rem 0 1.1rem">${icon('checklist')} Open deliverables checklist ${icon('arrow_forward')}</button>
      <p class="small" style="font-weight:700;margin-bottom:.2rem">Timeline</p><p style="margin:.2rem 0 1.1rem">${pill('timeline','Timeline')}</p>
      <p class="small" style="font-weight:700;margin-bottom:.2rem">Budget</p><p style="margin:.2rem 0 1.1rem">${pill('budget','Budget')}</p>
      <p class="small" style="font-weight:700;margin-bottom:.2rem">Responsibilities</p>
      <p style="margin:.2rem 0">Hosting and final sign-off owner: ${pill('signoff','Sign-off')}</p>
    </div>
    <div class="stack">
      <div class="card"><strong>Outline</strong><div style="margin-top:.5rem">${['Overview','Target audience','Deliverables','Timeline','Budget','Responsibilities'].map(s=>`<a class="outline-link" href="#/workspace/brief">${s}</a>`).join('')}</div></div>
      <div class="card"><p class="small muted" style="margin:0">Readiness</p><div class="stat-num">${a.readiness}<span class="muted" style="font-size:28px">/9</span></div></div>
    </div>
  </div>`;
}
function bindBriefTab(req,a){
  document.getElementById('toChecklist').addEventListener('click',()=>go('checklist'));
  document.getElementById('briefExport').addEventListener('click',()=>{ exportOpen=true; renderWorkspace(); });
  document.getElementById('bulletBtn').addEventListener('click',()=>{ briefBullet=true; renderWorkspace(); });
  document.getElementById('paraBtn').addEventListener('click',()=>{ briefBullet=false; renderWorkspace(); });
  document.getElementById('undoBtn')?.addEventListener('click',()=>{
    const prev=req.undoStack.pop(); if(!prev) return;
    req.redoStack.push({ ...req.briefEdits }); req.briefEdits=prev; save(); renderWorkspace(); toast('Undone');
  });
  document.getElementById('redoBtn')?.addEventListener('click',()=>{
    const nxt=req.redoStack.pop(); if(!nxt) return;
    req.undoStack.push({ ...req.briefEdits }); req.briefEdits=nxt; save(); renderWorkspace(); toast('Redone');
  });
  document.querySelectorAll('[data-pill]').forEach(p=>p.addEventListener('click',()=>{ editingPill=p.dataset.pill; renderWorkspace(); document.getElementById('pillInput')?.focus(); }));
  document.getElementById('pillSave')?.addEventListener('click',()=>{
    const v=document.getElementById('pillInput').value.trim(); if(!v) return;
    req.undoStack.push({ ...req.briefEdits }); req.redoStack=[];
    req.briefEdits[editingPill]=v; editingPill=null; save(); renderWorkspace(); toast('Saved');
  });
  document.getElementById('pillCancel')?.addEventListener('click',()=>{ editingPill=null; renderWorkspace(); });
}

/* ============================== 8 Paste reply / 9 Merged ============================== */
let replyText=CLIENT_REPLY;
function renderPasteReply(){
  const req=current(); if(!req){ go('new'); return; }
  const qs=allQuestions(req,getAnalysis(req));
  app.innerHTML=shell(`${offlineBanner()}
    <div class="page-head"><div class="row"><button class="icon-btn" id="backBtn">${icon('arrow_back')}</button><h1 class="page-title">Paste the client's reply</h1></div>
    <span class="chip chip-outline">${icon('format_list_numbered')} ${qs.length} questions</span></div>
    <div class="grid-2" style="grid-template-columns:1fr 1.3fr;align-items:start">
      <div class="card"><div class="spread"><strong>Questions you sent</strong><span class="small muted">${esc(req.title)}</span></div><hr class="hairline"/>
      ${qs.map((q,i)=>`<div class="kv"><span><span class="muted">${i+1}.</span> ${esc(q.q)}</span><span class="chip pill-${q.p.toLowerCase()}">${q.p}</span></div>`).join('')}</div>
      <div>
        <textarea class="input quote-input" id="replyInput" style="min-height:280px">${esc(replyText)}</textarea>
        <div class="spread" style="margin-top:.7rem"><span class="char-count" id="replyCount">${replyText.length.toLocaleString()} / 20,000</span>
        <button class="btn btn-primary btn-lg" id="mergeBtn">Merge answers</button></div>
        <p class="small muted" style="margin-top:.6rem">${icon('lock')} Nothing is overwritten without asking you.</p>
      </div>
    </div>`,'new');
  bindShell();
  document.getElementById('backBtn').addEventListener('click',()=>go('workspace/questions'));
  const ta=document.getElementById('replyInput');
  ta.addEventListener('input',()=>{ replyText=ta.value; document.getElementById('replyCount').textContent=replyText.length.toLocaleString()+' / 20,000'; });
  document.getElementById('mergeBtn').addEventListener('click',()=>{
    if(!replyText.trim()){ toast('Paste the client reply first'); return; }
    mergeReply(req, replyText); go('merged');
  });
}
function renderMerged(){
  const req=current(); if(!req){ go('new'); return; }
  const a=getAnalysis(req);
  const before=req.merged?2:a.readiness;
  const confirmedRows=[
    ['Pages','To be confirmed','5 pages: home, menu, order, about, contact'],
    ['Budget','Flexible','£2,500–£3,000'],
    ['Audience and goal','To be confirmed','local families and wedding cake buyers'],
    ['Look and feel','Modern, premium','clean serif menus like Tartine Bakery'],
  ];
  app.innerHTML=shell(`${offlineBanner()}
    <div class="page-head"><div class="row"><button class="icon-btn" id="backBtn">${icon('arrow_back')}</button>
    <h1 class="page-title">Reply merged <span class="serif">${before}/9 → ${a.readiness}/9</span></h1>
    <span class="chip chip-green">${icon('check_circle')} +${Math.max(0,a.readiness-before)} confirmed</span></div>
    <button class="btn btn-secondary" id="openBriefBtn">Open brief</button></div>
    <h3 style="font-size:24px;margin-bottom:.8rem">Now confirmed</h3>
    <div class="card" style="margin-bottom:1.6rem">${confirmedRows.map(([k,oldV,newV])=>`<div class="kv" style="align-items:flex-start"><span><strong>${k}</strong> · <s class="muted">${oldV}</s> → <span class="chip chip-green">${icon('check_circle')} Confirmed</span><br/><span class="quote">‘${newV}’</span></span></div>`).join('')}</div>
    <h3 style="font-size:24px;margin-bottom:.8rem">Needs your decision</h3>
    <div class="card" style="margin-bottom:1.6rem">
      <span class="chip chip-amber">${icon('warning')} Timeline · Conflict</span>
      <p style="margin:.8rem 0">The first message says ‘ASAP’, the reply says ‘20 December’.</p>
      <div class="decision-btns">
        <button class="btn btn-secondary" id="keepOrig">Keep original</button>
        <button class="btn btn-primary" id="useReply">Use 20 Dec</button>
      </div>
      <p class="small muted" style="margin-top:.7rem">Conflicts are never overwritten.</p>
      <p id="conflictMsg" class="small" style="font-weight:700;color:var(--green-tx)"></p>
    </div>
    <h3 style="font-size:24px;margin-bottom:.8rem">Still missing</h3>
    <div class="card" style="margin-bottom:1.6rem"><div class="spread"><span><strong>Hosting and platform</strong> · <span class="muted">To be confirmed</span> <span class="chip chip-red">${icon('cancel')} Missing</span></span>
    <button class="btn btn-secondary btn-sm" id="addHostQ">${icon('add')} Add question</button></div></div>
    <button class="btn btn-primary btn-lg" id="viewBrief">View updated brief</button>`,'new');
  bindShell();
  document.getElementById('backBtn').addEventListener('click',()=>go('workspace/questions'));
  document.getElementById('openBriefBtn').addEventListener('click',()=>{ wsTab='brief'; go('workspace/brief'); });
  document.getElementById('viewBrief').addEventListener('click',()=>{ wsTab='brief'; go('workspace/brief'); });
  const resolve=(choice)=>{
    if(req.conflict) req.conflict.resolved=choice;
    if(choice==='reply'){ req.briefEdits.timeline='20 December'; }
    save();
    document.getElementById('conflictMsg').textContent = choice==='reply' ? '✓ Timeline set to 20 December.' : '✓ Original “ASAP” kept — timeline stays TBC.';
    toast(choice==='reply'?'Timeline set to 20 December':'Kept original timeline');
  };
  document.getElementById('keepOrig').addEventListener('click',()=>resolve('original'));
  document.getElementById('useReply').addEventListener('click',()=>resolve('reply'));
  document.getElementById('addHostQ').addEventListener('click',()=>{ const q='Do you have a preferred platform or hosting?'; if(!req.addedQuestions.includes(q)) req.addedQuestions.push(q); save(); toast('Added to questions'); });
}

/* ============================== 10b Checklist ============================== */
function renderChecklist(){
  const req=current(); if(!req){ go('new'); return; }
  if(!req.checklist) req.checklist=buildChecklist(req);
  const done=req.checklist.filter(i=>i.checked).length, open=req.checklist.length-done;
  app.innerHTML=shell(`${offlineBanner()}
    <div class="page-head"><div class="row"><button class="icon-btn" id="backBtn">${icon('arrow_back')}</button><h1 class="page-title">${esc(req.title)}</h1>
    <span class="chip chip-peach">${icon('schedule')} Waiting ${getAnalysis(req).readiness}/9</span></div>
    <button class="btn btn-secondary" id="expBtn">${icon('ios_share')} Export</button></div>
    <div class="tabs"><button class="tab" data-t="request">Request</button><button class="tab" data-t="findings">Findings</button><button class="tab" data-t="questions">Questions</button><button class="tab active" data-t="brief">Brief</button></div>
    <h2 style="font-size:32px">Deliverables checklist</h2>
    <div class="row" style="margin:1rem 0;flex-wrap:wrap"><span class="small muted">CONFIRMED</span><span class="stat-num" style="font-size:40px">${done}/${req.checklist.length}</span><span style="width:1px;height:34px;background:var(--hair)"></span><span class="small muted">OPEN</span><span class="stat-num" style="font-size:40px">${open} TBC</span><span style="width:1px;height:34px;background:var(--hair)"></span><span class="small muted">ROUND:</span><span class="stat-num" style="font-size:40px">Pass 2</span></div>
    <p class="muted">Only confirmed items from client messages are checked. Unresolved items stay marked TBC.</p>
    <div class="card" style="margin:1.2rem 0">${req.checklist.map((it,i)=>`<div class="kv" style="align-items:flex-start">
      <label class="row" style="cursor:pointer;flex:1"><input type="checkbox" class="checkbox" data-ci="${i}" ${it.checked?'checked':''}/>
      <span><strong>${esc(it.label)}</strong> <span class="chip ${it.checked?'chip-green':'chip-red'}">${icon(it.checked?'check_circle':'cancel')} ${esc(it.status)}</span> <span class="small muted">${esc(it.meta)}</span>${it.quote?`<br/><span class="quote">${esc(it.quote)}</span>`:''}</span></label></div>`).join('')}</div>
    <div class="spread"><button class="btn btn-secondary" id="previewBtn">Preview</button><button class="btn btn-primary btn-lg" id="shareBtn">Export &amp; share brief</button></div>`,'new');
  bindShell();
  document.getElementById('backBtn').addEventListener('click',()=>go('workspace/brief'));
  document.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>go('workspace/'+b.dataset.t)));
  document.querySelectorAll('[data-ci]').forEach(c=>c.addEventListener('change',()=>{ req.checklist[+c.dataset.ci].checked=c.checked; save(); renderChecklist(); }));
  document.getElementById('previewBtn').addEventListener('click',()=>{ window.open(shareURL(req),'_blank'); });
  document.getElementById('shareBtn').addEventListener('click',()=>{ exportOpen=true; go('workspace/brief'); setTimeout(()=>renderWorkspace(),50); });
  document.getElementById('expBtn').addEventListener('click',()=>{ exportOpen=true; go('workspace/brief'); setTimeout(()=>renderWorkspace(),50); });
}

/* ============================== 11 Export modal / 11b Shared ============================== */
let shareChecked=false, shareCreated=false;
function renderExportModal(req){
  document.querySelector('.overlay')?.remove();
  const o=document.createElement('div'); o.className='overlay';
  o.innerHTML=`<div class="modal">
    <div class="spread"><h3 style="font-size:30px">Export brief</h3><button class="icon-btn" id="exX">${icon('close')}</button></div>
    <div class="paper" style="margin:1rem 0;padding:1rem 1.2rem"><span class="quote" style="font-size:14px">${esc(briefText(req,'text'))}</span></div>
    <div class="stack" style="gap:0">
      <button class="btn btn-ghost" data-ex="text" style="justify-content:flex-start;padding:.9rem .4rem">${icon('content_copy')} Copy text</button><hr class="hairline" style="margin:0"/>
      <button class="btn btn-ghost" data-ex="markdown" style="justify-content:flex-start;padding:.9rem .4rem">${icon('code')} Copy as Markdown</button><hr class="hairline" style="margin:0"/>
      <button class="btn btn-ghost" data-ex="email" style="justify-content:flex-start;padding:.9rem .4rem">${icon('mail')} Email-ready text</button><hr class="hairline" style="margin:0"/>
      <button class="btn btn-ghost" data-ex="print" style="justify-content:flex-start;padding:.9rem .4rem">${icon('print')} Print or save as PDF</button><hr class="hairline" style="margin:0"/>
      <button class="btn btn-ghost" data-ex="link" style="justify-content:flex-start;padding:.9rem .4rem">${icon('link')} Create share link</button>
    </div>
    <div id="shareBox" class="hidden">
      <div class="banner-warn" style="margin:.8rem 0">${icon('warning')}<span>Anyone with this link can read the brief. It includes the client's details.</span></div>
      <div class="spread"><label class="row" style="cursor:pointer"><input type="checkbox" class="checkbox" id="understand" ${shareChecked?'checked':''}/> I understand</label>
      <button class="btn btn-primary" id="createLink" ${shareChecked?'':'disabled'}>Create link</button></div>
      <div id="linkOut" class="hidden" style="margin-top:.9rem"><div class="row"><input class="input" id="linkInput" readonly value="${esc(shareURL(req))}" style="flex:1"/><button class="btn btn-secondary" id="copyLink">Copy link</button><button class="btn btn-secondary" id="openLink">Open</button></div></div>
    </div>
  </div>`;
  document.body.appendChild(o);
  const close=()=>{ exportOpen=false; o.remove(); };
  o.addEventListener('click',e=>{ if(e.target===o) close(); });
  o.querySelector('#exX').addEventListener('click',close);
  o.querySelectorAll('[data-ex]').forEach(b=>b.addEventListener('click',async()=>{
    const k=b.dataset.ex;
    if(k==='text') copyText(briefText(req,'text'),'Brief copied');
    if(k==='markdown') copyText(briefText(req,'markdown'),'Markdown copied');
    if(k==='email') copyText(briefText(req,'email'),'Email text copied');
    if(k==='print'){ close(); setTimeout(()=>window.print(),150); }
    if(k==='link'){ o.querySelector('#shareBox').classList.remove('hidden'); }
  }));
  o.querySelector('#understand').addEventListener('change',e=>{ shareChecked=e.target.checked; o.querySelector('#createLink').disabled=!shareChecked; });
  o.querySelector('#createLink').addEventListener('click',()=>{
    o.querySelector('#linkOut').classList.remove('hidden'); shareCreated=true; toast('Link created');
  });
  o.querySelector('#copyLink').addEventListener('click',()=>copyText(shareURL(req),'Link copied'));
  o.querySelector('#openLink').addEventListener('click',()=>window.open(shareURL(req),'_blank'));
}
function renderShared(){
  const q=new URLSearchParams(location.hash.split('?')[1]||'');
  let data=null;
  try{ data=JSON.parse(decodeURIComponent(escape(atob(q.get('d')||'')))); }catch(e){}
  if(!data||!data.b){
    app.innerHTML=`<div style="max-width:760px;margin:4rem auto;padding:0 1.2rem"><div class="card" style="padding:2.4rem">
      <p class="small muted">7. Page not found</p><div class="stat-num" style="font-size:72px">404</div>
      <p class="muted">This brief isn't here. It may live on another device.</p>
      <button class="btn btn-primary" onclick="location.hash='#/new'">Go to New request</button></div></div>`;
    return;
  }
  const b=data.b, done=(data.c||[]).filter(i=>i.checked).length, total=(data.c||[]).length||6;
  app.innerHTML=`<div style="max-width:1180px;margin:0 auto;padding:1.4rem 1.2rem 3rem">
    <div class="spread" style="margin-bottom:.8rem">
      <div class="row" style="flex-wrap:wrap"><span class="wordmark" style="padding:0">BriefReady</span>
      <span class="chip chip-outline">${icon('visibility')} Read-only</span><span class="chip chip-outline">${icon('link')} Stored in URL, no database</span><span class="chip chip-green">${icon('check_circle')} Ready ${data.r}/9</span></div>
      <div class="row"><button class="btn btn-secondary" id="cpShare">${icon('content_copy')} Copy share link</button><button class="btn btn-primary" id="prShare">${icon('print')} Print / Save PDF</button></div>
    </div>
    <div class="banner-info" style="margin-bottom:1.4rem">${icon('info')}<span>Shared links contain the brief text directly in the URL. No server database is used.</span></div>
    <div class="grid-2" style="grid-template-columns:1.9fr 1fr;align-items:start">
      <div class="paper" style="padding:2.2rem 2.4rem">
        <span class="stamp">${data.r>=9?'AGREED':data.r>=8?data.r+'/9 READY':'DRAFT'}</span>
        <p class="small muted">Shared client brief</p><h2 style="font-size:36px">Project brief: ${esc(data.t)}</h2><hr class="hairline"/>
        <p style="font-weight:700">Confirmed deliverables</p>
        <p>${icon('check_circle')} ${esc(b.deliverables)}</p><p class="quote muted">“${esc(b.deliverables)}”</p>
        <p>${icon('check_circle')} Online cake ordering</p><p class="quote muted">“let customers order cakes online”</p>
        <hr class="hairline"/>
        <div class="grid-2"><div><p style="font-weight:700">Target launch</p><p>${esc(b.timeline)}</p></div><div><p style="font-weight:700">Budget range</p><p>${esc(b.budget)}</p></div></div>
        <hr class="hairline"/>
        <div class="spread"><div><p style="font-weight:700">Hosting &amp; domain</p><p class="muted">${esc(b.hosting==='To be confirmed'?'Awaiting confirmation on existing registrar and hosting preferences.':b.hosting)}</p></div><span class="chip chip-red">${icon('cancel')} TBC</span></div>
        <hr class="hairline"/><p class="small muted">Prepared with BriefReady · ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})} · Page 1 of 1 <span style="float:right">Read-only snapshot</span></p>
      </div>
      <div class="card"><div class="spread"><strong>Checklist</strong><span class="small muted">${done}/${total} confirmed</span></div><hr class="hairline"/>
        <div class="stat-num">${done}/${total} <span class="small muted" style="font-family:'Raleway'">sections ready for sign-off</span></div>
        <p class="small muted">Deliverables, launch window, and budget are confirmed. Only hosting and domain details remain to be confirmed before kickoff.</p><hr class="hairline"/>
        ${[['Deliverables',true],['Target launch',true],['Budget range',true],['Hosting & domain',false]].map(([k,ok])=>`<div class="kv"><span>${k}</span>${icon(ok?'check_circle':'cancel')}</div>`).join('')}
      </div>
    </div></div>`;
  document.getElementById('cpShare').addEventListener('click',()=>copyText(location.href,'Share link copied'));
  document.getElementById('prShare').addEventListener('click',()=>window.print());
}

/* ============================== 12 Radar / 13 Drift ============================== */
let radarMsg=RADAR_MESSAGE, radarBrief='r-bakery';
const DRIFT_ITEMS=[
  { dim:'Features', kind:'added', agreed:'5 pages', newV:'“add a blog and online payments”', note:'New scope not in the agreed brief.' },
  { dim:'Features', kind:'added', agreed:'Online ordering', newV:'“online payments for gift cards”', note:'Gift-card payments are new.' },
  { dim:'Timeline', kind:'conflicting', agreed:'20 Dec', newV:'“launch 10 December now”', note:'Earlier than agreed.' },
  { dim:'Pages', kind:'changed', agreed:'5 pages', newV:'“Same 5 pages as before”', note:'Confirmed unchanged — no action needed.' },
  { dim:'Pages', kind:'agreed', agreed:'5 pages', newV:'“Same 5 pages as before”', note:'Already agreed.' },
  { dim:'Online ordering', kind:'agreed', agreed:'Online ordering', newV:'“Same 5 pages as before”', note:'Already agreed.' },
  { dim:'Budget', kind:'agreed', agreed:'£2,500–£3,000', newV:'“Same 5 pages as before”', note:'Already agreed.' },
];
let driftFilter='all';
function renderRadar(){
  const req=state.requests.find(r=>r.id===radarBrief)||current();
  app.innerHTML=shell(`${offlineBanner()}
    <h1 class="page-title">Radar</h1><p class="page-sub" style="margin-bottom:1.4rem">Check a new message against the agreed brief.</p>
    <div class="grid-2" style="grid-template-columns:1fr 1.2fr;align-items:start">
      <div class="card"><label class="small" style="font-weight:700">Selected brief</label>
        <select class="input" id="radarSel" style="margin:.5rem 0 1rem">${state.requests.map(r=>`<option value="${r.id}" ${r.id===radarBrief?'selected':''}>${esc(r.title)}</option>`).join('')}</select>
        <p class="row small">${icon('check_circle')} Agreed 12 Nov · Score 9/9 · verified</p><hr class="hairline"/>
        ${['5 pages','Online ordering','20 December','£2,500–£3,000'].map(x=>`<div class="kv"><span>${x}</span></div>`).join('')}</div>
      <div class="card"><label class="small" style="font-weight:700">New message from client</label>
        <textarea class="input quote-input" id="radarInput" style="min-height:150px;margin:.6rem 0 1rem">${esc(radarMsg)}</textarea>
        <button class="btn btn-primary btn-lg" id="compareBtn">Compare with brief</button></div>
    </div>`,'radar');
  bindShell();
  document.getElementById('radarSel').addEventListener('change',e=>{ radarBrief=e.target.value; renderRadar(); });
  document.getElementById('radarInput').addEventListener('input',e=>{ radarMsg=e.target.value; });
  document.getElementById('compareBtn').addEventListener('click',()=>{ if(!radarMsg.trim()){ toast('Paste a new message first'); return; } go('drift'); });
}
function renderDrift(){
  const req=state.requests.find(r=>r.id===radarBrief)||current();
  const counts={ all:DRIFT_ITEMS.length, added:2, changed:1, conflicting:1, agreed:3 };
  const list=DRIFT_ITEMS.filter(d=>driftFilter==='all'||d.kind===driftFilter);
  const chipFor=k=>k==='added'?`<span class="chip chip-amber">${icon('warning')} Added</span>`:k==='changed'?`<span class="chip chip-blue">${icon('edit')} Changed</span>`:k==='conflicting'?`<span class="chip chip-red">${icon('cancel')} Conflicting</span>`:`<span class="chip chip-green">${icon('check_circle')} Already agreed</span>`;
  app.innerHTML=shell(`${offlineBanner()}
    <div class="page-head"><div class="row"><button class="icon-btn" id="backBtn">${icon('arrow_back')}</button><h1 class="page-title">Scope drift scan</h1></div></div>
    <div class="drift-banner"><div><h2 style="font-size:34px;color:#fff">Drift: 4 changes</h2><p style="font-size:22px;margin:.2rem 0 0;opacity:.9">Agreed: 3 items</p></div>
      <div class="radar-visual"><div class="radar-sweep"></div><span class="radar-dot" style="top:28%;left:34%"></span><span class="radar-dot" style="top:22%;right:22%;animation-delay:.4s"></span><span class="radar-dot" style="bottom:26%;left:44%;animation-delay:.8s"></span><span class="radar-dot" style="bottom:30%;right:30%;animation-delay:1.1s"></span></div></div>
    <div class="row" style="margin:1.2rem 0;flex-wrap:wrap">${[['all','All '+counts.all],['added','Added '+counts.added],['changed','Changed '+counts.changed],['conflicting','Conflicting '+counts.conflicting],['agreed','Already agreed '+counts.agreed]].map(([k,l])=>`<button class="chip chip-btn ${driftFilter===k?'active':''}" data-df="${k}" style="padding:.5rem 1.05rem">${l}</button>`).join('')}</div>
    <div class="stack">${list.map((d,i)=>{ const dec=req?.drift?.[d.dim+d.newV]; return `<div class="card">
      <div class="spread"><div class="row"><strong>${esc(d.dim)}</strong>${chipFor(d.kind)}</div>
      ${d.kind==='agreed'?`<span class="small muted">${esc(d.note)}</span>`:`<div class="decision-btns">
        <button class="btn ${dec==='approved'?'btn-primary':'btn-secondary'} btn-sm" data-dec="approved" data-di="${i}">Approve</button>
        <button class="btn ${dec==='declined'?'btn-primary':'btn-secondary'} btn-sm" data-dec="declined" data-di="${i}">Decline</button>
        <button class="btn ${dec==='discuss'?'btn-primary':'btn-secondary'} btn-sm" data-dec="discuss" data-di="${i}">Discuss</button></div>`}</div>
      <p style="margin:.6rem 0 0"><span class="muted">Agreed:</span> ${esc(d.agreed)} → <span class="muted">New:</span> <span class="quote">${esc(d.newV)}</span></p>
      ${dec?`<p class="decided" style="color:var(--green-tx);margin:.5rem 0 0">✓ ${dec[0].toUpperCase()+dec.slice(1)} — recorded. You decide; BriefReady never approves changes.</p>`:''}
    </div>`; }).join('')||'<div class="empty">'+icon('search_off')+'<p>No items in this category.</p></div>'}</div>
    <p class="small muted" style="margin-top:1.2rem">${icon('info')} You decide. BriefReady never approves changes.</p>`,'radar');
  bindShell();
  document.getElementById('backBtn').addEventListener('click',()=>go('radar'));
  document.querySelectorAll('[data-df]').forEach(b=>b.addEventListener('click',()=>{ driftFilter=b.dataset.df; renderDrift(); }));
  document.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{
    const list2=DRIFT_ITEMS.filter(d=>driftFilter==='all'||d.kind===driftFilter);
    const d=list2[+b.dataset.di]; const key=d.dim+d.newV;
    if(req){ req.drift=req.drift||{}; req.drift[key]=b.dataset.dec; save(); }
    renderDrift(); toast(b.dataset.dec[0].toUpperCase()+b.dataset.dec.slice(1)+' recorded');
  }));
}

/* ============================== 14 History ============================== */
let histQ='', histFilter='all', lastDeleted=null;
function renderHistory(){
  const statusOf=r=>r.status==='agreed'?'agreed':r.status==='ready'?'ready':'waiting';
  const list=state.requests.filter(r=>{
    const okF=histFilter==='all'||statusOf(r)===histFilter;
    const okQ=!histQ||r.title.toLowerCase().includes(histQ.toLowerCase())||r.raw.toLowerCase().includes(histQ.toLowerCase());
    return okF&&okQ;
  });
  const chipFor=r=>statusOf(r)==='waiting'?`<span class="chip chip-amber">${icon('warning')} Waiting</span>`:statusOf(r)==='ready'?`<span class="chip chip-green">${icon('check_circle')} Brief ready</span>`:`<span class="chip chip-green">${icon('verified')} Agreed</span>`;
  app.innerHTML=shell(`${offlineBanner()}
    <div class="page-head"><div class="row"><h1 class="page-title">History</h1><span class="chip chip-outline">${icon('lock')} On-device only</span></div>
    <div style="position:relative;min-width:280px"><span style="position:absolute;left:.8rem;top:50%;transform:translateY(-50%)">${icon('search')}</span><input class="input" id="histSearch" placeholder="Search requests" value="${esc(histQ)}" style="padding-left:2.6rem"/></div></div>
    <div class="row" style="margin-bottom:1.2rem;flex-wrap:wrap">${[['all','All'],['waiting','Waiting for client'],['ready','Brief ready'],['agreed','Agreed']].map(([k,l])=>`<button class="chip chip-btn ${histFilter===k?'active':''}" data-hf="${k}" style="padding:.5rem 1.05rem">${l}</button>`).join('')}</div>
    <div class="card" style="padding:0;overflow:hidden">${list.map(r=>{ const a=getAnalysis(r); return `<div class="history-row" data-open="${r.id}">
      <div style="flex:1;min-width:0"><div class="row" style="flex-wrap:wrap"><strong>${esc(r.title)}</strong>${chipFor(r)}<span class="small muted">${a.readiness}/9 · ${timeAgo(r.createdAt)}</span></div>
      <p class="quote" style="margin:.3rem 0 0">“${esc(r.raw.slice(0,64))}…”</p></div>
      <button class="icon-btn" data-del="${r.id}" aria-label="Delete">${icon('delete')}</button></div>`; }).join('')||`<div class="empty">${icon('search_off')}<p>No requests match. Try a different search.</p></div>`}</div>`,'history');
  bindShell();
  document.getElementById('histSearch').addEventListener('input',e=>{ histQ=e.target.value; renderHistory(); document.getElementById('histSearch').focus(); document.getElementById('histSearch').setSelectionRange(histQ.length,histQ.length); });
  document.querySelectorAll('[data-hf]').forEach(b=>b.addEventListener('click',()=>{ histFilter=b.dataset.hf; renderHistory(); }));
  document.querySelectorAll('[data-open]').forEach(row=>row.addEventListener('click',e=>{ if(e.target.closest('[data-del]')) return; state.currentId=row.dataset.open; save(); wsTab='request'; go('workspace/request'); }));
  document.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',e=>{
    e.stopPropagation();
    const idx=state.requests.findIndex(r=>r.id===b.dataset.del); if(idx<0) return;
    lastDeleted={ item:state.requests[idx], index:idx };
    state.requests.splice(idx,1); save(); renderHistory();
    toast('Request deleted','Undo',()=>{ state.requests.splice(lastDeleted.index,0,lastDeleted.item); save(); renderHistory(); });
  }));
}

/* ============================== 15 Settings / 16 States ============================== */
let settingsSection='reading', clearOpen=false;
function renderSettings(){
  const s=state.settings;
  app.innerHTML=shell(`${offlineBanner()}
    <h1 class="page-title" style="margin-bottom:1.4rem">Settings</h1>
    <div class="grid-2" style="grid-template-columns:240px 1fr;align-items:start">
      <nav class="settings-nav card" style="padding:.8rem">${[['reading','Reading & motion'],['privacy','Privacy'],['install','Install'],['about','About']].map(([id,l])=>`<a href="#/settings" data-sec="${id}" class="${settingsSection===id?'active':''}">${l}</a>`).join('')}</nav>
      <div class="stack">
        <div class="card" id="sec-reading"><h3 style="font-size:24px;margin-bottom:.8rem">Reading &amp; motion</h3>
          <div class="spread"><div><strong>Reduce motion</strong><p class="small muted" style="margin:.2rem 0 0">Minimize transitions and page movement across BriefReady.</p></div>
          <label class="switch"><input type="checkbox" id="rmToggle" ${s.reduceMotion?'checked':''}/><span class="track"></span></label></div><hr class="hairline"/>
          <div class="spread"><div><strong>Text size</strong><p class="small muted" style="margin:.2rem 0 0">Adjust the reading size for client quotes and briefs.</p></div><span class="chip chip-peach" id="sizeVal">${s.quoteSize}px</span></div>
          <div class="row" style="margin-top:.8rem"><span class="small muted">14px</span><input type="range" id="sizeRange" min="14" max="22" step="1" value="${s.quoteSize}"/><span class="small muted">22px</span></div>
          <div class="paper" style="margin-top:1rem;padding:1rem 1.2rem"><p class="tiny muted" style="margin:0">Live preview</p><p class="quote" id="sizePreview" style="margin:.2rem 0 0">“We need a modern website for our bakery.”</p></div></div>
        <div class="card" id="sec-privacy"><h3 style="font-size:24px;margin-bottom:.8rem">Privacy</h3>
          <div class="spread"><div><strong>Clear all history</strong><p class="small muted" style="margin:.2rem 0 0">Remove all local requests and draft briefs from this browser.</p></div>
          <button class="btn btn-secondary" id="clearHist" style="color:#BA1A1A;border-color:rgba(186,26,26,.4)">Clear all history</button></div></div>
        <div class="card" id="sec-install"><h3 style="font-size:24px;margin-bottom:.8rem">Install</h3>
          <div class="spread"><p class="muted" style="margin:0">Add BriefReady to your home screen or dock</p><button class="btn btn-secondary" id="installBtn">${icon('install_desktop')} Install</button></div></div>
        <div class="card" id="sec-about"><h3 style="font-size:24px;margin-bottom:.8rem">About</h3>
          <div class="spread"><button class="btn btn-ghost" id="howBtn" style="color:var(--primary-dark);font-weight:700;padding-left:0">How BriefReady decides ${icon('north_east')}</button><span class="small muted">Version 1.0</span></div><hr class="hairline"/>
          <button class="btn btn-ghost" id="statesBtn" style="font-weight:700;padding-left:0">View all 6 system states ${icon('arrow_forward')}</button></div>
      </div>
    </div>`,'settings');
  bindShell();
  document.querySelectorAll('[data-sec]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); settingsSection=a.dataset.sec; renderSettings(); setTimeout(()=>document.getElementById('sec-'+settingsSection)?.scrollIntoView({behavior:'smooth'}),50); }));
  document.getElementById('rmToggle').addEventListener('change',e=>{ state.settings.reduceMotion=e.target.checked; save(); applySettings(); toast(e.target.checked?'Reduced motion on':'Reduced motion off'); });
  const rng=document.getElementById('sizeRange');
  const paint=()=>{ const v=+rng.value; rng.style.setProperty('--fill',((v-14)/8*100)+'%'); document.getElementById('sizeVal').textContent=v+'px'; document.getElementById('sizePreview').style.fontSize=v+'px'; };
  rng.addEventListener('input',()=>{ state.settings.quoteSize=+rng.value; save(); applySettings(); paint(); }); paint();
  document.getElementById('clearHist').addEventListener('click',()=>{ clearOpen=true; renderClearModal(); });
  document.getElementById('installBtn').addEventListener('click',()=>toast('BriefReady is ready to install — use your browser\'s “Add to Home Screen”'));
  document.getElementById('howBtn').addEventListener('click',()=>toast('BriefReady quotes confirmed words, flags vague ones, and asks about missing essentials — all offline.'));
  document.getElementById('statesBtn').addEventListener('click',()=>go('states'));
  if(clearOpen) renderClearModal();
}
function renderClearModal(){
  document.querySelector('.overlay')?.remove();
  const o=document.createElement('div'); o.className='overlay';
  o.innerHTML=`<div class="modal" style="width:min(480px,94vw);text-align:center">
    <h3 style="font-size:26px;text-align:left">Delete all saved requests? This cannot be undone.</h3>
    <div class="row" style="justify-content:center;margin-top:1.6rem"><button class="btn btn-secondary" id="cCancel">Cancel</button><button class="btn btn-danger" id="cDelete">Delete all</button></div></div>`;
  document.body.appendChild(o);
  o.addEventListener('click',e=>{ if(e.target===o){ clearOpen=false; o.remove(); } });
  o.querySelector('#cCancel').addEventListener('click',()=>{ clearOpen=false; o.remove(); });
  o.querySelector('#cDelete').addEventListener('click',()=>{
    state.requests=[]; state.currentId=null; save(); clearOpen=false; o.remove(); renderSettings(); toast('All history cleared');
  });
}
function renderStates(){
  app.innerHTML=shell(`${offlineBanner()}
    <h1 class="page-title" style="margin-bottom:1.4rem">System states</h1>
    <div class="grid-2">
      <div class="card"><p class="small" style="font-weight:700">1. Input too long</p>
        <div class="banner-error" style="margin-top:.8rem">${icon('error')}<span>Limit reached. Trim the message or split it into two requests.</span><span class="chip chip-outline" style="margin-left:auto">20,000 / 20,000</span></div>
        <button class="btn btn-secondary btn-sm" style="margin-top:.8rem" id="stLong">Trigger on New request</button></div>
      <div class="card"><p class="small" style="font-weight:700">2. Nothing to analyse</p>
        <div class="paper" style="margin-top:.8rem"><p class="muted">Paste a message to start.</p><button class="btn btn-secondary" disabled>Analyse request</button></div></div>
      <div class="card"><p class="small" style="font-weight:700">3. Could not analyse</p>
        <p class="muted" style="margin-top:.8rem">That text could not be read. Remove special formatting and analyse again.</p>
        <button class="btn btn-secondary btn-sm" style="margin-top:.8rem" id="stRetry">Try again</button></div>
      <div class="card"><p class="small" style="font-weight:700">4. Offline</p>
        <div class="banner-warn" style="margin-top:.8rem">${icon('wifi_off')}<span>You're offline. Analysis still works on this device. <strong>Status: ${navigator.onLine?'Online':'Offline'}</strong></span></div></div>
      <div class="card"><p class="small" style="font-weight:700">5. Copy blocked</p>
        <p class="muted" style="margin-top:.8rem">${icon('content_copy')} Copy was blocked. Press and hold the text, then choose Copy.</p>
        <button class="btn btn-secondary btn-sm" style="margin-top:.8rem" id="stCopy">Try copying</button></div>
      <div class="card"><p class="small" style="font-weight:700">6. Toasts</p>
        <div class="row" style="margin-top:.8rem;flex-wrap:wrap"><span class="chip chip-outline">${icon('check_circle')} Copied link</span><span class="chip chip-outline">${icon('link')} Link created</span><span class="chip chip-outline">${icon('delete')} Request deleted · <button class="btn btn-ghost btn-sm" style="padding:0;color:var(--primary-dark)" id="stUndo">Undo</button></span></div>
        <button class="btn btn-secondary btn-sm" style="margin-top:.8rem" id="stToast">Fire a toast</button></div>
    </div>
    <div class="card" style="margin-top:1.2rem;padding:2rem"><p class="small" style="font-weight:700">7. Page not found</p>
      <div class="stat-num" style="font-size:64px;margin:.4rem 0">404</div>
      <p class="muted">This brief isn't here. It may live on another device.</p>
      <button class="btn btn-primary" id="stGoNew">Go to New request</button></div>`,'settings');
  bindShell();
  document.getElementById('stLong').addEventListener('click',()=>{ newText='x'.repeat(20001); go('new'); });
  document.getElementById('stRetry').addEventListener('click',()=>{ newError='That text could not be read. Remove special formatting and analyse again.'; go('new'); });
  document.getElementById('stCopy').addEventListener('click',()=>copyText('BriefReady system state: copy blocked demo','Copied'));
  document.getElementById('stToast').addEventListener('click',()=>toast('Link created'));
  document.getElementById('stUndo').addEventListener('click',()=>toast('Request deleted','Undo',()=>toast('Restored')));
  document.getElementById('stGoNew').addEventListener('click',()=>go('new'));
}
function render404(){
  app.innerHTML=shell(`<div class="card" style="padding:2.4rem;max-width:640px"><p class="small muted">Page not found</p><div class="stat-num" style="font-size:64px">404</div><p class="muted">This brief isn't here. It may live on another device.</p><button class="btn btn-primary" onclick="location.hash='#/new'">Go to New request</button></div>`,'new');
  bindShell();
}

/* ============================== Boot ============================== */
route();
