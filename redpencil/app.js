(function(){
"use strict";

/* ---------- state ---------- */
const fresh = () => ({xp:0, streak:0, lastDay:"", dayDate:"", dayCount:0, cards:{}, gen:[], bestLight:0, bestSwarm:0, bestCombo:0, raceWins:{}, raceBest:{}, badges:{}, flowUses:0, sessions:0, v:1});
let S = fresh();
const $ = id => document.getElementById(id);
const todayStr = () => new Date().toLocaleDateString("en-CA");
const yesterdayStr = () => { const d = new Date(); d.setDate(d.getDate()-1); return d.toLocaleDateString("en-CA"); };
const bank = () => SEED.concat(S.gen || []);

function lsGet(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch(e){ return null; } }
function lsSet(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function save(){ lsSet("redpencil", S); }

/* ---------- scheduling ---------- */
function card(id){ return S.cards[id] || (S.cards[id]={box:0,due:0,right:0,wrong:0}); }
function dueList(){ const now=Date.now(); return bank().filter(q=>{const c=S.cards[q.id]; return c && c.box>0 && c.due<=now;}); }
function mastery(skill){
  const qs = bank().filter(q=>q.skill===skill);
  if(!qs.length) return 0;
  return qs.reduce((a,q)=>a+((S.cards[q.id]?.box)||0),0)/(qs.length*5);
}
function weakest(n){ return SKILLS.map(s=>({id:s.id,m:mastery(s.id)})).sort((a,b)=>a.m-b.m).slice(0,n).map(x=>x.id); }
function shuffle(a){ for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function interleave(list){
  const out=[], pool=list.slice();
  while(pool.length){
    const last = out[out.length-1]?.skill;
    let i = pool.findIndex(q=>q.skill!==last); if(i<0) i=0;
    out.push(pool.splice(i,1)[0]);
  }
  return out;
}
function buildSession(skill){
  let qs = bank(); if(skill) qs = qs.filter(q=>q.skill===skill);
  const now = Date.now();
  const due = shuffle(qs.filter(q=>S.cards[q.id]?.box>0 && S.cards[q.id].due<=now)).sort((a,b)=>S.cards[a.id].box-S.cards[b.id].box);
  const weak = weakest(5);
  const unseen = shuffle(qs.filter(q=>!(S.cards[q.id]?.box>0))).sort((a,b)=>(weak.includes(b.skill)?1:0)-(weak.includes(a.skill)?1:0));
  let pick = due.slice(0,7);
  pick = pick.concat(unseen.slice(0, SESSION-pick.length));
  if(pick.length<SESSION){
    const rest = shuffle(qs.filter(q=>!pick.includes(q))).sort((a,b)=>(S.cards[a.id]?.due||0)-(S.cards[b.id]?.due||0));
    pick = pick.concat(rest.slice(0, SESSION-pick.length));
  }
  return interleave(shuffle(pick));
}
function touchDay(counted){
  const td=todayStr();
  if(S.dayDate!==td){ S.dayDate=td; S.dayCount=0; }
  if(counted) S.dayCount++;
  if(S.lastDay!==td){ S.streak = S.lastDay===yesterdayStr() ? S.streak+1 : 1; S.lastDay=td; }
  if(S.streak>=3) award("streak3"); if(S.streak>=7) award("streak7"); if(S.streak>=30) award("streak30");
}

/* ---------- rewards ---------- */
function toast(msg){
  const t=$("toast"), d=document.createElement("div"); d.className="toastitem"; d.textContent=msg; t.appendChild(d);
  setTimeout(()=>d.classList.add("out"),2600); setTimeout(()=>d.remove(),3100);
}
const FX={parts:[],run:false};
function celebrate(){
  try{ if(matchMedia("(prefers-reduced-motion: reduce)").matches) return; }catch(e){}
  const c=$("fx"), dpr=window.devicePixelRatio||1;
  if(!FX.run){ c.width=innerWidth*dpr; c.height=innerHeight*dpr; }
  const cs=getComputedStyle(document.documentElement);
  const cols=["--pencil","--red","--gold","--ok"].map(v=>cs.getPropertyValue(v).trim()||"#888");
  for(let k=0;k<90;k++) FX.parts.push({x:innerWidth/2+(Math.random()-.5)*80,y:innerHeight*.35,vx:(Math.random()-.5)*10,vy:-Math.random()*9-3,r:Math.random()*Math.PI,vr:(Math.random()-.5)*.3,w:6+Math.random()*5,h:3+Math.random()*4,c:cols[k%4],life:1});
  if(!FX.run){ FX.run=true; requestAnimationFrame(fxStep); }
}
function fxStep(){
  const c=$("fx"), ctx=c.getContext("2d"), dpr=window.devicePixelRatio||1;
  ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,c.width,c.height); ctx.setTransform(dpr,0,0,dpr,0,0);
  FX.parts.forEach(p=>{ p.vy+=.28; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; p.life-=.008;
    ctx.save(); ctx.globalAlpha=Math.max(0,p.life); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.fillStyle=p.c; ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); ctx.restore(); });
  FX.parts=FX.parts.filter(p=>p.life>0 && p.y<innerHeight+40);
  if(FX.parts.length) requestAnimationFrame(fxStep);
  else { FX.run=false; ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,c.width,c.height); }
}
function award(id){
  if(!S.badges) S.badges={};
  if(S.badges[id] || !BADGE[id]) return;
  S.badges[id]=Date.now(); toast("Badge earned: "+BADGE[id].name); celebrate(); save();
}
function addXP(n){
  const before=rankOf(S.xp).r; S.xp+=n; const after=rankOf(S.xp).r;
  if(after!==before){ toast("Promoted to "+after[1]); celebrate(); }
  if(S.xp>=400) award("rank");
}
function comboBadges(c){ S.bestCombo=Math.max(S.bestCombo||0,c); if(c>=5) award("combo5"); if(c>=10) award("combo10"); }
function skillBadges(){
  const ms=SKILLS.map(s=>mastery(s.id));
  if(ms.some(m=>m>=1)) award("master");
  if(ms.every(m=>m>=.4)) award("wide");
}

/* ---------- tabs ---------- */
const TABS=["practice","arcade","guide","flow"];
function setTab(name, focusSection){
  if(!TABS.includes(name)) name="practice";
  TABS.forEach(t=>{ $("tab-"+t).setAttribute("aria-selected", t===name?"true":"false"); $("pane-"+t).hidden = t!==name; });
  lsSet("redpencil-tab", name);
  if(focusSection){ const el=$("g-"+focusSection); if(el) setTimeout(()=>el.scrollIntoView({behavior:"smooth",block:"start"}),30); }
}
TABS.forEach(t=>{ $("tab-"+t).onclick=()=>setTab(t); });

/* ---------- home ---------- */
function rankOf(xp){ let r=RANKS[0], n=null; for(let i=0;i<RANKS.length;i++){ if(xp>=RANKS[i][0]){ r=RANKS[i]; n=RANKS[i+1]||null; } } return {r,n}; }
function renderHome(){
  const {r,n} = rankOf(S.xp);
  $("rankName").textContent = r[1];
  $("xpLabel").textContent = S.xp.toLocaleString()+" XP";
  $("nextLabel").textContent = n ? `${n[1]} at ${n[0].toLocaleString()}` : "Top rank";
  $("xpBar").style.width = n ? Math.min(100,(S.xp-r[0])/(n[0]-r[0])*100)+"%" : "100%";
  const t = S.dayDate===todayStr() ? S.dayCount : 0;
  const alive = S.lastDay===todayStr() || S.lastDay===yesterdayStr();
  $("streak").textContent = alive ? S.streak : 0;
  $("today").textContent = `${t}/${DAILY}`;
  $("todayBar").style.width = Math.min(100,t/DAILY*100)+"%";
  $("due").textContent = dueList().length;
  $("bankSize").textContent = `${bank().length} in your bank`;
  renderArcade();
  const box = $("skills"); box.innerHTML="";
  const groups = [...new Set(SKILLS.map(s=>s.grp))];
  groups.forEach(gname=>{
    const lab=document.createElement("div"); lab.className="label group-label"; lab.textContent=gname; box.appendChild(lab);
    const grid=document.createElement("div"); grid.className="skills";
    SKILLS.filter(s=>s.grp===gname).forEach(s=>{
      const m = mastery(s.id);
      const b = document.createElement("button"); b.className="skill"; b.type="button";
      b.innerHTML = `<span class="glyph"></span><span class="nm"><span class="n"></span><span>${Math.round(m*100)}%</span></span><div class="bar"><i style="width:${Math.max(3,m*100)}%"></i></div>`;
      b.querySelector(".glyph").textContent = s.g;
      b.querySelector(".n").textContent = s.name;
      b.setAttribute("aria-label", `Drill ${s.name}, ${Math.round(m*100)} percent mastered`);
      b.onclick = ()=>start(s.id);
      grid.appendChild(b);
    });
    box.appendChild(grid);
  });
}
function show(which){
  ["home","quiz","summary"].forEach(id=>{ $(id).hidden = id!==which; });
  window.scrollTo(0,0);
}

/* ---------- guide render ---------- */
function renderGuide(){
  const nav=$("guideNav"), body=$("guideBody");
  G.forEach(g=>{
    const c=document.createElement("button"); c.type="button"; c.className="chip"; c.textContent=g.title;
    c.onclick=()=>$("g-"+g.id).scrollIntoView({behavior:"smooth",block:"start"});
    nav.appendChild(c);
    const sec=document.createElement("section"); sec.className="gsec"; sec.id="g-"+g.id;
    const head=document.createElement("div"); head.className="ghead";
    const gl=document.createElement("span"); gl.className="glyph"; gl.textContent=SKILL[g.id]?.g||"";
    const h=document.createElement("h3"); h.textContent=g.title;
    head.append(gl,h);
    const gb=document.createElement("div"); gb.className="gbody"; gb.innerHTML=g.html;
    const pr=document.createElement("button"); pr.type="button"; pr.className="btn ghost small gpractice"; pr.textContent="Practice "+(SKILL[g.id]?.name||g.title).toLowerCase();
    pr.onclick=()=>start(g.id);
    sec.append(head,gb,pr); body.appendChild(sec);
  });
  const fh=$("flowHabits"); fh.innerHTML = GUIDE.flow.html.split("<h4>")[0];
}

/* ---------- quiz ---------- */
let Q = null, raf = null;
function start(skill, custom){
  cancelAnimationFrame(raf);
  const queue = custom || buildSession(skill);
  if(!queue.length) return;
  Q = {mode:"normal", queue, i:0, total:queue.length, right:0, answered:0, combo:0, best:0, xp:0, skill, retried:new Set(), perSkill:{}};
  $("qBarWrap").hidden=false; $("stage").hidden=true; show("quiz"); renderQ();
}
function renderQ(){
  const q = Q.queue[Q.i];
  if(Q.mode==="normal"){
    $("qBar").style.width = (Q.answered/Q.total*100)+"%";
    $("combo").textContent = Q.combo>=2 ? `×${Q.combo}` : "";
  }
  const c = $("card"); c.innerHTML="";
  const top = document.createElement("div"); top.className="row"; top.style.justifyContent="space-between";
  const tag = document.createElement("span"); tag.className="tag"+(q.gen?" ai":""); tag.textContent = SKILL[q.skill].name + (q.gen?" · new":"");
  const bx = document.createElement("span"); bx.className="label";
  if(Q.mode==="game"){ bx.textContent = Q.kind==="swarm" ? `${Q.g.sq} squashed` : `${Q.right} correct`; }
  else { const cb=S.cards[q.id]?.box||0; bx.textContent = cb? `Box ${cb} of 5` : "First look"; }
  top.append(tag,bx); c.appendChild(top);
  const p = document.createElement("div"); p.className="prompt"; p.textContent=q.prompt; c.appendChild(p);
  if(q.type==="spot"){
    p.classList.add("small");
    const s = document.createElement("div"); s.className="sentence";
    q.parts.forEach((t,i)=>{ const b=document.createElement("button"); b.type="button"; b.className="seg"; b.textContent=t; b.dataset.i=i; b.onclick=()=>answer(i); s.appendChild(b); });
    c.appendChild(s);
    const ne = document.createElement("button"); ne.type="button"; ne.className="btn ghost noerr"; ne.textContent="No error"; ne.dataset.i=-1; ne.onclick=()=>answer(-1);
    c.appendChild(ne);
  } else {
    const ch = document.createElement("div"); ch.className="choices";
    q.choices.forEach((t,i)=>{ const b=document.createElement("button"); b.type="button"; b.className="choice"; b.dataset.i=i;
      const k=document.createElement("kbd"); k.textContent=i+1; const sp=document.createElement("span"); sp.textContent=t; b.append(k,sp); b.onclick=()=>answer(i); ch.appendChild(b); });
    c.appendChild(ch);
  }
  Q.locked=false;
}
function markButtons(q,i,ok){
  $("card").querySelectorAll("[data-i]").forEach(b=>{
    b.disabled=true; const bi=+b.dataset.i;
    if(bi===q.answer) b.classList.add("right");
    if(bi===i && !ok) b.classList.add("wrong");
  });
}
function floatXP(gain, ok){
  const fl=document.createElement("div"); fl.className="float"; fl.textContent="+"+gain; if(!ok) fl.style.color="var(--muted)"; $("card").appendChild(fl);
}
function answer(i){
  if(!Q || Q.locked) return; Q.locked=true;
  const q = Q.queue[Q.i], ok = i===q.answer;
  markButtons(q,i,ok);
  if(Q.mode==="game") return gameAnswer(q,i,ok);
  const c=card(q.id), firstTry = !Q.retried.has(q.id);
  if(firstTry){
    if(ok){ c.box=Math.min(5,c.box+1); c.right++; } else { c.box=1; c.wrong++; }
    c.due = Date.now() + INTERVALS[c.box]*DAY;
    Q.answered++;
    const ps = Q.perSkill[q.skill] || (Q.perSkill[q.skill]={r:0,n:0}); ps.n++; if(ok) ps.r++;
  }
  let gain;
  if(ok){ Q.combo++; Q.best=Math.max(Q.best,Q.combo); if(firstTry) Q.right++; gain = 10 + Math.min(Q.combo-1,5)*2; comboBadges(Q.combo); }
  else { Q.combo=0; gain = 2; if(firstTry){ Q.retried.add(q.id); const at=Math.min(Q.queue.length, Q.i+4); Q.queue.splice(at,0,q); } }
  Q.xp+=gain; addXP(gain);
  touchDay(firstTry); save();
  $("qBar").style.width = (Q.answered/Q.total*100)+"%";
  $("combo").textContent = Q.combo>=2 ? `×${Q.combo}` : "";
  floatXP(gain, ok);

  const fb=document.createElement("div"); fb.className="feedback";
  const v=document.createElement("div"); v.className="verdict "+(ok?"ok":"no");
  const praise=["Clean copy.","Nailed it.","Sharp eye.","Exactly right.","Stet. That's correct."];
  v.textContent = ok ? (Q.combo>=3?`${Q.combo} in a row.`:praise[Math.floor(Math.random()*praise.length)]) : (firstTry?"Not quite. This one comes back in a few questions.":"Still tricky. It'll be back tomorrow.");
  fb.appendChild(v);
  if(q.fix){ const f=document.createElement("div"); f.className="fix"; f.textContent=q.fix; fb.appendChild(f); }
  const e=document.createElement("div"); e.textContent=q.explain; fb.appendChild(e);
  if(GUIDE[q.skill]){
    const d=document.createElement("details"); d.className="rulebox";
    const sm=document.createElement("summary"); sm.textContent="Show the rule: "+GUIDE[q.skill].title;
    const gb=document.createElement("div"); gb.className="gbody"; gb.innerHTML=GUIDE[q.skill].html;
    d.append(sm,gb); if(!ok) d.open=false; fb.appendChild(d);
  }
  const deep=document.createElement("div"); deep.className="deeper"; deep.hidden=true; fb.appendChild(deep);
  const row=document.createElement("div"); row.className="row";
  const more=document.createElement("button"); more.type="button"; more.className="btn ghost"; more.textContent="Explain more";
  more.hidden = !AI.ok; more.onclick=()=>explainMore(q,i,deep,more);
  const nx=document.createElement("button"); nx.type="button"; nx.className="btn blue grow"; nx.id="nextBtn"; nx.textContent = Q.i+1>=Q.queue.length ? "See results" : "Next";
  nx.onclick=next;
  row.append(more,nx); fb.appendChild(row); $("card").appendChild(fb);
  nx.focus({preventScroll:true});
  fb.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function next(){ Q.i++; if(Q.i>=Q.queue.length) finish(); else renderQ(); }

function summaryHead(eyebrow, title, xp){
  const head=document.createElement("header"); head.className="mast";
  head.innerHTML=`<div><div class="label"></div><h1></h1></div><div class="rank"><span class="label">Earned</span><b></b></div>`;
  head.querySelector(".label").textContent=eyebrow; head.querySelector("h1").textContent=title; head.querySelector("b").textContent=`+${xp} XP`;
  return head;
}
function statTiles(items){
  const st=document.createElement("div"); st.className="stats";
  items.forEach(([l,v,n])=>{ const d=document.createElement("div"); d.className="stat"; d.innerHTML=`<div class="label"></div><div class="v"></div><div class="note muted"></div>`; d.children[0].textContent=l; d.children[1].textContent=v; d.children[2].textContent=n; st.appendChild(d); });
  return st;
}
function summaryButtons(againFn, extra, label){
  const row=document.createElement("div"); row.className="row";
  const again=document.createElement("button"); again.className="btn blue grow"; again.textContent=label||"Another round"; again.onclick=againFn;
  const home=document.createElement("button"); home.className="btn ghost"; home.textContent="Home"; home.onclick=goHome;
  row.append(again); if(extra) row.append(extra); row.append(home); return row;
}
function goHome(){ cancelAnimationFrame(raf); Q=null; renderHome(); show("home"); }
function finish(){
  S.sessions=(S.sessions||0)+1; award("first"); skillBadges(); save();
  const pct = Q.answered? Math.round(Q.right/Q.answered*100) : 0;
  const el=$("summary"); el.innerHTML="";
  el.appendChild(summaryHead("Proof complete", pct>=90?"Publish-ready.":pct>=70?"Solid draft.":pct>=50?"Needs a second pass.":"Back to the red pencil.", Q.xp));
  el.appendChild(statTiles([["Score",pct+"%",`${Q.right} of ${Q.answered} first try`],["Best run",Q.best,"in a row"],["Streak",S.streak,"days"]]));
  const panel=document.createElement("div"); panel.className="panel";
  const h=document.createElement("h2"); h.textContent="By skill"; panel.appendChild(h);
  const ul=document.createElement("ul"); ul.className="list";
  Object.entries(Q.perSkill).sort((a,b)=>a[1].r/a[1].n-b[1].r/b[1].n).forEach(([k,v])=>{ const li=document.createElement("li"); const s=document.createElement("span"); s.textContent=SKILL[k].name; const b=document.createElement("b"); b.textContent=`${v.r}/${v.n}`; li.append(s,b); ul.appendChild(li); });
  panel.appendChild(ul); el.appendChild(panel);
  const skill=Q.skill; el.appendChild(summaryButtons(()=>start(skill)));
  show("summary");
}

/* ---------- arcade ---------- */
const RIVALS = {
  intern:{name:"The Intern", obj:"the Intern", dur:120, needs:null},
  editor:{name:"The Editor", obj:"the Editor", dur:90, needs:"intern"},
  chief:{name:"The Editor-in-Chief", obj:"the Editor-in-Chief", dur:65, needs:"editor"}
};
const SVG_PENCIL = `<svg viewBox="0 0 44 20" width="44" height="20" aria-hidden="true"><rect x="7" y="5" width="25" height="10" class="pb"/><rect x="2" y="5" width="6" height="10" rx="1.5" class="pe"/><polygon points="32,5 41,10 32,15" class="pt"/><polygon points="38.6,8.7 41,10 38.6,11.3" class="pl"/></svg>`;
const SVG_WATCH = `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="10" y="0.5" width="4" height="3" rx="1" class="rv"/><circle cx="12" cy="13.5" r="9" class="rv"/><circle cx="12" cy="13.5" r="7" class="rf"/><line x1="12" y1="13.5" x2="12" y2="8.5" class="rh"/></svg>`;
const SVG_BUG = `<svg viewBox="0 0 40 26" width="40" height="26" aria-hidden="true"><g class="bl"><line x1="13" y1="8" x2="7" y2="2"/><line x1="20" y1="7" x2="20" y2="1"/><line x1="27" y1="8" x2="32" y2="2"/><line x1="13" y1="18" x2="7" y2="24"/><line x1="20" y1="19" x2="20" y2="25"/><line x1="27" y1="18" x2="32" y2="24"/></g><ellipse cx="19" cy="13" rx="12" ry="7" class="bb"/><circle cx="32" cy="13" r="5" class="bb"/><circle cx="34" cy="11.5" r="1.4" class="be"/></svg>`;
const svgPage = w => `<svg viewBox="0 0 22 28" width="${w}" height="${Math.round(w*28/22)}" aria-hidden="true"><path d="M2 1h12l6 6v20H2z" class="pg"/><path d="M14 1v6h6" class="pgf"/><line x1="5" y1="12" x2="17" y2="12" class="pgl"/><line x1="5" y1="16" x2="17" y2="16" class="pgl"/><line x1="5" y1="20" x2="13" y2="20" class="pgl"/></svg>`;

function place(el,p){ if(el) el.style.left=`calc((100% - 56px) * ${p/100})`; }
function stageFloat(txt,plus){ const d=document.createElement("div"); d.className="sfloat "+(plus?"plus":"minus"); d.textContent=txt; $("stage").appendChild(d); setTimeout(()=>d.remove(),1000); }
function endSoon(){ Q.over=true; Q.locked=true; }

const MODES = {
  race:{
    init(g){
      g.pos=0; g.rpos=0; g.dur=RIVALS[g.opt].dur;
      $("stage").innerHTML=`<div class="lane"><span class="lname">You</span><div class="tok" id="tokMe">${SVG_PENCIL}</div><div class="finish"></div></div><div class="lane"><span class="lname" id="rvName"></span><div class="tok" id="tokRv">${SVG_WATCH}</div><div class="finish"></div></div><div class="row stagefoot"><span class="label" id="raceInfo"></span><span class="label">Streaks move you farther</span></div>`;
      $("rvName").textContent=RIVALS[g.opt].name;
    },
    tick(g,dt){ g.rpos=Math.min(100,g.rpos+dt/g.dur*100); if(g.rpos>=100){ g.result="lose"; endSoon(); } },
    onAnswer(g,ok){ if(ok){ const step=10+Math.min(Q.combo-1,2)*2; g.pos=Math.min(100,g.pos+step); stageFloat("+"+step+"%",true); if(g.pos>=100){ g.result="win"; endSoon(); } } else stageFloat("stumble",false); },
    render(g){
      place($("tokMe"),g.pos); place($("tokRv"),g.rpos);
      const h=$("tokRv").querySelector(".rh"); if(h) h.setAttribute("transform",`rotate(${(Q.t*90)%360} 12 13.5)`);
      $("raceInfo").textContent=`${Math.round(g.pos)}% to press`;
    }
  },
  clock:{
    init(g){
      g.left=30;
      $("stage").innerHTML=`<div class="clock"><div class="big" id="clkNum">30</div><div class="bar timer"><i id="clkBar" style="width:50%"></i></div></div><div class="row stagefoot"><span class="label">Right +4s · streak +5s</span><span class="label">Wrong −5s</span></div>`;
    },
    tick(g,dt){ g.left-=dt; if(g.left<=0){ g.left=0; g.result="time"; endSoon(); } },
    onAnswer(g,ok){
      const d = ok ? (Q.combo>=3?5:4) : -5;
      g.left=Math.min(60,Math.max(0,g.left+d)); stageFloat((d>0?"+":"−")+Math.abs(d)+"s", d>0);
      if(g.left<=0){ g.result="time"; endSoon(); }
    },
    render(g){ const n=$("clkNum"); n.textContent=Math.ceil(g.left); n.classList.toggle("warn",g.left<10); $("clkBar").style.width=(g.left/60*100)+"%"; }
  },
  swarm:{
    init(g){
      g.lives=3; g.sq=0; g.bugT=0; g.bugDur=12;
      $("stage").innerHTML=`<div class="slane"><div class="bug" id="bug">${SVG_BUG}</div><div class="ms">${svgPage(34)}</div></div><div class="row stagefoot"><span class="pages" id="pages">${svgPage(16)}${svgPage(16)}${svgPage(16)}</span><span class="label" id="wave"></span></div>`;
    },
    onQuestion(g){ g.bugT=0; g.bugDur=Math.max(5,12-Math.floor(g.sq/5)*1.5); const b=$("bug"); if(b) b.classList.remove("squash"); },
    tick(g,dt){ g.bugT+=dt; if(g.bugT>=g.bugDur){ g.bugT=g.bugDur; if(!Q.locked) answer(null); } },
    onAnswer(g,ok){
      if(ok){ g.sq++; $("bug").classList.add("squash"); }
      else { g.lives--; stageFloat("−1 page",false); }
      if(g.lives<=0){ g.result="out"; endSoon(); }
    },
    render(g){
      const b=$("bug"); if(b) b.style.left=`calc((100% - 84px) * ${g.bugT/g.bugDur})`;
      [...$("pages").children].forEach((p,k)=>p.classList.toggle("lost",k>=g.lives));
      $("wave").textContent=`Wave ${1+Math.floor(g.sq/5)} · ${g.sq} squashed`;
    }
  }
};

function startGame(kind,opt){
  cancelAnimationFrame(raf);
  Q={mode:"game",kind,opt,g:{opt},queue:interleave(shuffle(bank().slice())),i:0,right:0,answered:0,combo:0,best:0,xp:0,missed:[],t:0,frozen:false,over:false,locked:false,last:performance.now()};
  $("qBarWrap").hidden=true; $("stage").hidden=false; $("combo").textContent="";
  show("quiz");
  MODES[kind].init(Q.g); renderQ(); if(MODES[kind].onQuestion) MODES[kind].onQuestion(Q.g);
  raf=requestAnimationFrame(loop);
}
function loop(now){
  if(!Q || Q.mode!=="game") return;
  const dt=Math.min(.1,(now-Q.last)/1000); Q.last=now;
  const M=MODES[Q.kind];
  if(!Q.frozen && !Q.over && !document.hidden){ Q.t+=dt; M.tick(Q.g,dt); }
  if(!Q) return;
  M.render(Q.g);
  if(Q.over){ if(!Q.endAt) Q.endAt=now+700; if(now>=Q.endAt){ endGame(); return; } }
  raf=requestAnimationFrame(loop);
}
function gameAnswer(q,i,ok){
  const M=MODES[Q.kind];
  Q.answered++;
  if(ok){
    Q.right++; Q.combo++; Q.best=Math.max(Q.best,Q.combo);
    const gain=5+Math.min(Q.combo-1,5); Q.xp+=gain; addXP(gain); floatXP(gain,true); comboBadges(Q.combo);
  } else { Q.combo=0; Q.missed.push(q); }
  touchDay(false); save();
  M.onAnswer(Q.g,ok);
  $("combo").textContent = Q.combo>=2 ? `×${Q.combo}` : "";
  if(Q.over) return;
  Q.frozen=true;
  if(ok) setTimeout(()=>{ if(!Q || Q.mode!=="game" || Q.over) return; Q.frozen=false; advanceGame(); }, 420);
  else showMiss(q, i===null);
}
function showMiss(q,late){
  const fb=document.createElement("div"); fb.className="feedback";
  const v=document.createElement("div"); v.className="verdict no";
  v.textContent = late ? "Too slow. That typo got through." : "Not quite. The game is paused while you read.";
  fb.appendChild(v);
  if(q.fix){ const f=document.createElement("div"); f.className="fix"; f.textContent=q.fix; fb.appendChild(f); }
  const e=document.createElement("div"); e.textContent=q.explain; fb.appendChild(e);
  const nx=document.createElement("button"); nx.type="button"; nx.className="btn blue"; nx.id="nextBtn"; nx.textContent="Continue";
  nx.onclick=()=>{ if(!Q || Q.mode!=="game") return; Q.frozen=false; Q.last=performance.now(); advanceGame(); };
  fb.appendChild(nx); $("card").appendChild(fb);
  nx.focus({preventScroll:true}); fb.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function advanceGame(){ Q.i=(Q.i+1)%Q.queue.length; renderQ(); const M=MODES[Q.kind]; if(M.onQuestion) M.onQuestion(Q.g); }

function missedPanel(list){
  const panel=document.createElement("div"); panel.className="panel";
  const h=document.createElement("h2"); h.textContent="Missed"; panel.appendChild(h);
  const ul=document.createElement("ul"); ul.className="list";
  list.slice(0,8).forEach(q=>{ const li=document.createElement("li"); li.style.flexDirection="column"; li.style.gap="2px";
    const t=document.createElement("span");
    if(q.fix) t.textContent=q.fix;
    else if(q.type==="spot") t.textContent=(q.answer===-1?"No error: ":"")+q.parts.join("");
    else if(q.prompt.includes("___")) t.textContent=q.prompt.replace("___","["+q.choices[q.answer]+"]");
    else t.textContent=q.prompt+" → "+q.choices[q.answer];
    const s=document.createElement("span"); s.className="note muted"; s.textContent=SKILL[q.skill].name+" · "+q.explain;
    li.append(t,s); ul.appendChild(li); });
  panel.appendChild(ul); return panel;
}
function endGame(){
  cancelAnimationFrame(raf);
  if(!Q || Q.mode!=="game") return;
  const g=Q.g, k=Q.kind, opt=Q.opt, el=$("summary"); el.innerHTML="";
  const acc=Q.answered?Math.round(Q.right/Q.answered*100):0;
  let eyebrow="", title="", tiles=[];
  if(k==="race"){
    const r=RIVALS[opt];
    if(g.result==="win"){
      const tm=Math.round(Q.t), prev=S.raceBest[opt], nb=!prev||tm<prev;
      S.raceWins[opt]=true; if(nb) S.raceBest[opt]=tm;
      eyebrow="Made the deadline"; title=`You beat ${r.obj}.`;
      tiles=[["Time",tm+"s",nb?"personal best":`best ${S.raceBest[opt]}s`],["Correct",Q.right,`of ${Q.answered}`],["Accuracy",acc+"%","this race"]];
      award(opt); celebrate();
      const nxt=Object.keys(RIVALS).find(id=>RIVALS[id].needs===opt);
      if(nxt && !prev) toast("Unlocked: "+RIVALS[nxt].name);
    } else {
      eyebrow="Missed the deadline"; title = g.result==="quit" ? "Race abandoned." : `${r.name} got there first.`;
      tiles=[["Distance",Math.round(g.pos)+"%","of the way"],["Correct",Q.right,`of ${Q.answered}`],["Accuracy",acc+"%","this race"]];
    }
  } else if(k==="clock"){
    const nb=Q.right>(S.bestLight||0); if(nb) S.bestLight=Q.right;
    if(Q.right>=20) award("clock20");
    eyebrow="Time's up"; title = nb&&Q.right>0 ? "New personal best." : Q.right>=15 ? "Fast and sharp." : "Good warm-up.";
    tiles=[["Correct",Q.right,`of ${Q.answered}`],["Lasted",Math.round(Q.t)+"s","on the clock"],["Best",S.bestLight||0,"correct"]];
    if(nb&&Q.right>0) celebrate();
  } else {
    const nb=g.sq>(S.bestSwarm||0); if(nb) S.bestSwarm=g.sq;
    if(g.sq>=25) award("swarm25");
    eyebrow="Game over"; title = nb&&g.sq>0 ? "New record." : g.sq>=15 ? "The manuscript held a long time." : "The typos won this round.";
    tiles=[["Squashed",g.sq,"typos"],["Wave",1+Math.floor(g.sq/5),"reached"],["Best",S.bestSwarm||0,"squashed"]];
    if(nb&&g.sq>0) celebrate();
  }
  save();
  el.appendChild(summaryHead(eyebrow,title,Q.xp));
  el.appendChild(statTiles(tiles));
  const uniq=[...new Map(Q.missed.map(q=>[q.id,q])).values()];
  if(uniq.length) el.appendChild(missedPanel(uniq));
  let extra=null;
  if(uniq.length){ extra=document.createElement("button"); extra.className="btn ghost"; extra.textContent="Review misses"; extra.onclick=()=>start(null, interleave(shuffle(uniq.slice()))); }
  Q=null;
  el.appendChild(summaryButtons(()=>startGame(k,opt), extra, "Play again"));
  show("summary");
}

function renderArcade(){
  document.querySelectorAll("[data-ic]").forEach(e=>{ if(!e.dataset.done){ e.innerHTML={pencil:SVG_PENCIL,watch:SVG_WATCH,bug:SVG_BUG}[e.dataset.ic]; e.dataset.done="1"; } });
  const rv=$("rivals"); rv.innerHTML="";
  Object.entries(RIVALS).forEach(([id,r])=>{
    const locked = r.needs && !S.raceWins[r.needs];
    const b=document.createElement("button"); b.type="button"; b.className="rival"+(S.raceWins[id]?" won":""); b.disabled=!!locked;
    const n=document.createElement("b"); n.textContent=r.name;
    const d=document.createElement("span"); d.className="note muted";
    d.textContent = locked ? `Beat ${RIVALS[r.needs].obj} to unlock` : S.raceWins[id] ? `Won · best ${S.raceBest[id]}s` : `Reaches press in ${r.dur}s`;
    b.append(n,d); b.onclick=()=>startGame("race",id); rv.appendChild(b);
  });
  $("clockBest").textContent = S.bestLight ? `Best: ${S.bestLight} correct` : "No score yet";
  $("swarmBest").textContent = S.bestSwarm ? `Best: ${S.bestSwarm} squashed` : "No score yet";
  const bg=$("badges"); bg.innerHTML=""; let got=0;
  BADGES.forEach(b=>{
    const has=!!(S.badges&&S.badges[b.id]); if(has) got++;
    const d=document.createElement("div"); d.className="badge"+(has?" got":"");
    d.innerHTML=`<span class="stamp"></span><div><div class="bn"></div><div class="bd"></div></div>`;
    d.querySelector(".stamp").textContent=b.g; d.querySelector(".bn").textContent=b.name; d.querySelector(".bd").textContent=b.desc;
    d.setAttribute("aria-label", `${b.name}: ${b.desc}. ${has?"Earned":"Not earned yet"}.`);
    bg.appendChild(d);
  });
  $("badgeCount").textContent=`${got} of ${BADGES.length}`;
  $("arcadeSub").textContent = got ? `${got} of ${BADGES.length} badges earned. Race, beat the clock, squash typos.` : "Race your rival, beat the clock, squash typos.";
}
$("clockBtn").onclick=()=>startGame("clock");
$("swarmBtn").onclick=()=>startGame("swarm");
$("arcadeCta").onclick=()=>{ setTab("arcade"); window.scrollTo(0,0); };
document.addEventListener("keydown",e=>{
  if($("quiz").hidden || !Q) return;
  if(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA") return;
  if(Q.locked && (e.key==="Enter"||e.key===" ")){ const n=$("nextBtn"); if(n && document.activeElement!==n){ e.preventDefault(); n.click(); } return; }
  const n=parseInt(e.key,10); const q=Q.queue[Q.i];
  if(!Q.locked && q.type==="mc" && n>=1 && n<=q.choices.length) answer(n-1);
});
$("quitBtn").onclick=()=>{
  if(!Q) return goHome();
  if(Q.mode==="game"){ if(Q.answered){ if(!Q.g.result) Q.g.result="quit"; endGame(); } else goHome(); return; }
  if(Q.answered) finish(); else goHome();
};
$("startBtn").onclick=()=>start(null);

/* ---------- reset, export, import ---------- */
$("resetBtn").onclick=()=>{ $("resetConfirm").hidden=false; };
$("resetNo").onclick=()=>{ $("resetConfirm").hidden=true; };
$("resetYes").onclick=()=>{ const gen=S.gen; S=fresh(); S.gen=gen; save(); $("resetConfirm").hidden=true; renderHome(); };
$("exportBtn").onclick=()=>{
  const blob=new Blob([JSON.stringify(S)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="red-pencil-progress.json";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  $("backupNote").textContent="Exported. Keep the file somewhere safe.";
};
function loadProgress(text){
  try{
    const d=JSON.parse(text);
    if(!d || typeof d!=="object" || !d.v || typeof d.cards!=="object") throw 0;
    S=Object.assign(fresh(), d); save(); renderHome();
    $("backupNote").textContent="Progress imported."; return true;
  }catch(err){ $("backupNote").textContent="That isn't a Red Pencil export."; return false; }
}
$("pasteBtn").onclick=()=>{ const t=$("pasteBox").value.trim(); if(t && loadProgress(t)) $("pasteBox").value=""; };
$("importBtn").onclick=()=>$("importFile").click();
$("importFile").onchange=async e=>{ const f=e.target.files[0]; e.target.value=""; if(f) loadProgress(await f.text()); };

/* ---------- Claude helper (optional Cloudflare Worker) ---------- */
const AI = {ok:false, fn:null, busy:false};
const aiUrl = () => (localStorage.getItem("redpencil-ai")||"").trim();
async function callAI(prompt,{modelTier}={}){
  const url=aiUrl(); if(!url) throw {code:"not_granted"};
  let res;
  try{ res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,tier:modelTier||"smart"})}); }
  catch(e){ throw {code:"network"}; }
  if(res.status===429) throw {code:"rate_limited"};
  if(!res.ok) throw {code:"error"};
  const data=await res.json().catch(()=>null);
  if(!data || typeof data.text!=="string") throw {code:"error"};
  return data.text;
}
function parseJSON(t){
  let s=String(t).replace(/^```(?:json)?\s*/i,"").replace(/```\s*$/,"").trim();
  const a=Math.min(...["[","{"].map(c=>{const i=s.indexOf(c); return i<0?Infinity:i;}));
  const b=Math.max(s.lastIndexOf("]"),s.lastIndexOf("}"));
  if(!isFinite(a)||b<a) throw {code:"invalid_json"};
  try{ return JSON.parse(s.slice(a,b+1)); }catch(e){ throw {code:"invalid_json"}; }
}
AI.fn = Object.assign(
  async (prompt,o)=>{ const t=await callAI(prompt,o); if(o&&o.onText) o.onText({text:t}); return t; },
  {json: async (prompt,o)=>parseJSON(await callAI(prompt,o))}
);
function setupAI(){
  AI.ok = !!aiUrl();
  $("aiPanel").hidden = !AI.ok;
  $("flowBtn").disabled = !AI.ok;
  $("flowHint").textContent = AI.ok ? "The sample above is an example. Replace it with your own writing." : "Flow Lab needs the Claude helper URL (Practice tab, Settings and backup). The habits below still apply.";
  $("aiUrl").value = aiUrl();
}
function aiNote(msg, err){ const n=$("aiNote"); n.hidden=!msg; n.textContent=msg||""; n.className="note"+(err?" err":""); }
function errCopy(e){
  const c=e&&e.code;
  if(c==="not_granted") return {off:true, msg:"Add the Claude helper URL in Settings to turn this on."};
  if(c==="network") return {msg:"No connection to the helper. Check your signal and tap again."};
  if(c==="rate_limited") return {msg:"Claude is busy right now. Try again in a few minutes."};
  if(c==="invalid_json") return {msg:"The answer came back garbled. Tap again to retry."};
  return {msg:"Couldn't reach Claude. Tap again to retry."};
}
$("aiSave").onclick=()=>{
  const v=$("aiUrl").value.trim();
  if(v && !/^https:\/\//i.test(v)){ $("aiUrlNote").textContent="Use a full https:// address."; $("aiUrlNote").className="note err"; return; }
  try{ if(v) localStorage.setItem("redpencil-ai",v); else localStorage.removeItem("redpencil-ai"); }catch(e){}
  setupAI(); $("aiUrlNote").className="note"; $("aiUrlNote").textContent = v ? "Saved." : "Cleared.";
};

function validQ(o){
  if(!o||typeof o!=="object"||!SKILL[o.skill]) return null;
  const prompt=String(o.prompt||"").slice(0,300), explain=String(o.explain||"").slice(0,600);
  if(!prompt||!explain) return null;
  if(o.type==="spot"){
    if(!Array.isArray(o.parts)||o.parts.length<3||o.parts.length>6) return null;
    const parts=o.parts.map(p=>String(p)); const a=Number(o.answer);
    if(!Number.isInteger(a)||a<-1||a>=parts.length) return null;
    return {type:"spot",skill:o.skill,prompt,parts,answer:a,fix:o.fix&&a!==-1?String(o.fix).slice(0,300):undefined,explain};
  }
  if(!Array.isArray(o.choices)||o.choices.length<2||o.choices.length>4) return null;
  const choices=o.choices.map(c=>String(c).slice(0,200)); const a=Number(o.answer);
  if(!Number.isInteger(a)||a<0||a>=choices.length) return null;
  return {type:"mc",skill:o.skill,prompt,choices,answer:a,explain};
}
async function generate(topic){
  if(AI.busy||!AI.ok) return;
  AI.busy=true; $("genWeak").disabled=$("genTopic").disabled=true;
  aiNote("Writing questions… this can take up to a minute.");
  const weak = weakest(3).map(id=>SKILL[id].name);
  const misses = bank().filter(q=>S.cards[q.id]?.wrong>0).slice(-6).map(q=>q.prompt+(q.parts?" "+q.parts.join(""):""));
  const recent = bank().slice(-40).map(q=>q.parts?q.parts.join(""):q.prompt);
  const prompt =
`You write English grammar and writing-style quiz questions for an adult learner who writes professional reports and emails. Write 8 NEW questions.
${topic ? `Focus: "${topic}". Pick the best-fitting skill id for each question.` : `Focus on these weak skills: ${weak.join(", ")}.`}
${misses.length?`They recently missed questions like:\n- ${misses.join("\n- ")}\nTarget the same rules from new angles.`:""}
Allowed skill ids: ${SKILLS.map(s=>`${s.id} (${s.name})`).join(", ")}.
For "structure", test the names of sentence parts: independent vs dependent clauses, phrases, subjects, objects, simple/compound/complex/compound-complex sentences, fragments, run-ons, comma splices, conjunction types. For "flow", ask which version reads most smoothly, concisely, or with the best transition, and explain the habit behind it.
Mix two formats, about half each:
1. Multiple choice: {"type":"mc","skill":"<id>","prompt":"sentence with ___ blank or a question","choices":["a","b","c"],"answer":<0-based index>,"explain":"one or two plain sentences with the rule and a memory trick"}
2. Spot the error: {"type":"spot","skill":"<id>","prompt":"Find the error, if there is one.","parts":["sentence split","into 4","segments that","join exactly"],"answer":<index of wrong segment, or -1 if no error>,"fix":"corrected full sentence","explain":"..."}
Rules: parts concatenate to the full sentence; each part after the first begins with a space. Exactly one wrong part or none. Use -1 in about 1 of 8. Don't use spot format for flow. Use realistic sentences (work, family, hiking, travel, budgets). Test standard American English usage, not disputed style preferences. Vary difficulty from medium to hard. Make sure every answer is unambiguously correct.
Do not repeat these existing items:
- ${recent.join("\n- ")}
Reply with only a JSON array of the 8 objects.`;
  try{
    const arr = await AI.fn.json(prompt);
    const list = (Array.isArray(arr)?arr:[]).map(validQ).filter(Boolean);
    if(!list.length) throw {code:"invalid_json"};
    const stamp=Date.now().toString(36);
    list.forEach((q,i)=>{ q.id="g"+stamp+i; q.gen=1; });
    S.gen = (S.gen||[]).concat(list).slice(-400);
    save(); award("builder"); renderHome();
    aiNote(`Added ${list.length} questions. They're mixed into your next proof.`);
    $("topicIn").value="";
  }catch(e){ aiNote(errCopy(e).msg,true); }
  finally{ AI.busy=false; $("genWeak").disabled=$("genTopic").disabled=false; }
}
async function explainMore(q, picked, el, btn){
  btn.disabled=true; el.hidden=false; el.textContent="Thinking…";
  const shown = q.type==="spot" ? q.parts.join("") : q.prompt+"  Choices: "+q.choices.join(" | ");
  const mine = q.type==="spot" ? (picked===-1?"No error":q.parts[picked]) : q.choices[picked];
  const right = q.type==="spot" ? (q.answer===-1?"No error":q.parts[q.answer]) : q.choices[q.answer];
  try{
    await AI.fn(`A learner is studying English grammar. Question: ${shown}\nThey chose: "${mine}". Correct: "${right}". Short explanation already shown: ${q.explain}\nIn under 110 words, plain text with no markdown: explain the rule more deeply using correct grammar terms (like independent clause or dependent clause where relevant), why their choice was ${picked===q.answer?"right":"tempting but wrong"}, give two fresh example sentences, and one quick memory trick.`,
      {modelTier:"quick", onText:({text})=>{ el.textContent=text; }});
    btn.hidden=true;
  }catch(e){ el.textContent=errCopy(e).msg; btn.disabled=false; }
}
$("genWeak").onclick=()=>generate(null);
$("genTopic").onclick=()=>{ const t=$("topicIn").value.trim(); if(t) generate(t); };
$("topicIn").addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); $("genTopic").click(); } });

