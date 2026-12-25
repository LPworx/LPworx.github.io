'use strict';
/* everaccrue engine. Course content lives in lessons.js. */
const APP_VERSION='3.5';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const h=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
const esc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const mark=s=>esc(s).replace(/\[\[(.+?)\]\]/g,'<mark>$1</mark>');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function shuffle(a,keep){const src=a.slice();if(src.length<2)return src;let b,n=0;do{b=src.slice();for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}}while(keep&&++n<20&&b.every((v,i)=>v===src[i]));return b}

/* ---------- saved progress ---------- */
const KEY='everaccrue-v1',GOAL=40;
const LVX=[0,100,250,450,700,1000,1400,1900,2500,3200,4000,5000];
const TITLES=['Seed','Sprout','Seedling','Sapling','Young Tree','Grove','Orchard','Woodland','Forest','Old Growth','Ancient','Evergreen'];
const DEF={xp:0,done:{},streak:0,last:'',day:'',dayXp:0,badges:{},bank:[],sound:true,reviews:0,combo:0,course:'net'};
let S=Object.assign({},DEF);
try{const raw=localStorage.getItem(KEY)||localStorage.getItem('packet-trail-v1');const r=raw&&JSON.parse(raw);if(r)S=Object.assign({},DEF,r)}catch(e){}
if(!S.done||typeof S.done!=='object')S.done={};if(!S.badges||typeof S.badges!=='object')S.badges={};if(!Array.isArray(S.bank))S.bank=[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=()=>new Date().toLocaleDateString('en-CA');
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.toLocaleDateString('en-CA')};
const streak=()=>(S.last===today()||S.last===yesterday())?S.streak:0;
const dayXp=()=>S.day===today()?S.dayXp:0;
const level=()=>{let l=0;while(l<LVX.length-1&&S.xp>=LVX[l+1])l++;return l};
let R=null;
function touchStreak(){if(S.last!==today()){S.streak=S.last===yesterday()?S.streak+1:1;S.last=today()}if(S.streak>=3)award('streak3');if(S.streak>=7)award('streak7')}
function addXp(n){if(S.day!==today()){S.day=today();S.dayXp=0}const b=S.dayXp;S.xp+=n;S.dayXp+=n;if(b<GOAL&&S.dayXp>=GOAL)award('goal')}

/* ---------- badges ---------- */
const BADGES=[
 {id:'first',name:'First Sprout',desc:'Finish your first lesson.'},
 {id:'perfect',name:'Clean Run',desc:'Finish a lesson with no slips.'},
 {id:'combo5',name:'On a Roll',desc:'Reach a 5 answer combo.'},
 {id:'combo10',name:'Unbroken',desc:'Reach a 10 answer combo.'},
 {id:'quick',name:'Quick Draw',desc:'Clear a speed round with no misses.'},
 {id:'goal',name:'Daily Gardener',desc:'Hit your daily XP goal.'},
 {id:'streak3',name:'Three Days',desc:'Keep a 3 day streak.'},
 {id:'streak7',name:'Full Week',desc:'Keep a 7 day streak.'},
 {id:'review',name:'Weed Puller',desc:'Finish a review session.'},
 {id:'dns',name:'Name Keeper',desc:'Finish the Names unit.'},
 {id:'lab',name:'Homesteader',desc:'Finish the Home Lab unit.'},
 {id:'apps',name:'Good Connection',desc:'Finish the Apps That Talk unit.'},
 {id:'boss',name:'Night Shift',desc:'Survive Outage Night.'},
 {id:'agents',name:'Agent Builder',desc:'Finish the Agents unit.'},
 {id:'aiboss',name:'Loop Breaker',desc:'Survive Agent Meltdown.'},
 {id:'hwboss',name:'Bench Hero',desc:'Survive Workbench Disaster.'},
 {id:'c_net',name:'Network Ranger',desc:'Finish the Networking course.'},
 {id:'c_ai',name:'Prompt Smith',desc:'Finish the AI and Agents course.'},
 {id:'c_hw',name:'Maker',desc:'Finish the Maker Boards course.'},
 {id:'logicu',name:'Gate Keeper',desc:'Finish the Switches and Logic unit.'},
 {id:'gitu',name:'Time Traveler',desc:'Finish the Git unit.'},
 {id:'devboss',name:'Pager Duty',desc:'Survive Server Room Panic.'},
 {id:'c_dev',name:'Sysadmin',desc:'Finish the Linux, Docker, Git course.'},
 {id:'all',name:'Evergreen',desc:'Finish every course.'}];
const LEAF='<svg class="leaf" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/></svg>';
function award(id){if(S.badges[id])return;S.badges[id]=today();save();if(R)R.newBadges.push(id);const b=BADGES.find(x=>x.id===id);if(b)toast(b)}
function toast(b){const t=h(`<div class="toast">${LEAF}<div><small>Badge earned</small><b>${b.name}</b></div></div>`);$('#toasts').append(t);SFX.badge();setTimeout(()=>t.classList.add('out'),2600);setTimeout(()=>t.remove(),3100)}

/* ---------- sound ---------- */
let AC=null;
function tone(f,d,type,v,at){if(!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime+(at||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.05,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.05)}catch(e){}}
const SFX={tap(){tone(520,.05,'sine',.02)},pair(){tone(720,.09,'sine',.035)},ok(){tone(660,.1,'sine',.045);tone(990,.16,'sine',.04,.08)},bad(){tone(190,.2,'triangle',.06)},badge(){[784,988,1319].forEach((f,i)=>tone(f,.18,'sine',.035,i*.08))},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.24,'sine',.04,i*.1))}};
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}};

