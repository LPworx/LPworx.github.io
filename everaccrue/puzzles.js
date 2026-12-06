'use strict';
/* everaccrue puzzle engines, loaded after app.js.
   circuit: switches, bulbs and wires in series and parallel, solved like a real resistor network
   logic:   logic gates you flip, or pick, to match a truth table
   tune:    picks and sliders that drive a live readout toward a target
   config:  settings you set, then a test run that passes or fails */
const pzHead=st=>`${st.title?`<h2>${st.title}</h2>`:''}${st.intro?`<div class="prose"><p>${st.intro}</p></div>`:''}`;
const pzTask=(el,tasks,ti,doneText)=>{const t=tasks[ti];el.innerHTML=t?`<small>Task ${ti+1} of ${tasks.length}</small><p>${t.q}</p>`:`<small>All tasks done</small><p>${doneText||'Nice work.'}</p>`};

/* ---------- circuit ---------- */
RENDER.circuit=function(b,st,c){
 const net=JSON.parse(JSON.stringify(st.net)),sw={},tasks=st.tasks||[];let ti=0,ever=false,S=null;
 const walk=(n,f)=>{f(n);(n.s||n.p||[]).forEach(x=>walk(x,f))};walk(net,n=>{if(n.sw)sw[n.sw]=!!n.on});
 const R=n=>{if(n.sw)return sw[n.sw]?0:Infinity;if(n.wire||n.bat)return 0;if(n.bulb)return 1;if(n.res)return n.res;
  if(n.s){let t=0;for(const x of n.s){const r=R(x);if(r===Infinity)return Infinity;t+=r}return t}
  const rs=n.p.map(R);if(rs.some(r=>r===0))return 0;const g=rs.filter(r=>r!==Infinity).reduce((a,r)=>a+1/r,0);return g?1/g:Infinity};
 const solve=()=>{const V={},live=new Set(),Rt=R(net),short=Rt===0,open=Rt===Infinity;
  const assign=(n,v,on)=>{if(on)live.add(n);if(n.bulb){V[n.bulb]=on?v:0;return}
   if(n.s){const r=R(n);n.s.forEach(x=>{const rx=R(x),vx=on&&r>0&&r!==Infinity?v*rx/r:0;assign(x,vx,on&&r!==Infinity)})}
   if(n.p){const rs=n.p.map(R),zero=rs.some(r=>r===0);n.p.forEach((x,i)=>assign(x,zero?0:v,on&&rs[i]!==Infinity&&(!zero||rs[i]===0)))}};
  assign(net,short||open?0:1,!open);return{V,live,short,open}};
 const CW=58,RH=60,M=16,PAD=.35;
 const size=n=>{if(n.s){const a=n.s.map(size);return n._z={w:a.reduce((t,x)=>t+x.w,0),h:Math.max(...a.map(x=>x.h))}}if(n.p){const a=n.p.map(size);return n._z={w:Math.max(...a.map(x=>x.w))+2*PAD,h:a.reduce((t,x)=>t+x.h,0)}}return n._z={w:1,h:1}};
 const wc=n=>S.live.has(n)?(S.short?'w short':'w live'):'w';
 const draw=(n,x,y)=>{const cy=y+RH/2,cls=wc(n);
  if(n.s){let o='',cx=x;n.s.forEach(ch=>{o+=draw(ch,cx,y);cx+=ch._z.w*CW});return o}
  if(n.p){let o='',yy=y,last=cy;const x2=x+n._z.w*CW;n.p.forEach(ch=>{const ccy=yy+RH/2,xs=x+PAD*CW;o+=`<path class="${wc(ch)}" d="M${x} ${ccy}H${xs}M${xs+ch._z.w*CW} ${ccy}H${x2}"/>`+draw(ch,xs,yy);last=ccy;yy+=ch._z.h*RH});
   return `<path class="${cls}" d="M${x} ${cy}V${last}M${x2} ${cy}V${last}"/>`+o}
  const mx=x+CW/2,x2=x+CW;
  if(n.wire)return `<path class="${cls}" d="M${x} ${cy}H${x2}"/>`;
  if(n.bat)return `<path class="${cls}" d="M${x} ${cy}H${mx-5}M${mx+5} ${cy}H${x2}"/><path class="bat" d="M${mx-5} ${cy-16}V${cy+16}"/><path class="bat thick" d="M${mx+5} ${cy-9}V${cy+9}"/><text class="lab" x="${mx-13}" y="${cy-14}">+</text>`;
  if(n.res)return `<path class="${cls}" d="M${x} ${cy}H${mx-15}l2.5-7 5 14 5-14 5 14 5-14 2.5 7H${x2}"/>`;
  if(n.sw){const a=mx-14,z=mx+14,cl=sw[n.sw];return `<path class="${cls}" d="M${x} ${cy}H${a}M${z} ${cy}H${x2}"/><g class="swt ${cl?'cl':''}" data-sw="${n.sw}" role="button" tabindex="0" aria-label="Switch ${n.sw}, ${cl?'closed':'open'}"><rect class="hit" x="${x+4}" y="${y+4}" width="${CW-8}" height="${RH-8}" rx="9"/><circle cx="${a}" cy="${cy}" r="3.5"/><circle cx="${z}" cy="${cy}" r="3.5"/><path class="lever" d="M${a} ${cy}L${cl?z:z-5} ${cl?cy:cy-17}"/><text class="lab" x="${mx}" y="${y+15}">${n.sw}</text></g>`}
  if(n.bulb){const v=S.V[n.bulb]||0,l=v>=.9?'b3':v>=.3?'b2':v>.05?'b1':'';return `<path class="${cls}" d="M${x} ${cy}H${mx-13}M${mx+13} ${cy}H${x2}"/><circle class="glow ${l}" cx="${mx}" cy="${cy}" r="22"/><circle class="bulb ${l}" cx="${mx}" cy="${cy}" r="13"/><path class="fil" d="M${mx-6} ${cy+5}L${mx-3} ${cy-5}L${mx} ${cy+5}L${mx+3} ${cy-5}L${mx+6} ${cy+5}"/><text class="lab" x="${mx}" y="${y+RH-2}">${n.bulb}</text>`}
  return ''};
 const api={lit:n=>(S.V[n]||0)>.05,full:n=>(S.V[n]||0)>=.9,dim:n=>{const v=S.V[n]||0;return v>.05&&v<.9},on:n=>!!sw[n],closed:()=>Object.values(sw).filter(Boolean).length,get short(){return S.short},get everShort(){return ever}};
 b.innerHTML=`${pzHead(st)}<div class="task" id="tk"></div><div class="cvw" id="cv"></div><div class="say" id="sy"></div>`;
 const render=()=>{S=solve();size(net);const W=net._z.w*CW+2*M,H=net._z.h*RH+2*M+8,yb=M+net._z.h*RH+4,xe=M+net._z.w*CW,cy=M+RH/2;
  $('#cv',b).innerHTML=`<svg class="ckt" viewBox="0 0 ${W} ${H}" role="img" aria-label="Circuit diagram">${draw(net,M,M)}<path class="${wc(net)}" d="M${xe} ${cy}V${yb}H${M}V${cy}"/></svg>`;
  const lit=Object.keys(S.V).filter(k=>S.V[k]>.05);
  $('#sy',b).innerHTML=S.short?'<b class="badt">Short circuit.</b> Current rushes straight back to the battery.':S.open?'Open circuit. There is no complete loop, so no current flows.':lit.length?`Current flows. Lit: ${lit.map(k=>k+(S.V[k]<.9?' (dim)':'')).join(', ')}.`:'Current flows, but no bulb is on its path.';
  $$('.swt',b).forEach(g=>{const t=()=>{sw[g.dataset.sw]=!sw[g.dataset.sw];SFX.tap();render();check();const n=$(`.swt[data-sw="${g.dataset.sw}"]`,b);if(n&&document.activeElement===document.body)n.focus({preventScroll:true})};g.onclick=t;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}})};
 const check=()=>{if(S.short){ever=true;c.tip('Short circuit! With nothing in the way, current skips every bulb. A real wire would get hot fast.')}else c.clear();
  const t=tasks[ti];if(t&&t.ok(api)){ti++;SFX.pair();pzTask($('#tk',b),tasks,ti,'Circuit solved.');if(ti>=tasks.length)c.done(st.why)}};
 pzTask($('#tk',b),tasks,ti);render();
};