/* ---------- Flow Lab ---------- */
async function polish(){
  const text=$("flowIn").value.trim();
  const out=$("flowOut");
  if(!text){ out.innerHTML=""; const p=document.createElement("p"); p.className="note err"; p.textContent="Type or paste a sentence first."; out.appendChild(p); return; }
  if(!AI.ok) return;
  $("flowBtn").disabled=true; out.innerHTML="";
  const wait=document.createElement("div"); wait.className="panel"; wait.innerHTML=`<p class="muted">Reading your sentence… this usually takes 10 to 40 seconds.</p>`; out.appendChild(wait);
  const prompt =
`You are a friendly writing coach helping an adult improve grammar and sentence flow in professional writing. Analyze the text below.
Reply with only a JSON object with these fields:
"anatomy": array of {"text": exact substring of the original, in order, "label": one of "independent clause", "dependent clause", "relative clause", "introductory phrase", "prepositional phrase", "appositive", "transition", "list"}. Cover the main parts of the first one or two sentences only, at most 8 items.
"type": the sentence type of the first sentence: "simple", "compound", "complex", "compound-complex", or "fragment".
"works": one sentence on what already works.
"issues": array of up to 4 {"problem": short name, "why": one plain sentence on why it slows the reader, naming the grammar term involved}. Include grammar errors if any.
"rewrite": a smoother version that keeps the meaning and a professional tone.
"habit": one specific habit to practice next time, in one sentence.
Text:
"""${text.slice(0,1200)}"""`;
  try{
    const r = await AI.fn.json(prompt);
    out.innerHTML="";
    renderFlow(r, out);
    S.flowUses=(S.flowUses||0)+1; if(S.flowUses>=5) award("flow5"); save();
  }catch(e){
    out.innerHTML=""; const er=errCopy(e);
    const p=document.createElement("p"); p.className="note err"; p.textContent=er.msg; out.appendChild(p);
  }finally{ if(AI.ok) $("flowBtn").disabled=false; }
}
function renderFlow(r, out){
  if(!r||typeof r!=="object"){ const p=document.createElement("p"); p.className="note err"; p.textContent="The answer came back garbled. Tap Polish it again."; out.appendChild(p); return; }
  const mk=(tag,cls,txt)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=String(txt); return e; };
  if(Array.isArray(r.anatomy) && r.anatomy.length){
    const p=mk("div","panel"); const hd=mk("div","row"); hd.style.justifyContent="space-between";
    hd.append(mk("h3",null,"Sentence anatomy")); if(r.type) hd.append(mk("span","label",String(r.type)+" sentence"));
    p.append(hd);
    const an=mk("div","anat");
    r.anatomy.slice(0,8).forEach(a=>{ if(!a) return; const lab=String(a.label||"");
      const row=mk("div","seg2"+(/dependent|relative/i.test(lab)?" dep":"")); row.append(mk("span","label",lab), mk("span",null,a.text||"")); an.append(row); });
    p.append(an);
    const tip=mk("p","note muted","Terms explained in Guide → Sentence anatomy."); p.append(tip);
    out.append(p);
  }
  const p2=mk("div","panel");
  if(r.works){ p2.append(mk("h3",null,"What works"), mk("p",null,r.works)); }
  if(Array.isArray(r.issues) && r.issues.length){
    p2.append(mk("h3",null,"What slows the reader"));
    const ul=mk("ul","issues"); r.issues.slice(0,4).forEach(i=>{ if(!i) return; const li=mk("li"); const b=mk("b",null,(i.problem||"")+". "); li.append(b, document.createTextNode(String(i.why||""))); ul.append(li); });
    p2.append(ul);
  }
  if(r.rewrite){ p2.append(mk("h3",null,"Smoother version"), mk("div","rewrite",r.rewrite)); }
  if(r.habit){ p2.append(mk("div","habit","Habit to practice: "+r.habit)); }
  if(p2.children.length) out.append(p2);
}
$("flowBtn").onclick=polish;
$("flowClear").onclick=()=>{ $("flowIn").value=""; $("flowOut").innerHTML=""; $("flowHint").textContent=""; $("flowIn").focus(); };
$("flowIn").addEventListener("input",()=>{ $("flowHint").textContent=""; });

/* ---------- boot ---------- */
const local = lsGet("redpencil"); if(local && local.v) S = Object.assign(fresh(), local);
renderGuide(); renderHome(); show("home"); setupAI();
const h=(location.hash||"").slice(1);
setTab(TABS.includes(h)?h:(lsGet("redpencil-tab")||"practice"));
$("saveNote").textContent="Progress is stored on this phone.";
$("verNote").textContent="Version "+APP_VERSION;
if("serviceWorker" in navigator){ navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{}); }
})();