/* ---------- icons ---------- */
const ICON={
 on:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
 off:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
 check:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 moon:'<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
 heart:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.8 4.5c2.1 0 3.5 1.1 5.2 3 1.7-1.9 3.1-3 5.2-3 3.8 0 5.9 3.8 4.4 7.2C19.5 16.4 12 21 12 21z"/></svg>'};
const CI=d=>`<svg class="ci" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
ICON.net=CI('<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M12 7.5v4M12 11.5 6.8 16.3M12 11.5l5.2 4.8"/>');
ICON.ai=CI('<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.6 2.6M15.8 15.8l2.6 2.6M5.6 18.4l2.6-2.6M15.8 8.2l2.6-2.6"/>');
ICON.maker=CI('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>');
ICON.dev=CI('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M12.5 15H17"/>');
const LOGO='data:image/png;base64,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';

/* ---------- course index ---------- */
const COURSES=window.COURSES||[],LESSONS=[];
COURSES.forEach((co,ci)=>{co.n=ci+1;co.all=[];co.units.forEach(u=>u.lessons.forEach(l=>{l.unit=u;l.course=co;co.all.push(l);LESSONS.push(l)}))});
let CO,ALL,UNITS;
function setCourse(id){CO=COURSES.find(c=>c.id===id)||COURSES[0];ALL=CO.all;UNITS=CO.units;S.course=CO.id}
setCourse(S.course);
const BANKABLE=new Set(['choice','multi','input','blank','spot','order','match','term']);
const findStep=k=>{const p=String(k).split(':'),l=LESSONS.find(x=>x.id===p[0]),st=l&&l.steps[+p[1]];return st&&BANKABLE.has(st.t)?st:null};
S.bank=S.bank.filter(findStep);
const isOpen=i=>i===0||!!S.done[ALL[i].id]||!!S.done[ALL[i-1].id];
const app=$('#app');

/* ---------- home ---------- */
function home(focus){
 burstId++;R=null;document.body.className='home';
 const lv=level(),max=lv===TITLES.length-1,into=max?100:Math.round((S.xp-LVX[lv])/(LVX[lv+1]-LVX[lv])*100),dx=dayXp(),gp=Math.min(dx/GOAL,1),st=streak();
 const cur=ALL.findIndex((l,i)=>!S.done[l.id]&&isOpen(i)),doneN=ALL.filter(l=>S.done[l.id]).length,bankN=S.bank.length,earned=BADGES.filter(b=>S.badges[b.id]).length,nx=cur>=0?ALL[cur]:null;
 let html=`<div class="wrap">
 <header class="hdr"><div class="brand"><img src="${LOGO}" alt="" width="44" height="44"><div><div class="wm">everaccrue</div><div class="tgl">a little wiser every day</div></div></div>
 <button class="ib" id="snd" aria-label="Sound effects" aria-pressed="${S.sound}">${S.sound?ICON.on:ICON.off}</button></header>
 <section class="dash">
  <div class="tile"><small>Streak</small><b>${st}</b><span>${st===1?'day':'days'}</span></div>
  <div class="tile"><small>Level ${lv+1}</small><b class="lvn">${TITLES[lv]}</b><div class="mini"><i style="width:${into}%"></i></div><span>${S.xp} XP</span></div>
  <div class="tile ring"><div class="rg"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" class="rb"/><circle cx="20" cy="20" r="16" class="rf" stroke-dasharray="100.5" stroke-dashoffset="${(100.5*(1-gp)).toFixed(1)}" transform="rotate(-90 20 20)"/></svg><b>${gp>=1?'Done':Math.round(gp*100)+'%'}</b></div><span>${dx} / ${GOAL} XP today</span></div>
 </section>
 <div class="courses" role="tablist">${COURSES.map(co=>{const d=co.all.filter(l=>S.done[l.id]).length;return`<button class="cc ${co===CO?'on':''}" data-c="${co.id}" role="tab" aria-selected="${co===CO}">${ICON[co.id]||''}<b>${co.title}</b><span class="cp"><i style="width:${Math.round(d/co.all.length*100)}%"></i></span><small>${d}/${co.all.length}</small></button>`}).join('')}</div>
 ${nx?`<section class="next"><small>Up next · ${nx.unit.tag} · ${nx.unit.title}</small><h2>${nx.title}</h2><p>${nx.goal}</p><button class="btn" id="cont">${nx.boss?'Face the night':'Start lesson'}</button></section>`:`<section class="next"><small>${CO.title} complete</small><h2>Every lesson done</h2><p>Keep it fresh with a short review round each day.</p></section>`}
 <div class="row2"><button class="btn ghost" id="rv" ${!bankN&&!doneN?'disabled':''}>${bankN?`Review <b class="pill">${bankN}</b>`:'Practice'}</button><button class="btn ghost" id="bd">Badges <b class="pill">${earned}/${BADGES.length}</b></button></div>
 <p class="crs">Course ${CO.n} · ${CO.title} · ${doneN} of ${ALL.length} lessons</p>`;
 let n=0;
 UNITS.forEach(u=>{const ud=u.lessons.filter(l=>S.done[l.id]).length;
  html+=`<div class="unit"><div><small>${u.tag}</small><h2>${u.title}</h2><p>${u.sub}</p></div><span class="uprog ${ud===u.lessons.length?'full':''}">${ud}/${u.lessons.length}</span></div>`;
  u.lessons.forEach(l=>{const i=n++,d=S.done[l.id],open=isOpen(i),c=i===cur;
   html+=`<button class="node o${i%4} ${d?'done':''} ${c?'cur':''} ${l.boss?'boss':''}" data-i="${i}" ${open?'':'disabled'}><span class="dot">${d?ICON.check:l.boss?ICON.moon:i+1}</span><span class="nl"><b>${l.title}</b><span>${l.blurb}</span>${d?`<em>${'★'.repeat(d)}<i>${'★'.repeat(3-d)}</i></em>`:c?'<em class="here">Up next</em>':''}</span></button>`})});
 html+=`<footer class="ft"><button class="lnk" id="rs">Reset progress</button><span>v${APP_VERSION}</span></footer></div>`;
 app.innerHTML=html;
 $$('.node',app).forEach(b=>b.onclick=()=>{SFX.tap();startLesson(+b.dataset.i)});
 const cb=$('#cont');if(cb)cb.onclick=()=>{SFX.tap();startLesson(cur)};
 $('#rv').onclick=()=>{SFX.tap();startReview()};
 $('#bd').onclick=badgeSheet;
 $$('.cc',app).forEach(x=>x.onclick=()=>{if(x.dataset.c===CO.id)return;SFX.tap();setCourse(x.dataset.c);save();home()});
 const sb=$('#snd');sb.onclick=()=>{S.sound=!S.sound;save();sb.innerHTML=S.sound?ICON.on:ICON.off;sb.setAttribute('aria-pressed',S.sound);SFX.tap()};
 let armed=false;const rs=$('#rs');rs.onclick=()=>{if(!armed){armed=true;rs.textContent='Tap again to erase all progress';return}S=Object.assign({},DEF,{sound:S.sound,course:CO.id,done:{},badges:{},bank:[]});save();home()};
 window.scrollTo(0,0);
 if(focus){const c=$('.node.cur');if(c&&+c.dataset.i>1)c.scrollIntoView({block:'center'})}
}
function sheet(inner){const s=h(`<div class="sheet" role="dialog" aria-modal="true"><div class="sh">${inner}</div></div>`);document.body.append(s);s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-close]'))s.remove()});return s}
function badgeSheet(){SFX.tap();sheet(`<h2>Badges</h2><p class="sub">${BADGES.filter(b=>S.badges[b.id]).length} of ${BADGES.length} earned</p><div class="bgrid">${BADGES.map(b=>`<div class="bdg ${S.badges[b.id]?'got':''}">${LEAF}<b>${b.name}</b><span>${b.desc}</span></div>`).join('')}</div><button class="btn" data-close>Close</button>`)}

/* ---------- lesson flow ---------- */
function newRun(L,list,extra){return Object.assign({mode:'lesson',L,list,s:0,miss:0,xp:0,combo:S.combo||0,best:0,hearts:L.boss?3:0,newBadges:[],seen:{}},extra)}
function startLesson(i){const L=ALL[i];R=newRun(L,L.steps.map((st,k)=>({st,key:L.id+':'+k})),{idx:i});intro()}
function startReview(){
 let keys=shuffle(S.bank.filter(findStep)).slice(0,6);
 if(keys.length<4){const pool=[];LESSONS.forEach(l=>{if(S.done[l.id])l.steps.forEach((st,k)=>{const key=l.id+':'+k;if(BANKABLE.has(st.t)&&!keys.includes(key))pool.push(key)})});keys=keys.concat(shuffle(pool).slice(0,6-keys.length))}
 if(!keys.length)return;
 const L={id:'review',title:S.bank.length?'Review':'Practice',goal:S.bank.length?'Questions you missed, plus a few to keep fresh. Get one right first try and it leaves your review pile.':'A mixed round from lessons you have finished.',unit:{tag:'Practice',title:'Review'}};
 R=newRun(L,keys.map(k=>({st:findStep(k),key:k})),{mode:'review'});intro();
}
function intro(){
 document.body.className='';const L=R.L,best=S.done[L.id];
 app.innerHTML=`<div class="intro ${L.boss?'boss':''}"><button class="x" id="qx" aria-label="Back to the trail">✕</button>
 <div class="ibody"><small>${L.course?L.course.title+' · ':''}${L.unit.tag} · ${L.unit.title}</small><h1>${L.title}</h1><p>${L.goal}</p>
 <div class="im"><span>${R.list.length} steps</span>${L.boss?`<span class="hs">${ICON.heart}${ICON.heart}${ICON.heart}</span>`:''}<span>${best?'Best '+'★'.repeat(best):R.mode==='review'?'Up to +10 XP each':'New lesson'}</span></div>
 ${L.boss?'<p class="warn">Every wrong call costs a heart. Lose all three and the night wins.</p>':''}</div>
 <div class="foot"><button class="btn" id="go">${L.boss?'Begin':'Start'}</button></div></div>`;
 $('#qx').onclick=()=>home(true);$('#go').onclick=()=>{SFX.tap();step()};
 window.scrollTo(0,0);
}
const OKW=['Nice.','Exactly.','Spot on.','Correct.','Yes.','Right.'];
function fb(kind,msg){const f=$('#fb');if(!f)return;if(!kind){f.className='fb';f.innerHTML='';return}f.className='fb '+kind;f.innerHTML=`<b>${kind==='ok'?OKW[Math.random()*OKW.length|0]:kind==='bad'?'Not quite.':'Heads up.'}</b> ${msg||''}`}
function meta(hit){const m=$('#meta');if(!m)return;
 if(R.L.boss){m.innerHTML=[0,1,2].map(i=>`<span class="hrt ${i<R.hearts?'':'lost'} ${hit&&i===R.hearts?'hit':''}">${ICON.heart}</span>`).join('');return}
 m.innerHTML=R.combo>=2?`<span class="combo">${R.combo}× combo</span>`:`<span class="xpn">+${R.xp} XP</span>`}
function floatXp(t){const f=$('.foot');if(!f)return;const s=h(`<span class="float">${t}</span>`);f.append(s);setTimeout(()=>s.remove(),1100)}
function step(){
 burstId++;
 const {st,key}=R.list[R.s],total=R.list.length,last=R.s===total-1,rev=!!R.seen[R.s];
 app.innerHTML=`<div class="lesson ${R.L.boss?'boss':''}"><div class="lbar"><button class="x" id="qx" aria-label="Leave">✕</button><button class="x nav" id="pv" aria-label="Previous step" ${R.s?'':'disabled'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div class="track"><i style="width:${R.s/total*100}%"></i></div><button class="x nav" id="nv" aria-label="Next step" ${rev?'':'disabled'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button><div class="meta" id="meta"></div></div>
 <div class="stage" id="stage"></div>
 <div class="foot"><div class="fb" id="fb" role="status" aria-live="polite"></div><button class="btn" id="go" disabled>Continue</button></div></div>`;
 $('#qx').onclick=confirmQuit;meta();
 $('#pv').onclick=()=>{if(R.s>0){SFX.tap();R.s--;step()}};
 $('#nv').onclick=()=>{if(!R.seen[R.s])return;SFX.tap();R.s++;if(R.s>=total)finish();else step()};
 const stage=$('#stage'),go=$('#go');let solved=false,miss=false;
 const mark=()=>{if(!R.seen[R.s]){R.seen[R.s]=1;const n=$('#nv');if(n)n.disabled=false}};
 const cont=()=>{mark();go.disabled=false;go.textContent=last?'Finish':'Continue';go.onclick=()=>{SFX.tap();R.s++;if(R.s>=total)finish();else step()};go.focus({preventScroll:true})};
 const c={
  ready(){solved=true;cont()},
  check(fn){go.textContent='Check';go.disabled=true;go.onclick=()=>{if(!solved)fn()}},
  can(v){if(!solved)go.disabled=!v},
  done(msg){if(solved)return;solved=true;if(rev){fb('ok',msg);SFX.ok();cont();return}let gain;
   if(!miss){R.combo++;R.best=Math.max(R.best,R.combo);gain=10+(R.combo>=3?5:0);if(R.mode==='review')S.bank=S.bank.filter(k=>k!==key)}else gain=5;
   S.combo=R.combo;save();R.xp+=gain;if(R.combo>=5)award('combo5');if(R.combo>=10)award('combo10');
   fb('ok',msg);floatXp('+'+gain+(gain>10?' combo':''));SFX.ok();meta();cont()},
  wrong(msg){if(rev){SFX.bad();if(msg)fb('bad',msg);return}miss=true;R.miss++;R.combo=0;S.combo=0;if(BANKABLE.has(st.t)&&!S.bank.includes(key)){S.bank.push(key);save()}
   SFX.bad();buzz();if(msg)fb('bad',msg);
   if(R.L.boss){R.hearts--;meta(true);if(R.hearts<=0){solved=true;go.disabled=true;$$('#stage button').forEach(b=>b.disabled=true);setTimeout(failed,1300)}}else meta()},
  tip(msg){fb('tip',msg)},
  bonus(n,label){if(rev)return;R.xp+=n;floatXp('+'+n+' '+label);meta()},
  flag(id){if(!rev)award(id)},
  clear(){fb('','')}};
 RENDER[st.t](stage,st,c);
 if(rev&&st.t!=='read')fb('tip','Practice round. You already did this step, so answers here do not change your score. Use the arrow to skip ahead.');
 window.scrollTo(0,0);
}
function confirmQuit(){if(!R||R.s===0){home(true);return}const s=sheet(`<h2>Leave this ${R.mode==='review'?'review':'lesson'}?</h2><p class="sub">You will lose the XP from this run.</p><div class="row2"><button class="btn ghost" data-close>Keep going</button><button class="btn" id="lv">Leave</button></div>`);$('#lv',s).onclick=()=>{s.remove();home(true)}}
function finish(){
 const L=R.L,rev=R.mode==='review';let stars=0,bonus=0;
 if(!rev){stars=L.boss?R.hearts:(R.miss===0?3:R.miss<=2?2:1);bonus=stars===3?20:stars===2?10:0}else bonus=R.miss===0?10:0;
 const gain=R.xp+bonus,lv0=level();
 addXp(gain);touchStreak();
 if(!rev){S.done[L.id]=Math.max(S.done[L.id]||0,stars);award('first');if(R.miss===0)award('perfect');if(L.badge)award(L.badge);if(L.unit.badge&&L.unit.lessons.every(x=>S.done[x.id]))award(L.unit.badge);if(L.course.all.every(x=>S.done[x.id]))award(L.course.badge);if(LESSONS.every(x=>S.done[x.id]))award('all')}
 else{S.reviews=(S.reviews||0)+1;award('review')}
 save();
 const up=level()>lv0,dx=dayXp(),next=!rev&&R.idx+1<L.course.all.length?L.course.all[R.idx+1]:null;
 const title=rev?'Review done':L.boss?(L.win||'Boss cleared'):up?'Level up':stars===3?'Flawless':'Lesson clear';
 const nb=R.newBadges.map(id=>BADGES.find(b=>b.id===id)).filter(Boolean);
 document.body.className='home';
 app.innerHTML=`<div class="fin"><h1>${title}</h1>
 ${rev?`<p class="sub">${R.list.length-R.miss>0?S.bank.length+' left in your review pile.':''}</p>`:`<div class="stars">${[0,1,2].map(i=>`<span style="animation-delay:${.15+i*.15}s" class="${i<stars?'':'off'}">★</span>`).join('')}</div>`}
 <div class="sum"><div><b>+${gain}</b><span>XP${bonus?` (+${bonus} bonus)`:''}</span></div><div><b>${R.best}</b><span>best combo</span></div><div><b>${L.boss?R.hearts:R.miss}</b><span>${L.boss?'hearts left':'slips'}</span></div></div>
 <div class="gl"><span>Daily goal</span><div class="track"><i style="width:${Math.min(dx/GOAL,1)*100}%"></i></div><span>${dx>=GOAL?'Met':dx+'/'+GOAL}</span></div>
 ${up?`<p class="lvup">You grew into a <b>${TITLES[level()]}</b>.</p>`:''}
 ${nb.length?`<div class="nb">${nb.map(b=>`<div>${LEAF}<span><b>${b.name}</b><small>${b.desc}</small></span></div>`).join('')}</div>`:''}
 <div class="fbtns">${next?`<button class="btn" id="nl">Next: ${next.title}</button>`:''}<button class="btn ${next?'ghost':''}" id="bk">Back to the trail</button></div></div>`;
 $('#bk').onclick=()=>home(true);if(next)$('#nl').onclick=()=>{SFX.tap();startLesson(R.idx+1)};
 SFX.win();burst();window.scrollTo(0,0);
}
function failed(){
 const n=R.s+1,idx=R.idx;
 app.innerHTML=`<div class="fin"><h1>${R.L.lose||'Out of hearts'}</h1><p class="sub">Out of hearts on step ${n} of ${R.list.length}. Each incident you saw is now in your review pile, and every retry gets easier.</p><div class="fbtns"><button class="btn" id="rt">Try again</button><button class="btn ghost" id="bk">Back to the trail</button></div></div>`;
 $('#rt').onclick=()=>startLesson(idx);$('#bk').onclick=()=>home(true);
}
let burstId=0;
function burst(){
 const id=++burstId;if(RM)return;const cv=$('#fx'),x=cv.getContext('2d'),W=innerWidth,H=innerHeight,dp=devicePixelRatio||1;cv.width=W*dp;cv.height=H*dp;x.setTransform(dp,0,0,dp,0,0);
 const cols=['#8fae6f','#a6cf86','#ece6d6','#5d7748'];
 const ps=Array.from({length:60},()=>({x:W/2,y:H*.3,vx:(Math.random()-.5)*10,vy:-Math.random()*10-3,s:5+Math.random()*6,c:cols[Math.random()*4|0],r:Math.random()*6,vr:(Math.random()-.5)*.3}));
 let f=0;(function tick(){x.clearRect(0,0,W,H);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.vx*=.99;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.beginPath();x.ellipse(0,0,p.s,p.s*.45,0,0,Math.PI*2);x.fill();x.restore()});if(++f<120&&id===burstId)requestAnimationFrame(tick);else x.clearRect(0,0,W,H)})();
}

/* ---------- step types ---------- */
function opts(w,st,c,hint){shuffle(st.o.map((t,i)=>[t,i]),true).forEach(([t,i],n)=>{const o=h(`<button class="opt"><span class="key">${n+1}</span><span>${t}</span></button>`);
 o.onclick=()=>{if(i===st.a){o.classList.add('ok');$$('.opt',w).forEach(x=>x.disabled=true);c.done(st.why)}else{o.classList.add('bad');o.disabled=true;c.wrong(st.hint||hint)}};w.append(o)})}
const RENDER={
 read(b,st,c){b.innerHTML=`<h2>${st.title}</h2><div class="prose">${st.body}</div>${st.ex?`<pre class="code ex">${mark(st.ex)}</pre>`:''}`;c.ready()},
 explore(b,st,c){
  const keys=[...new Set(st.code.filter(x=>x[1]).map(x=>x[1]))],seen=new Set();
  b.innerHTML=`<h2>${st.title}</h2><div class="prose"><p>${st.intro}</p></div><pre class="code tapcode">${st.code.map(([t,k])=>k?`<button class="tap" data-k="${k}">${esc(t)}</button>`:esc(t)).join('')}</pre><div class="tip" id="tip"><span class="cnt">0 of ${keys.length}</span><p>Tap a highlighted part to learn what it does.</p></div>`;
  $$('.tap',b).forEach(t=>t.onclick=()=>{const k=t.dataset.k,first=!seen.has(k);seen.add(k);$$('.tap',b).forEach(x=>{x.classList.toggle('on',x.dataset.k===k);if(seen.has(x.dataset.k))x.classList.add('seen')});
   const [lab,txt]=st.tips[k];$('#tip',b).innerHTML=`<span class="cnt">${seen.size} of ${keys.length}</span><b>${lab}</b><p>${txt}</p>`;first?SFX.pair():SFX.tap();if(seen.size===keys.length)c.ready()});
 },
 choice(b,st,c){b.innerHTML=`<div class="q">${st.q}</div>${st.code?`<pre class="code">${mark(st.code)}</pre>`:''}<div class="opts"></div>`;opts($('.opts',b),st,c,'Not that one. Try again.')},
 multi(b,st,c){
  b.innerHTML=`<div class="q">${st.q}</div><p class="sub">Select all that apply, then check.</p><div class="opts grid2"></div>`;
  const w=$('.opts',b),sel=new Set(),ans=new Set(st.a);
  const items=shuffle(st.o.map((t,i)=>[t,i]),true).map(([t,i])=>{const o=h(`<button class="opt chk" aria-pressed="false"><span class="box"></span><span>${t}</span></button>`);o.dataset.i=i;
   o.onclick=()=>{sel.has(i)?sel.delete(i):sel.add(i);o.classList.toggle('sel',sel.has(i));o.setAttribute('aria-pressed',sel.has(i));items.forEach(x=>x.classList.remove('bad'));c.clear();c.can(sel.size>0);SFX.tap()};w.append(o);return o});
  c.check(()=>{const right=[...sel].filter(i=>ans.has(i)).length,bad=sel.size-right,missing=ans.size-right;
   if(!bad&&!missing){items.forEach(o=>{o.disabled=true;if(sel.has(+o.dataset.i))o.classList.add('ok')});c.done(st.why)}
   else{items.forEach(o=>{const i=+o.dataset.i;if(sel.has(i)&&!ans.has(i))o.classList.add('bad')});c.wrong(`${right} right${bad?`, ${bad} wrong`:''}${missing?`, ${missing} still missing`:''}. Adjust and check again.`)}});
 },
 input(b,st,c){
  b.innerHTML=`<div class="q">${st.q}</div>${st.code?`<pre class="code">${mark(st.code)}</pre>`:''}<input class="field" id="inp" ${st.num?'inputmode="numeric"':''} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${st.ph||'Type your answer'}" aria-label="Your answer">`;
  const f=$('#inp',b),norm=v=>v.toLowerCase().replace(/\s+/g,'');
  const test=()=>{if(st.accept.map(norm).includes(norm(f.value))){f.classList.add('ok');f.disabled=true;c.done(st.why)}else{f.classList.remove('bad');void f.offsetWidth;f.classList.add('bad');c.wrong(st.hint)}};
  f.oninput=()=>{c.can(f.value.trim()!=='');f.classList.remove('bad')};
  f.onkeydown=e=>{if(e.key==='Enter'&&f.value.trim()){e.preventDefault();test()}};
  c.check(test);setTimeout(()=>f.focus({preventScroll:true}),60);
 },
 order(b,st,c){
  b.innerHTML=`<div class="q">${st.q}</div><div class="slots" id="sl"></div><div class="bank" id="bk"></div>`;
  const pool=shuffle(st.items,true);let placed=[];
  const draw=()=>{const sl=$('#sl',b),bk=$('#bk',b);if(!bk)return;sl.innerHTML=placed.length?'':'<div class="empty">Tap the steps below in order. Tap a placed step to send it back.</div>';
   placed.forEach((t,k)=>{const o=h(`<button class="opt slot"><span class="n">${k+1}</span><span>${t}</span></button>`);o.onclick=()=>{placed.splice(k,1);c.clear();SFX.tap();draw()};sl.append(o)});
   bk.innerHTML='';pool.filter(t=>!placed.includes(t)).forEach(t=>{const o=h(`<button class="opt">${t}</button>`);o.onclick=()=>{placed.push(t);SFX.tap();draw()};bk.append(o)});
   c.can(placed.length===st.items.length)};
  c.check(()=>{const good=placed.filter((t,k)=>t===st.items[k]).length,slots=$$('#sl .opt',b);
   if(good===st.items.length){slots.forEach(o=>{o.classList.add('ok');o.disabled=true});$('#bk',b).remove();c.done(st.why)}
   else{slots.forEach((o,k)=>{if(placed[k]!==st.items[k])o.classList.add('bad')});c.wrong(`${good} of ${st.items.length} are in the right spot. Tap the red ones to send them back.`)}});
  draw();
 },
 match(b,st,c){
  b.innerHTML=`<div class="q">${st.q}</div><div class="pairs"><div class="mcol" id="lc"></div><div class="mcol" id="rc"></div></div>`;
  let sl=null,sr=null,left=0;
  const pick=(o,side)=>{if(o.disabled)return;SFX.tap();if(side==='l'){if(sl)sl.classList.remove('sel');sl=sl===o?null:o}else{if(sr)sr.classList.remove('sel');sr=sr===o?null:o}if(side==='l'&&sl)sl.classList.add('sel');if(side==='r'&&sr)sr.classList.add('sel');
   if(sl&&sr){const A=sl,B=sr;sl=sr=null;A.classList.remove('sel');B.classList.remove('sel');
    if(A.dataset.i===B.dataset.i){[A,B].forEach(x=>{x.classList.add('ok');x.disabled=true});SFX.pair();c.clear();if(++left===st.pairs.length)c.done(st.why)}
    else{[A,B].forEach(x=>x.classList.add('bad'));setTimeout(()=>[A,B].forEach(x=>x.classList.remove('bad')),450);c.wrong('Those two do not belong together.')}}};
  st.pairs.forEach(([a],i)=>{const o=h(`<button class="opt mono">${a}</button>`);o.dataset.i=i;o.onclick=()=>pick(o,'l');$('#lc',b).append(o)});
  shuffle(st.pairs.map((p,i)=>[p[1],i]),true).forEach(([t,i])=>{const o=h(`<button class="opt">${t}</button>`);o.dataset.i=i;o.onclick=()=>pick(o,'r');$('#rc',b).append(o)});
 },
 rapid(b,st,c){
  const cards=shuffle(st.cards),sec=st.sec||6;let k=0,lock=true,miss=0,t0=0;
  b.innerHTML=`<div class="q">${st.q}</div><div class="rhead"><span id="cn"></span>${st.timed?'<span>Inside the timer: +2 XP</span>':''}</div><div id="cd"></div><div class="bk ${st.buckets.length===2?'two':''}" id="bk"></div><div class="rwhy" id="rw"></div>`;
  const bk=$('#bk',b);st.buckets.forEach((x,i)=>{const o=h(`<button class="opt bucket">${x}</button>`);o.dataset.i=i;bk.append(o)});
  const show=()=>{const cd=cards[k];$('#cn',b).textContent=`Card ${k+1} of ${cards.length}`;$('#cd',b).innerHTML=`<div class="rcard"><b class="${cd[0].length>26?'long':''}">${cd[0]}</b>${cd[1]?`<span>${cd[1]}</span>`:''}${st.timed?`<i class="tbar" style="animation-duration:${sec}s"></i>`:''}</div>`;$$('.bucket',bk).forEach(x=>x.className='opt bucket');$('#rw',b).textContent='';t0=performance.now();lock=false};
  const next=()=>{if(!b.isConnected)return;k++;if(k>=cards.length){$('#cd',b).innerHTML='';$('#cn',b).textContent='';bk.remove();$('#rw',b).textContent='';if(st.timed&&!miss)c.flag('quick');c.done(miss?`Round done with ${miss} slip${miss>1?'s':''}.`:'Clean sweep.')}else show()};
  $$('.bucket',bk).forEach(o=>o.onclick=()=>{if(lock)return;lock=true;const cd=cards[k];
   if(+o.dataset.i===cd[2]){o.classList.add('ok');SFX.pair();if(st.timed&&performance.now()-t0<sec*1000)c.bonus(2,'fast');$('#rw',b).textContent=cd[3]||'';setTimeout(next,cd[3]?1200:450)}
   else{miss++;o.classList.add('bad');$$('.bucket',bk)[cd[2]].classList.add('ok');$('#rw',b).textContent=cd[3]||'';c.wrong('');setTimeout(next,2000)}});
  show();
 },
 blank(b,st,c){
  let n=0;
  b.innerHTML=`<div class="q">${st.q}</div><pre class="code">${st.code.split(/(\{\d\})/).map(p=>{const m=p.match(/^\{(\d)\}$/);return m?`<span class="blank" data-b="${m[1]}">     </span>`:mark(p)}).join('')}</pre><div class="bank row" id="bk"></div>`;
  const draw=()=>{$$('.blank',b).forEach(x=>x.classList.toggle('act',+x.dataset.b===n));const bk=$('#bk',b);bk.innerHTML='';if(n>=st.blanks.length)return;
   shuffle(st.blanks[n]).forEach(t=>{const o=h(`<button class="opt chip mono">${esc(t)}</button>`);o.onclick=()=>{if(t===st.blanks[n][0]){const sp=$(`.blank[data-b="${n}"]`,b);sp.textContent=t;sp.classList.add('fill');SFX.pair();c.clear();n++;draw();if(n>=st.blanks.length)c.done(st.why)}else{o.classList.add('bad');o.disabled=true;c.wrong((st.hints&&st.hints[n])||'That does not fit there.')}};bk.append(o)})};
  draw();
 },
 spot(b,st,c){
  b.innerHTML=`<div class="q">${st.q}</div><div class="lines">${st.lines.map((l,i)=>`<button class="line" data-i="${i}"><span class="ln">${i+1}</span><code>${mark(l)}</code></button>`).join('')}</div>`;
  $$('.line',b).forEach(o=>o.onclick=()=>{if(+o.dataset.i===st.bad){o.classList.add('ok');$$('.line',b).forEach(x=>x.disabled=true);c.done(st.why)}else{o.classList.add('bad');o.disabled=true;c.wrong(st.hint||'That line is fine. Look again.')}});
 },
 term(b,st,c){
  b.innerHTML=`${st.title?`<h2>${st.title}</h2>`:''}<div class="prose"><p>${st.intro}</p></div><div class="term"><div class="tb"><i></i><i></i><i></i><span>${st.host||'luke@latitude'}</span></div><div class="out" id="out"><span class="dim">Tap a command below to run it.</span></div></div><div class="cmds" id="cm"></div><div id="tq"></div>`;
  const out=$('#out',b),runs=st.cmds.map(()=>0);let busy=false,asked=false;
  const ready=()=>{const need={};(st.need||[0]).forEach(i=>need[i]=(need[i]||0)+1);return Object.keys(need).every(i=>runs[i]>=need[i])};
  st.cmds.forEach((cm,i)=>{const o=h(`<button class="cmd"><span>$</span> ${esc(cm.c)}</button>`);
   o.onclick=async()=>{if(busy)return;busy=true;$$('.cmd',b).forEach(x=>x.disabled=true);SFX.tap();
    if(!runs.some(Boolean))out.innerHTML='';const line=document.createElement('span');line.className='pr';out.append(line);
    const txt='$ '+cm.c;if(RM)line.textContent=txt;else for(let j=1;j<=txt.length;j++){line.textContent=txt.slice(0,j);await wait(12)}
    const outs=[].concat(cm.out),res=outs[Math.min(runs[i],outs.length-1)];runs[i]++;await wait(RM?0:200);
    const r=document.createElement('span');r.className='res';r.innerHTML=mark(res);out.append(r);out.scrollTop=out.scrollHeight;o.classList.add('ran');
    busy=false;$$('.cmd',b).forEach(x=>x.disabled=false);
    if(!asked&&ready()){asked=true;const q=$('#tq',b);q.innerHTML=`<div class="q sm">${st.q}</div><div class="opts"></div>`;opts($('.opts',q),st,c,'Not that one. Read the output again.');q.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})}};
   $('#cm',b).append(o)});
 },
 sim(b,st,c){SIMS[st.k](b,c)}
};