/* ---------- logic gates ---------- */
RENDER.logic=function(b,st,c){
 const build=st.mode==='build',ins=st.ins.map((x,i)=>typeof x==='string'?{id:x,label:x,row:i}:Object.assign({row:i,label:x.id},x)),val={};ins.forEach(x=>val[x.id]=!!x.on);
 const gates=st.gates.map(g=>Object.assign({},g,{cur:g.type==='?'?null:g.type})),tasks=st.tasks||[];let ti=0,res=null;
 const F={AND:a=>a.every(Boolean),OR:a=>a.some(Boolean),NOT:a=>!a[0],XOR:a=>a.filter(Boolean).length%2===1,NAND:a=>!a.every(Boolean),NOR:a=>!a.some(Boolean),XNOR:a=>a.filter(Boolean).length%2===0};
 const run=inp=>{const v={...inp};gates.forEach(g=>{v[g.id]=g.cur?F[g.cur](g.in.map(k=>!!v[k])):false});const o={};st.outs.forEach(x=>o[x.id]=!!v[x.in]);return{v,o}};
 const GX=col=>18+col*96,GY=row=>22+row*68,GW=52,GH=40,IW=48,IH=34;
 const rowOf=id=>{const i=ins.find(x=>x.id===id);if(i)return i.row;const g=gates.find(x=>x.id===id);return g?g.row:0};
 const OC=Math.max(1,...gates.map(g=>g.col))+1,outs=st.outs.map(o=>Object.assign({label:o.id,row:rowOf(o.in)},o));
 const maxRow=Math.max(...ins.map(x=>x.row),...gates.map(g=>g.row),...outs.map(o=>o.row));
 const shape=(t,x,y)=>{const m=y+GH/2,A=`M${x} ${y}H${x+28}A20 20 0 0 1 ${x+28} ${y+GH}H${x}Z`,O=`M${x} ${y}Q${x+14} ${m} ${x} ${y+GH}Q${x+34} ${y+GH} ${x+50} ${m}Q${x+34} ${y} ${x} ${y}Z`;
  switch(t){case 'AND':return[`<path class="gt" d="${A}"/>`,x+48];case 'NAND':return[`<path class="gt" d="${A}"/><circle class="gt" cx="${x+52}" cy="${m}" r="4"/>`,x+56];
   case 'OR':return[`<path class="gt" d="${O}"/>`,x+50];case 'NOR':return[`<path class="gt" d="${O}"/><circle class="gt" cx="${x+54}" cy="${m}" r="4"/>`,x+58];
   case 'XOR':case 'XNOR':return[`<path class="gt" d="M${x+5} ${y}Q${x+19} ${m} ${x+5} ${y+GH}Q${x+37} ${y+GH} ${x+52} ${m}Q${x+37} ${y} ${x+5} ${y}Z"/><path class="gt2" d="M${x-2} ${y}Q${x+12} ${m} ${x-2} ${y+GH}"/>${t==='XNOR'?`<circle class="gt" cx="${x+56}" cy="${m}" r="4"/>`:''}`,t==='XNOR'?x+60:x+52];
   case 'NOT':return[`<path class="gt" d="M${x+4} ${y+3}L${x+40} ${m}L${x+4} ${y+GH-3}Z"/><circle class="gt" cx="${x+44}" cy="${m}" r="4"/>`,x+48];
   default:return[`<rect class="gt q" x="${x}" y="${y}" width="${GW}" height="${GH}" rx="8"/><text class="gq" x="${x+GW/2}" y="${m+7}">?</text>`,x+GW]}};
 b.innerHTML=`${pzHead(st)}<div class="task" id="tk"></div><div class="cvw" id="cv"></div>${build?'<button class="btn sm" id="tt">Test every combination</button><div id="tr"></div>':''}`;
 const render=()=>{res=run(val);const P={},W=GX(OC)+64,H=GY(maxRow)+GH+26;let wires='',parts='';
  ins.forEach(x=>{const X=GX(0),Y=GY(x.row)+3,on=val[x.id];P[x.id]=[X+IW,Y+IH/2];parts+=`<g class="inp ${on?'on':''}" data-in="${x.id}" role="switch" tabindex="0" aria-checked="${on}" aria-label="Input ${x.label}"><text class="il" x="${X+IW/2}" y="${Y-5}">${x.label}</text><rect x="${X}" y="${Y}" width="${IW}" height="${IH}" rx="10"/><text class="bit" x="${X+IW/2}" y="${Y+IH/2+6}">${on?1:0}</text></g>`});
  gates.forEach(g=>{const X=GX(g.col),Y=GY(g.row),[svg,ox]=shape(g.cur||'?',X,Y);P[g.id]=[ox,Y+GH/2];g._pins=g.in.map((_,i)=>[X+4,Y+GH*(i+1)/(g.in.length+1)]);
   const label=g.cur?`<text class="gl" x="${X+(g.cur==='NOT'?18:22)}" y="${Y+GH/2+3}">${g.cur}</text>`:'';
   parts+=g.type==='?'?`<g class="slot" data-g="${g.id}" data-cur="${g.cur||''}" role="button" tabindex="0" aria-label="Gate slot, now ${g.cur||'empty'}. Tap to change."><rect class="ring" x="${X-8}" y="${Y-6}" width="${GW+20}" height="${GH+12}" rx="10"/>${svg}${label}</g>`:svg+label});
  gates.forEach(g=>g.in.forEach((src,i)=>{const [x1,y1]=P[src],[x2,y2]=g._pins[i],xm=Math.round(x2-12-i*7);wires+=`<path class="w ${res.v[src]?'live':''}" d="M${x1} ${y1}H${xm}V${y2}H${x2}"/>`}));
  outs.forEach(o=>{const X=GX(OC)+20,Y=GY(o.row)+GH/2,[x1,y1]=P[o.in],on=res.o[o.id],xm=Math.round(X-30);wires+=`<path class="w ${on?'live':''}" d="M${x1} ${y1}H${xm}V${Y}H${X-15}"/>`;
   parts+=`<circle class="og ${on?'on':''}" cx="${X}" cy="${Y}" r="22"/><circle class="ob ${on?'on':''}" cx="${X}" cy="${Y}" r="14"/><text class="lab" x="${X}" y="${Y+30}">${o.label}</text>`});
  $('#cv',b).innerHTML=`<svg class="lg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Logic circuit">${wires}${parts}</svg>`;
  $$('.inp',b).forEach(g=>{const t=()=>{val[g.dataset.in]=!val[g.dataset.in];SFX.tap();render();check()};g.onclick=t;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}});
  $$('.slot',b).forEach(g=>{const t=()=>{const gg=gates.find(x=>x.id===g.dataset.g),o=gg.opts||['AND','OR','XOR','NOT'];gg.cur=o[(o.indexOf(gg.cur)+1)%o.length];SFX.tap();c.clear();if($('#tr',b))$('#tr',b).innerHTML='';render()};g.onclick=t;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}})};
 const check=()=>{if(build)return;const t=tasks[ti];if(t&&t.ok({out:id=>res.o[id],in:id=>val[id]})){ti++;SFX.pair();c.clear();pzTask($('#tk',b),tasks,ti,'Logic solved.');if(ti>=tasks.length)c.done(st.why)}};
 if(build){$('#tk',b).innerHTML=`<small>Goal</small><p>${st.goal}</p>`;
  $('#tt',b).onclick=()=>{if(gates.some(g=>!g.cur)){c.tip('Tap every ? slot to choose a gate first.');return}
   const n=ins.length,rows=[];let good=0;for(let m=0;m<1<<n;m++){const inp={};ins.forEach((x,i)=>inp[x.id]=!!(m>>(n-1-i)&1));const want=st.target(inp),got=run(inp).o,ok=outs.every(o=>!!want[o.id]===got[o.id]);if(ok)good++;rows.push({inp,want,got,ok})}
   $('#tr',b).innerHTML=`<table class="tt"><tr>${ins.map(x=>`<th>${x.label}</th>`).join('')}${outs.map(o=>`<th>${o.label}<br><small>want / got</small></th>`).join('')}<th></th></tr>${rows.map(r=>`<tr class="${r.ok?'ok':'bad'}">${ins.map(x=>`<td>${+r.inp[x.id]}</td>`).join('')}${outs.map(o=>`<td>${+!!r.want[o.id]} / ${+r.got[o.id]}</td>`).join('')}<td>${r.ok?'✓':'✗'}</td></tr>`).join('')}</table>`;
   if(good===rows.length){$('#tt',b).disabled=true;$$('.slot',b).forEach(g=>g.style.pointerEvents='none');c.done(st.why)}else c.wrong(`${good} of ${rows.length} rows match. The red rows show where your circuit disagrees.`)}}
 else pzTask($('#tk',b),tasks,ti);
 render();
};