/* ---------- simulations ---------- */
const SIMS={
 route(b,c){
  const dest='203.0.113.7',stops=['Phone','Home','ISP','Salt Lake','Server'];
  const H=[{n:'Your home router',rows:[['192.168.1.0 to 192.168.1.255','192.168.1.0/24','This house','203.0.113.7 is not inside your home range.'],['Everything else','0.0.0.0/0','Your ISP',null]]},
   {n:'Your ISP’s router',rows:[['198.51.100.0 to 198.51.100.255','198.51.100.0/24','Denver link','203.0.113.7 starts with 203, not 198.'],['203.0.113.0 to 203.0.113.255','203.0.113.0/24','Salt Lake link',null],['Everything else','0.0.0.0/0','Backbone','Everything else matches too, but routers always pick the most specific match.']]},
   {n:'Salt Lake router',rows:[['203.0.113.0 to 203.0.113.127','203.0.113.0/25','Rack A',null],['203.0.113.128 to 203.0.113.255','203.0.113.128/25','Rack B','.7 is below .128, so it belongs to the lower half.']]}];
  let k=0;
  b.innerHTML=`<h2>Packet courier</h2><div class="prose"><p>You are the router. Pick the row of the routing table that matches the packet’s destination.</p></div><div class="sim"><div class="pkt"><span>Packet headed to</span><b>${dest}</b></div><div class="trail" id="tr"></div><div class="rt" id="rt"></div></div>`;
  const draw=()=>{$('#tr',b).innerHTML=stops.map((s,i)=>`<span class="${i<k+1?'past':''} ${i===k+1?'here':''}">${s}</span>`).join('');
   if(k>=H.length){$('#rt',b).innerHTML='<div class="say">Delivered to rack A. Three routers made three choices, and none of them knew the whole path.</div>';return}
   const r=H[k];$('#rt',b).innerHTML=`<div class="rtn">${r.n}<small>routing table</small></div>`+r.rows.map((x,i)=>`<button class="opt row" data-i="${i}"><span><b>${x[0]}</b><small>${x[1]}</small></span><span class="to">to ${x[2]}</span></button>`).join('');
   $$('.row',b).forEach(o=>o.onclick=()=>{const x=r.rows[+o.dataset.i];if(!x[3]){SFX.pair();c.clear();k++;draw();if(k>=H.length)c.done('Each router only knows its next hop. Together they deliver the packet.')}else{o.classList.add('bad');o.disabled=true;c.wrong(x[3])}})};
  draw();
 },
 dns(b,c){
  const hops=[['Your phone','','Asks: what is the IP for lpworx.com?'],['Resolver','your ISP or 1.1.1.1','Nothing saved yet, so it asks a root server.'],['Root server','top of the tree','I do not know lpworx.com, but the .com servers do.'],['.com server','knows every .com','lpworx.com uses Cloudflare’s nameservers. Ask them.'],['Nameserver','source of truth','lpworx.com is 203.0.113.7 (an example address).']];
  b.innerHTML=`<h2>Follow the question</h2><div class="sim"><div class="hops" id="hp"></div><div class="say" id="sy">Send the question on its way.</div><button class="btn sm" id="nx">Send to the next server</button></div>`;
  let path=[0,1,2,3,4],p=-1,phase=0;const nx=$('#nx',b),say=t=>$('#sy',b).textContent=t;
  const draw=()=>{$('#hp',b).innerHTML=hops.map((x,i)=>`<div class="hop ${path[p]===i?'on':''} ${p>=0&&path.slice(0,p).includes(i)?'seen':''}"><i></i><div><b>${x[0]}</b><small>${x[1]}</small></div></div>`).join('')};
  draw();
  nx.onclick=()=>{SFX.tap();
   if(phase===0){p++;draw();say(hops[path[p]][2]);if(p===4){phase=1;say(hops[4][2]+' The resolver saves the answer on the way back.');nx.textContent='Ask again a minute later'}}
   else if(phase===1){phase=2;path=[0,1];p=0;draw();say('Second visit. '+hops[0][2]);nx.textContent='Send to the next server'}
   else{p=1;draw();say('Resolver: I remember this one. 203.0.113.7. Two hops, done.');nx.disabled=true;c.done('The first visit took four servers. The cached visit skipped root, .com and the nameserver entirely.')}};
 },
 panel(b,c){
  const T=[{t:'Make podcast.lpworx.com load from GitHub Pages at LPworx.github.io.',w:['CNAME','podcast','LPworx.github.io'],hint:'An alias that points to another name is a CNAME.'},
   {t:'GitHub wants proof you own the domain: a record named _github-pages-challenge-lpworx holding the code 7f3a9c21e0.',w:['TXT','_github-pages-challenge-lpworx','"7f3a9c21e0"'],hint:'Proof codes and other free text go in a TXT record.'}];
  const O={type:['A','CNAME','TXT','MX'],name:['@','www','podcast','_github-pages-challenge-lpworx'],val:['185.199.108.153','LPworx.github.io','"7f3a9c21e0"','mail.example.com']};
  const rows=[['A','@','185.199.108.153'],['CNAME','www','LPworx.github.io']];let k=0,f={};
  const isIP=v=>/^\d+\.\d+\.\d+\.\d+$/.test(v),fq=n=>n==='@'?'lpworx.com':n+'.lpworx.com';
  b.innerHTML=`<h2>Your DNS dashboard</h2><div class="sim"><div class="task" id="tk"></div><div class="dt" id="dt"></div><div class="form"><label>Type</label><div class="tlist" data-f="type"></div><label>Name</label><div class="tlist" data-f="name"></div><label>Content</label><div class="tlist" data-f="val"></div><button class="btn sm" id="sv">Save record</button></div></div>`;
  const draw=()=>{$('#tk',b).innerHTML=k<T.length?`<small>Task ${k+1} of ${T.length}</small><p>${T[k].t}</p>`:'<small>All tasks done</small><p>Both records are saved.</p>';
   $('#dt',b).innerHTML='<div class="dr dh"><span>Type</span><span>Name</span><span>Content</span></div>'+rows.map(r=>`<div class="dr ${r.fresh?'fresh':''}"><span>${r[0]}</span><span>${esc(r[1])}</span><span>${esc(r[2])}</span></div>`).join('');
   $$('[data-f]',b).forEach(g=>{const key=g.dataset.f;g.innerHTML=O[key].map(v=>`<button class="opt chip ${f[key]===v?'sel':''}" data-v="${esc(v)}">${esc(v)}</button>`).join('');$$('button',g).forEach(o=>o.onclick=()=>{f[key]=o.dataset.v;SFX.tap();c.clear();draw()})})};
  $('#sv',b).onclick=()=>{if(k>=T.length)return;const w=T[k].w;
   if(!f.type||!f.name||!f.val){c.tip('Pick a type, a name and the content first.');return}
   if(f.type===w[0]&&f.name===w[1]&&f.val===w[2]){const r=[f.type,f.name,f.val];r.fresh=1;rows.push(r);k++;f={};SFX.pair();c.clear();draw();if(k>=T.length){$('#sv',b).disabled=true;c.done('Resolvers can now follow podcast to GitHub, and GitHub can read your proof.')}return}
   let m;
   if(f.type==='A'&&!isIP(f.val))m=`An A record must hold an IP address. ${esc(f.val)} is not a number.`;
   else if(f.type==='CNAME'&&isIP(f.val))m='A CNAME points to another name, never to a number.';
   else if(f.type!==w[0])m=T[k].hint;
   else if(f.name!==w[1])m=`That record would answer for ${esc(fq(f.name))}. The task needs ${esc(fq(w[1]))}.`;
   else m='Right type and name. The content is not what this task needs.';
   c.wrong(m)};
  draw();
 },
 ttl(b,c){
  const seeds=[.06,.14,.22,.31,.4,.48,.57,.66,.74,.83,.92,1],O=[['1 min',60],['5 min',300],['1 hour',3600],['1 day',86400]];let ttl=3600,won=false;
  b.innerHTML=`<h2>Beat the clock</h2><div class="prose"><p>You changed your site’s IP. These 12 resolvers each cached the old answer at a random moment. <b>Get all 12 onto the new IP within 10 minutes.</b></p></div><div class="sim"><div class="tlist" id="to"></div><div class="rs" id="rs"></div><input type="range" id="tm" min="0" max="600" value="0" aria-label="Time since the change"><div class="read"><span>Time since change <b id="tl"></b></span><span>Still on old IP <b id="old"></b></span></div></div>`;
  const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const upd=()=>{const t=+$('#tm',b).value;let n=0;$('#rs',b).innerHTML=seeds.map(s=>{const nw=t>=s*ttl;if(nw)n++;return`<i class="${nw?'new':''}">${nw?'NEW':'OLD'}</i>`}).join('');$('#tl',b).textContent=fmt(t);$('#old',b).textContent=`${12-n} of 12`;if(n===12&&!won){won=true;c.done('With a short TTL every resolver refreshed inside the window. A 1 hour or 1 day TTL never could.')}};
  O.forEach(([n,v])=>{const o=h(`<button class="opt chip ${v===ttl?'sel':''}">TTL ${n}</button>`);o.onclick=()=>{ttl=v;$$('#to .opt',b).forEach(x=>x.classList.toggle('sel',x===o));SFX.tap();upd()};$('#to',b).append(o)});
  $('#tm',b).oninput=upd;upd();
 },
 poke(b,c){
  const paths=['/','/podcast','/podcast/','/nothing-here'],got=new Set();let method='GET',path='/',won=false;
  const resp={'GET /':[200,'OK','content-type: text/html','<h1>LPworx</h1>'],'GET /podcast':[301,'Moved Permanently','location: /podcast/',''],'GET /podcast/':[200,'OK','content-type: text/html','<h1>LP’s Podcast</h1>'],'GET /nothing-here':[404,'Not Found','content-type: text/html','<h1>404</h1>']};
  b.innerHTML=`<h2>Poke the server</h2><div class="prose"><p>A practice server. Send requests until you have collected <b>200, 301 and 404</b>.</p></div><div class="sim"><div class="tlist" id="mt"></div><div class="tlist" id="pt"></div><button class="btn sm" id="sd">Send request</button><pre class="code" id="out">Pick a method and a path, then send.</pre><div class="got" id="gt"></div></div>`;
  ['GET','POST'].forEach(m=>{const o=h(`<button class="opt chip ${m===method?'sel':''}">${m}</button>`);o.onclick=()=>{method=m;SFX.tap();$$('#mt .opt',b).forEach(x=>x.classList.toggle('sel',x===o))};$('#mt',b).append(o)});
  paths.forEach(p=>{const o=h(`<button class="opt chip mono ${p===path?'sel':''}">${p}</button>`);o.onclick=()=>{path=p;SFX.tap();$$('#pt .opt',b).forEach(x=>x.classList.toggle('sel',x===o))};$('#pt',b).append(o)});
  const chips=()=>{$('#gt',b).innerHTML=[200,301,404].map(n=>`<span class="${got.has(n)?'y':''}">${n}${got.has(n)?' ✓':''}</span>`).join('')};chips();
  $('#sd',b).onclick=()=>{SFX.tap();let r=resp[method+' '+path]||(method==='POST'?[405,'Method Not Allowed','allow: GET, HEAD','']:[404,'Not Found','','']);
   $('#out',b).innerHTML=`<span class="k">${method}</span> ${path} HTTP/1.1\nHost: lpworx.com\n\nHTTP/1.1 <span class="g">${r[0]} ${r[1]}</span>\n${r[2]?r[2]+'\n':''}${r[3]?'\n'+esc(r[3]):''}`;
   got.add(r[0]);chips();if(!won&&got.has(200)&&got.has(301)&&got.has(404)){won=true;c.done('You collected a success, a redirect and a miss. Browsers follow a 301 on their own, so you rarely see it.')}};
 },
 nettab(b,c){
  const rows=[['everaccrue/','document','200','3.1 kB','status: 200\ncontent-type: text/html\nserver: cloudflare\ncf-cache-status: DYNAMIC'],
   ['app.js','script','200','ServiceWorker','Answered by your service worker cache.\nNothing left the phone.'],
   ['lessons.js','script','304','0.2 kB','status: 304 Not Modified\netag: "64f1a2"\nYour saved copy was still good, so only headers came back.'],
   ['logo.png','png','404','1.2 kB','status: 404 Not Found\nNothing exists at this path. Check the file name and folder.'],
   ['items?q=lamp','fetch','CORS error','0 B','Request URL: https://ebay-proxy.example.workers.dev/items\nNo Access-Control-Allow-Origin header, so the browser hid the reply.'],
   ['Outfit.woff2','font','200','18.4 kB','status: 200\ncontent-type: font/woff2\nfrom fonts.gstatic.com']];
  const T=[['Tap the file that does not exist on the server.',3,'Check the Status column for the 400 family.'],['Tap the request that never left your phone.',1,'Check the Size column. One row was answered by a worker.'],['Tap the request your script was not allowed to read.',4,'One status is not a number at all.'],['Tap the file that was checked and found still fresh.',2,'Still fresh means Not Modified.']];
  let k=0;
  b.innerHTML=`<h2>The Network tab</h2><div class="sim"><div class="task" id="tk"></div><div class="net"><div class="nrow hd"><span>Name</span><span>Status</span><span>Size</span></div>${rows.map((r,i)=>`<button class="nrow" data-i="${i}"><span>${r[0]}</span><span class="${/^[45]|CORS/.test(r[2])?'err':''}">${r[2]}</span><span>${r[3]}</span></button>`).join('')}</div><div class="ndet" id="nd">Tap a row to see its details.</div></div>`;
  const task=()=>{$('#tk',b).innerHTML=k<T.length?`<small>Task ${k+1} of ${T.length}</small><p>${T[k][0]}</p>`:'<small>All tasks done</small><p>You read the Network tab like a developer.</p>'};task();
  $$('.nrow[data-i]',b).forEach(o=>o.onclick=()=>{const i=+o.dataset.i;$$('.nrow',b).forEach(x=>x.classList.remove('sel'));o.classList.add('sel');$('#nd',b).textContent=rows[i][4];if(k>=T.length)return;
   if(i===T[k][1]){o.classList.add('ok');SFX.pair();c.clear();k++;task();if(k>=T.length)c.done('Status and Size tell most of the story. Click any row to read its headers.')}
   else{o.classList.add('bad');setTimeout(()=>o.classList.remove('bad'),500);c.wrong(T[k][2])}});
 },
 cache(b,c){
  const L={sw:'v1',edge:'v1'},origin='v2';let shown='v1',hit='',won=false;
  b.innerHTML=`<h2>Get v2 to your phone</h2><div class="prose"><p>You pushed <code>app.js</code> v2 to GitHub, but your phone still runs v1. <b>Make the phone show v2.</b> The closest copy always answers first.</p></div><div class="sim"><div class="layers" id="ly"></div><div class="phone">Phone shows <b id="ph"></b></div><div class="acts"><button class="btn sm" id="a1">Reload app</button><button class="btn sm ghost" id="a2">Bump SW cache</button><button class="btn sm ghost" id="a3">Purge Cloudflare</button></div><div class="log" id="lg">Try a reload first and watch which layer answers.</div></div>`;
  const tag=v=>`<span class="tag ${v||'none'}">${v||'empty'}</span>`,log=t=>$('#lg',b).textContent=t;
  const draw=()=>{$('#ly',b).innerHTML=`<div class="lay ${hit==='sw'?'hit':''}"><span>1 · Service worker cache</span>${tag(L.sw)}</div><div class="lay ${hit==='edge'?'hit':''}"><span>2 · Cloudflare edge</span>${tag(L.edge)}</div><div class="lay ${hit==='origin'?'hit':''}"><span>3 · GitHub Pages origin</span>${tag(origin)}</div>`;$('#ph',b).textContent=shown;$('#ph',b).className=shown==='v2'?'good':'old'};
  draw();
  $('#a1',b).onclick=()=>{SFX.tap();
   if(L.sw){shown=L.sw;hit='sw';log('The service worker had a copy and answered at once. The request never left the phone.')}
   else if(L.edge){shown=L.edge;hit='edge';L.sw=shown;log('The worker was empty and asked Cloudflare. The edge had '+shown+' and served it, and the worker saved it.')}
   else{shown=origin;hit='origin';L.edge=L.sw=origin;log('Both caches were empty, so the request reached GitHub. A fresh copy was saved at every layer.')}
   draw();if(shown==='v2'&&!won){won=true;c.done('That is the full chain. Clear every cache between you and the origin, then reload.')}};
  $('#a2',b).onclick=()=>{SFX.tap();L.sw=null;hit='';draw();log('Cache bumped. The old worker cache is deleted. Reload to refill it.')};
  $('#a3',b).onclick=()=>{SFX.tap();L.edge=null;hit='';draw();log('Cloudflare’s copy is purged. The next request that reaches Cloudflare goes to GitHub.')};
 },
 nat(b,c){
  const pub='198.51.100.44',D={laptop:['Laptop','192.168.1.20','51544','40001'],phone:['Phone','192.168.1.31','60211','40002']},rows=[];let stage=0;
  b.innerHTML=`<h2>Be the router</h2><div class="prose"><p>Two devices share one public address, <code>${pub}</code>. Watch the NAT table as they go online.</p></div><div class="sim"><div class="nt" id="nt"></div><div class="say" id="sy">Send some traffic out.</div><div class="acts" id="ac"></div></div>`;
  const say=t=>$('#sy',b).innerHTML=t;
  const table=()=>{$('#nt',b).innerHTML='<div class="nh"><span>Inside</span><span>Outside</span></div>'+(rows.length?rows.map(r=>`<div class="nr"><span>${r[0]} ${r[1]}:${r[2]}</span><span>${pub}:${r[3]}</span></div>`).join(''):'<div class="nr"><span class="dim">Table is empty</span><span></span></div>')};
  const acts=list=>{const a=$('#ac',b);a.innerHTML='';list.forEach(([t,fn])=>{const o=h(`<button class="opt chip">${t}</button>`);o.onclick=()=>fn(o);a.append(o)})};
  const ask=(q,choices,right,msg,then)=>{say(q);acts(choices.map((t,i)=>[t,o=>{if(i===right){o.classList.add('ok');SFX.pair();c.clear();then()}else{o.classList.add('bad');o.disabled=true;c.wrong(msg)}}]))};
  const send=key=>o=>{const d=D[key];if(rows.includes(d))return;rows.push(d);o.disabled=true;o.classList.add('ok');SFX.pair();table();
   say(`${d[0]} sends from <b>${d[1]}:${d[2]}</b>. The router rewrites it to <b>${pub}:${d[3]}</b> and writes the swap in its table.`);
   if(rows.length===2&&stage===0){stage=1;setTimeout(()=>ask(`A reply arrives addressed to <b>${pub}:40002</b>. Who gets it?`,['Laptop','Phone','The router keeps it'],1,'Check the Outside column. Port 40002 belongs to one row.',
    ()=>ask(`A stranger sends a packet to <b>${pub}:22</b>, hoping to reach SSH. Who gets it?`,['Laptop','Phone','Nobody, it is dropped'],2,'No row has port 22, so the router has nowhere to send it.',
     ()=>{say('Dropped. No row in the table means no destination.');$('#ac',b).innerHTML='';c.done('That is why your home server is invisible from outside until you add port forwarding or a tunnel.')})),1400)}};
  table();acts([['Laptop opens lpworx.com',send('laptop')],['Phone opens lpworx.com',send('phone')]]);
 }
,
 tokens(b,c){
  const T=[['Hello world','Hello| world'],['Unbelievably','Un|believ|ably'],['lpworx.com','lp|wor|x|.com'],['¿Dónde está la playa?','¿|D|ónde| está| la| play|a|?'],['{"miles": 3}','{"|m|iles|":| |3|}']],seen=new Set();
  b.innerHTML=`<h2>Watch text become tokens</h2><div class="prose"><p>Tap each phrase to split it. These splits are illustrative, since every model’s tokenizer cuts a little differently.</p></div><div class="opts" id="tk"></div>`;
  T.forEach(([t,sp],i)=>{const o=h(`<button class="opt tok"><span class="tt">${esc(t)}</span><span class="tc">Tap to split</span></button>`);
   o.onclick=()=>{if(seen.has(i))return;seen.add(i);const parts=sp.split('|');o.querySelector('.tc').innerHTML=`<span class="chips">${parts.map((p,k)=>`<i class="t${k%4}">${esc(p).replace(/ /g,'·')}</i>`).join('')}</span><b>${parts.length} token${parts.length>1?'s':''}</b>`;o.classList.add('sel');SFX.pair();
    if(seen.size===T.length)c.done('Common English words are often one token. Rare words, names, other languages and code break into more pieces, and every piece counts toward cost and context.')};$('#tk',b).append(o)});
 },
 temp(b,c){
  const W=[['pepperoni',42],['mushrooms',18],['pineapple',12],['sausage',10],['olives',7],['jalapeños',5],['anchovies',3],['basil',3]];let T=1,hist=[],hot=0,run=0,stage=0;
  b.innerHTML=`<h2>Turn the dial</h2><div class="sim"><div class="task" id="tk"></div><div class="pp">The best pizza topping is <b id="pk">…</b></div><div class="bars" id="bars"></div><div class="read"><span>Temperature <b id="tv"></b></span><span>Example odds</span></div><input type="range" id="tp" min="0" max="2" step="0.1" value="1" aria-label="Temperature"><button class="btn sm" id="gen">Generate the next word</button><div class="hist" id="hs"></div></div>`;
  const probs=()=>{if(T===0)return W.map((w,i)=>i===0?1:0);const a=W.map(w=>Math.pow(w[1],1/T)),s=a.reduce((x,y)=>x+y,0);return a.map(x=>x/s)};
  const task=()=>{$('#tk',b).innerHTML=stage===0?`<small>Task 1 of 2</small><p>Keep temperature at 0.8 or higher and generate 5 words. Watch the variety. (${hot}/5)</p>`:stage===1?`<small>Task 2 of 2</small><p>Drag temperature to 0 and generate 3 words in a row. (${run}/3)</p>`:'<small>Done</small><p>Low temperature repeats the top choice. High temperature takes chances.</p>'};
  const draw=()=>{const p=probs();$('#tv',b).textContent=T.toFixed(1);$('#bars',b).innerHTML=W.map((w,i)=>`<div class="bar"><span>${w[0]}</span><span class="bt"><i style="width:${(p[i]*100).toFixed(1)}%"></i></span><em>${Math.round(p[i]*100)}%</em></div>`).join('');task()};
  $('#tp',b).oninput=e=>{T=Math.round(+e.target.value*10)/10;if(T>0)run=0;draw()};
  $('#gen',b).onclick=()=>{const p=probs();let r=Math.random(),i=0;while(i<p.length-1&&r>p[i]){r-=p[i];i++}const word=W[i][0];$('#pk',b).textContent=word;hist.unshift(word);hist=hist.slice(0,8);$('#hs',b).innerHTML=hist.map(x=>`<span>${x}</span>`).join('');SFX.tap();
   if(stage===0){if(T>=.8){hot++;if(hot>=5){stage=1;SFX.pair()}}else c.tip('Task 1 needs temperature 0.8 or higher.')}
   else if(stage===1){if(T===0){run++;if(run>=3){stage=2;c.done('Temperature reshapes the odds. At 0 the top word always wins, which suits data extraction. Higher values suit brainstorming.')}}else{run=0;c.tip('Slide temperature all the way to 0 first.')}}
   task()};
  draw();
 },
 ctxpack(b,c){
  const B=8000,I=[['System prompt with your coding rules',500,'need'],['The error message and stack trace',600,'need'],['The file that throws the error',3000,'need'],['API docs for the library it uses',2000,'ok'],['Last week’s unrelated chat',4000,'junk'],['The entire codebase',120000,'big'],['50 old log files',30000,'big']],on=new Set(),fmt=n=>n.toLocaleString('en-US');
  b.innerHTML=`<h2>Pack the context</h2><div class="prose"><p>Your agent must fix a crash. Its window holds <b>8,000 tokens</b>. Pick what to send.</p></div><div class="sim"><div class="meter"><i id="mf"></i></div><div class="read"><span>Used <b id="mu"></b></span><span>Window <b>8,000</b></span></div><div class="opts" id="it"></div><button class="btn sm" id="snd">Send to the model</button></div>`;
  const used=()=>[...on].reduce((a,i)=>a+I[i][1],0);
  const draw=()=>{const u=used();$('#mu',b).textContent=fmt(u);const f=$('#mf',b);f.style.width=Math.min(u/B,1)*100+'%';f.className=u>B?'over':''};
  I.forEach((x,i)=>{const o=h(`<button class="opt chk"><span class="box"></span><span class="ctx"><span>${x[0]}</span><small>${fmt(x[1])} tokens</small></span></button>`);o.dataset.i=i;o.onclick=()=>{on.has(i)?on.delete(i):on.add(i);o.classList.toggle('sel',on.has(i));c.clear();SFX.tap();draw()};$('#it',b).append(o)});
  $('#snd',b).onclick=()=>{const u=used(),miss=I.filter((x,i)=>x[2]==='need'&&!on.has(i)),junk=[...on].some(i=>I[i][2]==='junk');
   if(!on.size){c.tip('Pick at least one item first.');return}
   if(u>B)c.wrong(`That is ${fmt(u)} tokens, over the 8,000 window. Something has to go.`);
   else if(miss.length)c.wrong(`The model cannot fix it without ${miss[0][0].toLowerCase()}.`);
   else if(junk)c.wrong('Unrelated history wastes tokens and can distract the model.');
   else{$$('#it .opt',b).forEach(o=>o.disabled=true);$('#snd',b).disabled=true;c.done(`${fmt(u)} tokens, all relevant. Choosing what goes in the window matters as much as the prompt.`)}};
  draw();
 },
 agent(b,c){
  const S3=[{o:[['final_answer("About $50")','Guessing with no data is how hallucinations happen. Look first.'],['search_email("Pirate Ship receipt November")',null],['calculator("50 + 50")','There are no numbers to add yet.']],obs:'3 results\n#81  Pirate Ship  $12.40  Nov 3\n#92  Pirate Ship  $8.75   Nov 14\n#97  Pirate Ship  $21.10  Nov 28'},
   {o:[['final_answer("$41.25")','Off by a dollar. Models are shaky at arithmetic, which is why the calculator tool exists.'],['calculator("12.40 + 8.75 + 21.10")',null],['search_email("Pirate Ship receipt November")','You already have those results. Repeating a step burns time and tokens.']],obs:'42.25'},
   {o:[['calculator("42.25 * 1")','The math is done. Extra steps only cost tokens.'],['search_email("more receipts")','The search already covered November. Time to stop.'],['final_answer("You spent $42.25 on 3 Pirate Ship labels in November.")',null]],obs:null}];
  let k=0;
  b.innerHTML=`<h2>You are the agent</h2><div class="prose"><p>The user asks: <b>How much did I spend on Pirate Ship labels in November?</b> Pick your next action each turn. Example data.</p></div><div class="sim"><div class="out alog" id="lg"></div><div class="rtn"><span>Turn <span id="tn"></span></span><small>tools: search_email · calculator · final_answer</small></div><div class="opts" id="ac"></div></div>`;
  const log=(cls,t)=>{const s=document.createElement('span');s.className=cls;s.textContent=t;$('#lg',b).append(s);$('#lg',b).scrollTop=1e6};
  log('dim','user  → How much did I spend on Pirate Ship labels in November?');
  const draw=()=>{$('#tn',b).textContent=`${k+1} of 3`;const ac=$('#ac',b);ac.innerHTML='';shuffle(S3[k].o,true).forEach(([t,bad])=>{const o=h(`<button class="opt mono">${esc(t)}</button>`);
   o.onclick=()=>{if(bad){o.classList.add('bad');o.disabled=true;c.wrong(bad);return}SFX.pair();c.clear();log('pr','agent → '+t);if(S3[k].obs)log('res','tool  → '+S3[k].obs);k++;
    if(k>=S3.length){ac.innerHTML='';$('#tn',b).textContent='done';c.done('Decide, act, observe, repeat, and stop once the goal is met. Every agent runs that loop.')}else draw()};ac.append(o)})};
  draw();
 },
 ohm(b,c){
  const RS=[10,47,100,220,330,1000,10000],lab=r=>r>=1000?r/1000+' kΩ':r+' Ω';let won=false;
  b.innerHTML=`<h2>Pick the resistor</h2><div class="prose"><p>A red LED drops about <b>2.0 V</b>. The ESP32 pin gives <b>3.3 V</b>. Current = (3.3 − 2.0) ÷ R. <b>Target: 5 to 15 mA.</b></p></div><div class="sim"><svg class="circ" viewBox="0 0 320 100" aria-hidden="true"><rect x="4" y="32" width="64" height="34" rx="8" class="cb"/><text x="36" y="54" class="ct">3.3 V</text><path d="M68 49H96" class="cw"/><path d="M96 49l5-10 9 20 9-20 9 20 9-20 9 20 5-10" class="cw"/><text x="124" y="88" class="ct" id="rv">?</text><path d="M150 49H186" class="cw"/><circle cx="200" cy="49" r="24" id="glow" fill="#ff6a55" opacity="0"/><path d="M186 35v28l24-14z" class="led"/><path d="M210 35v28" class="cw"/><path d="M210 49H252" class="cw"/><rect x="252" y="32" width="64" height="34" rx="8" class="cb"/><text x="284" y="54" class="ct">GND</text></svg><div class="read"><span>Current <b id="ia">0 mA</b></span><span id="st" class="dim">Pick a resistor</span></div><div class="tlist" id="rl"></div></div>`;
  RS.forEach(r=>{const o=h(`<button class="opt chip">${lab(r)}</button>`);o.onclick=()=>{SFX.tap();$$('#rl .opt',b).forEach(x=>x.classList.toggle('sel',x===o));
   const I=1.3/r*1000,s=I.toFixed(1);$('#rv',b).textContent=lab(r);$('#ia',b).textContent=s+' mA';const g=$('#glow',b);g.setAttribute('opacity',Math.min(I/15,1)*.85);g.setAttribute('r',I>20?34:24);
   const st=$('#st',b);
   if(I>20){st.textContent='Overdriven';st.className='badt';c.wrong(`${s} mA overdrives the LED and the pin. Keep it under about 20 mA.`)}
   else if(I>=5){st.textContent='Bright and safe';st.className='okt';if(!won){won=true;c.done(`${s} mA is bright and safe. The exact answer is about 130 Ω, and 100 Ω and 220 Ω are the nearest common values.`)}}
   else{st.textContent='Dim but safe';st.className='dim';if(!won)c.tip(`Safe, but only ${s} mA. That is dimmer than the target.`)}};$('#rl',b).append(o)});
 },
 board(b,c){
  const rows=['tp','tn','a','b','c','d','e','gap','f','g','h','i','j','bp','bn'];
  const T=[{q:'Tap any hole connected to c4.',m:['c4'],ok:x=>['a4','b4','d4','e4'].includes(x),bad:'c4 only connects to a4 through e4, the same column on the same half.'},
   {q:'Tap any hole connected to h7.',m:['h7'],ok:x=>['f7','g7','i7','j7'].includes(x),bad:'The center gap splits the board. h7 joins f7 through j7 only.'},
   {q:'Tap any hole on the same rail as the marked + hole.',m:['tp2'],ok:x=>x.startsWith('tp'),bad:'Rails run the long way. Stay in the same + row.'},
   {q:'A resistor runs from b3 to b8. Tap a free hole that connects to its right leg.',m:['b3','b8'],ok:x=>['a8','c8','d8','e8'].includes(x),bad:'The right leg sits in b8, so use any free hole in column 8, rows a to e.'}];
  let k=0;
  const nm=x=>/^[tb][pn]/.test(x)?`the ${x[0]==='t'?'top':'bottom'} ${x[1]==='p'?'+':'−'} rail, column ${x.slice(2)}`:x;
  b.innerHTML=`<h2>Find the connections</h2><div class="sim"><div class="task" id="tk"></div><div class="bbw"><div class="bb" id="bb"></div></div><div class="say" id="sy">Tap a hole.</div></div>`;
  const draw=()=>{const t=T[k],m=t?t.m:[];let html='<span></span>'+Array.from({length:10},(_,i)=>`<span class="cn">${i+1}</span>`).join('');
   rows.forEach(r=>{if(r==='gap'){html+='<span class="gp"></span>'.repeat(11);return}const rail=r.length===2;html+=`<span class="rl ${rail?(r[1]==='p'?'pos':'neg'):''}">${rail?(r[1]==='p'?'+':'−'):r}</span>`;for(let n=1;n<=10;n++){const x=r+n;html+=`<button class="hole ${rail?'rh':''} ${m.includes(x)?'mk':''}" data-h="${x}" aria-label="${nm(x)}"></button>`}});
   $('#bb',b).innerHTML=html;$('#tk',b).innerHTML=t?`<small>Task ${k+1} of ${T.length}</small><p>${t.q}</p>`:'<small>All tasks done</small><p>You can read a breadboard.</p>';
   $$('.hole',b).forEach(o=>o.onclick=()=>{const t=T[k];if(!t)return;const x=o.dataset.h;$('#sy',b).textContent='You tapped '+nm(x)+'.';
    if(t.m.includes(x)){c.tip('That is a marked hole itself. Pick a different one.');return}
    if(t.ok(x)){o.classList.add('okh');SFX.pair();c.clear();k++;setTimeout(()=>{if(!b.isConnected)return;draw();if(k>=T.length)c.done('Columns of five connect, the gap splits the halves, and rails run the long way.')},400)}
    else{o.classList.add('badh');setTimeout(()=>o.classList.remove('badh'),500);c.wrong(t.bad)}})};
  draw();
 },
 pwm(b,c){
  const T=[[64,25],[191,75]];let k=0,v=128;
  b.innerHTML=`<h2>Duty cycle</h2><div class="prose"><p><code>analogWrite(pin, value)</code> takes 0 to 255. The share of time the pin is on sets the brightness.</p></div><div class="sim"><div class="task" id="tk"></div><svg class="wave" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true"><path id="wv"/></svg><div class="ledrow"><span class="led0" id="ld"></span><div class="read"><span>value <b id="pv"></b></span><span>duty <b id="pd"></b></span></div></div><input type="range" id="pr" min="0" max="255" value="128" aria-label="PWM value"><button class="btn sm" id="pc">Lock it in</button></div>`;
  const task=()=>{$('#tk',b).innerHTML=k<T.length?`<small>Task ${k+1} of ${T.length}</small><p>Set the LED to ${T[k][1]}% brightness, then lock it in.</p>`:'<small>Done</small><p>Duty cycle equals value ÷ 255.</p>'};
  const draw=()=>{const d=v/255;let p;if(v===0)p='M0 60H300';else if(v===255)p='M0 10H300';else{p='M0 60';for(let i=0;i<5;i++){const x=i*60,w=60*d;p+=`L${x} 60L${x} 10L${(x+w).toFixed(1)} 10L${(x+w).toFixed(1)} 60L${x+60} 60`}}
   $('#wv',b).setAttribute('d',p);$('#pv',b).textContent=v;$('#pd',b).textContent=Math.round(d*100)+'%';const l=$('#ld',b);l.style.background=`rgba(255,214,120,${(.12+d*.88).toFixed(2)})`;l.style.boxShadow=`0 0 ${Math.round(d*28)}px ${Math.round(d*8)}px rgba(255,214,120,${(d*.6).toFixed(2)})`};
  $('#pr',b).oninput=e=>{v=+e.target.value;draw()};
  $('#pc',b).onclick=()=>{if(k>=T.length)return;const [tv,pct]=T[k];
   if(Math.abs(v-tv)<=3){SFX.pair();c.clear();k++;task();if(k>=T.length){$('#pc',b).disabled=true;c.done('25% is 64 of 255, and 75% is 191. PWM is how microcontrollers fake an analog output.')}}
   else c.wrong(`That is ${Math.round(v/255*100)}%. Aim for ${pct}%, which is value ÷ 255.`)};
  task();draw();
 }
};

/* ---------- keyboard ---------- */
document.addEventListener('keydown',e=>{if($('.sheet'))return;const go=$('#go'),ae=document.activeElement||{},tag=ae.tagName;
 if(e.key==='Enter'&&go&&!go.disabled&&tag!=='BUTTON'&&!(tag==='INPUT'&&!ae.disabled)){e.preventDefault();go.click();return}
 if(/^[1-9]$/.test(e.key)&&tag!=='INPUT'){const k=$$('#stage .opt .key').find(x=>x.textContent===e.key);if(k&&!k.parentElement.disabled)k.parentElement.click()}});

home();
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})}