/* ---------- tune: picks and sliders toward a target ---------- */
RENDER.tune=function(b,st,c){
 const v={},tasks=st.tasks;let ti=0,r=null;st.controls.forEach(k=>v[k.id]=k.value);
 b.innerHTML=`${pzHead(st)}<div class="task" id="tk"></div><div class="rd"><div class="rdv" id="rv"></div><div class="rdl" id="rl"></div><div class="meter"><i id="rb"></i></div></div><div class="ctl" id="ct"></div><button class="btn sm" id="lk">Lock it in</button>`;
 const ct=$('#ct',b);
 st.controls.forEach(k=>{if(k.type==='range'){const el=h(`<label class="cr"><span>${k.label} <b data-v="${k.id}"></b></span><input type="range" data-k="${k.id}" min="${k.min}" max="${k.max}" step="${k.step||1}" value="${k.value}" aria-label="${k.label}"></label>`);$('input',el).oninput=e=>{v[k.id]=+e.target.value;c.clear();upd()};ct.append(el)}
  else{const el=h(`<div class="cp2"><span>${k.label}</span><div class="tlist">${k.opts.map(([lab],i)=>`<button class="opt chip" data-k="${k.id}" data-i="${i}">${lab}</button>`).join('')}</div></div>`);$$('button',el).forEach(o=>o.onclick=()=>{v[k.id]=k.opts[+o.dataset.i][1];SFX.tap();c.clear();upd()});ct.append(el)}});
 const upd=()=>{r=st.calc(v);$('#rv',b).textContent=r.main;$('#rl',b).textContent=r.label||'';const bar=$('#rb',b);bar.style.width=Math.max(0,Math.min(1,r.bar||0))*100+'%';bar.className=r.tone||'';
  st.controls.forEach(k=>{if(k.type==='range'){const s=$(`[data-v="${k.id}"]`,b);s.textContent=k.fmt?k.fmt(v[k.id]):v[k.id]}else $$(`button[data-k="${k.id}"]`,b).forEach(o=>o.classList.toggle('sel',k.opts[+o.dataset.i][1]===v[k.id]))})};
 $('#lk',b).onclick=()=>{const t=tasks[ti];if(!t)return;if(t.ok(v,r)){ti++;SFX.pair();c.clear();pzTask($('#tk',b),tasks,ti,'Dialed in.');if(ti>=tasks.length){$('#lk',b).disabled=true;c.done(st.why)}}else c.wrong(t.hint||'Not yet. Watch the readout and adjust.')};
 pzTask($('#tk',b),tasks,ti);upd();
};

/* ---------- config: settings, then run the tests ---------- */
RENDER.config=function(b,st,c){
 const v={};st.opts.forEach(o=>v[o.id]=o.value);let done=false;
 b.innerHTML=`${pzHead(st)}<div class="cfg" id="cf"></div><button class="btn sm" id="rt">Run the tests</button><div class="tests" id="ts"></div>`;
 const tests=(res)=>{$('#ts',b).innerHTML=st.tests.map((t,i)=>{const r=res&&res[i];return`<div class="tst ${r==null?'':r?'ok':'bad'}"><span class="mk">${r==null?i+1:r?'✓':'✗'}</span><span>${t.label}${r===false&&t.fail?`<small>${t.fail}</small>`:''}</span></div>`}).join('')};
 const draw=()=>{$('#cf',b).innerHTML=st.opts.map(o=>o.type==='toggle'?`<div class="crow"><div><b>${o.label}</b>${o.desc?`<small>${o.desc}</small>`:''}</div><button class="tg ${v[o.id]?'on':''}" role="switch" aria-checked="${!!v[o.id]}" data-o="${o.id}" aria-label="${esc(o.label)}"><i></i></button></div>`
   :`<div class="crow col"><div><b>${o.label}</b>${o.desc?`<small>${o.desc}</small>`:''}</div><div class="tlist">${o.choices.map((ch,i)=>`<button class="opt chip ${v[o.id]===ch?'sel':''}" data-o="${o.id}" data-i="${i}">${esc(ch)}</button>`).join('')}</div></div>`).join('');
  $$('#cf button',b).forEach(x=>x.onclick=()=>{if(done)return;const o=st.opts.find(y=>y.id===x.dataset.o);v[o.id]=o.type==='toggle'?!v[o.id]:o.choices[+x.dataset.i];SFX.tap();c.clear();tests(null);draw()})};
 $('#rt',b).onclick=()=>{if(done)return;const res=st.tests.map(t=>!!t.ok(v)),n=res.filter(Boolean).length;tests(res);
  if(n===res.length){done=true;$('#rt',b).disabled=true;c.done(st.why)}else c.wrong(`${n} of ${res.length} tests pass. Read the red ones, change a setting, and run again.`)};
 draw();tests(null);
};
