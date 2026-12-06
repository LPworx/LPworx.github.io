'use strict';
/* everaccrue practice shell: a typed bash, PowerShell and Git simulator over an in-memory filesystem.
   Loaded after app.js; registers RENDER.shell and SIMS.chmod. */
function shellStep(b,st,c){
 const ps=st.mode==='ps',HOME=st.home||(ps?'/Users/luke':'/home/luke'),USER='luke',HOST=st.host||'latitude';
 const mk=o=>{const d={t:'d',c:{}};for(const k in o)d.c[k]=typeof o[k]==='string'?{t:'f',d:o[k]}:mk(o[k]);return d};
 const root=mk(st.fs);
 let cwd=st.cwd||HOME,prev=cwd,repo=null,hist=[],hp=-1,ti=0,lastOut='';
 const tasks=st.tasks;

 /* ---- paths ---- */
 const findKey=(d,s)=>d.c[s]?s:ps?Object.keys(d.c).find(k=>k.toLowerCase()===s.toLowerCase()):undefined;
 const resolve=p=>{p=String(p);if(ps)p=p.replace(/\\/g,'/').replace(/^[a-z]:/i,'');if(p==='~'||p.startsWith('~/'))p=HOME+p.slice(1);
  const parts=p.startsWith('/')?[]:cwd.split('/').filter(Boolean);for(const s of p.split('/')){if(!s||s==='.')continue;if(s==='..')parts.pop();else parts.push(s)}
  const out=[];let n=root;for(const s of parts){const k=n&&n.t==='d'?findKey(n,s):undefined;out.push(k||s);n=k?n.c[k]:null}return '/'+out.join('/')};
 const node=path=>{let n=root;for(const s of path.split('/').filter(Boolean)){if(!n||n.t!=='d')return null;const k=findKey(n,s);n=k?n.c[k]:null}return n||null};
 const split=path=>{const i=path.lastIndexOf('/');return[path.slice(0,i)||'/',path.slice(i+1)]};
 const disp=path=>ps?'C:'+(path==='/'?'\\':path.replace(/\//g,'\\')):path===HOME?'~':path.startsWith(HOME+'/')?'~'+path.slice(HOME.length):path;
 const del=path=>{const [pd,nm]=split(path),d=node(pd);if(d){const k=findKey(d,nm);if(k)delete d.c[k]}if(repo&&(repo.root===path||repo.root.startsWith(path+'/')))repo=null};
 const clone=n=>JSON.parse(JSON.stringify(n));
 const lines=s=>!s?[]:s.replace(/\n$/,'').split('\n');
 const writeFile=(path,text)=>{const [pd,nm]=split(path);let d=root;for(const s of pd.split('/').filter(Boolean)){const k=findKey(d,s);if(!k)d.c[s]={t:'d',c:{}};d=d.c[k||s]}d.c[findKey(d,nm)||nm]={t:'f',d:text}};
 const glob=a=>{if(ps)a=a.replace(/\\/g,'/');if(!a.includes('*'))return[a];const i=a.lastIndexOf('/'),dir=i>=0?a.slice(0,i+1):'',pat=a.slice(i+1),d=node(resolve(dir||'.'));if(!d||d.t!=='d')return[a];
  const re=new RegExp('^'+pat.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+'$',ps?'i':'');const m=Object.keys(d.c).filter(k=>re.test(k)&&(!k.startsWith('.')||pat.startsWith('.'))).sort();return m.length?m.map(k=>dir+k):[a]};
 const flags=a=>{const f=new Set(),r=[];a.forEach(x=>{if(/^-[a-zA-Z]+$/.test(x))[...x.slice(1)].forEach(y=>f.add(y));else if(/^--./.test(x))f.add(x);else r.push(x)});return[f,r]};
 const makeDir=(path,parents)=>{const parts=path.split('/').filter(Boolean);let d=root;for(let i=0;i<parts.length;i++){const k=findKey(d,parts[i]),last=i===parts.length-1;
   if(k){if(d.c[k].t!=='d')return 'cannot create directory \'%\': Not a directory';if(last&&!parents)return 'cannot create directory \'%\': File exists';d=d.c[k];continue}
   if(!last&&!parents)return 'cannot create directory \'%\': No such file or directory';d.c[parts[i]]={t:'d',c:{}};d=d.c[parts[i]]}return null};
 const moveCopy=(srcs,dst,move,label,rec)=>{const dp=resolve(dst),dn=node(dp);if(srcs.length>1&&(!dn||dn.t!=='d'))return{err:`${label}: target '${dst}' is not a directory`};
  for(const s of srcs){const sp=resolve(s),sn=node(sp);if(!sn)return{err:`${label}: cannot stat '${s}': No such file or directory`};if(!move&&sn.t==='d'&&!rec)return{err:`${label}: -r not specified; omitting directory '${s}'`};
   let tp;if(dn&&dn.t==='d')tp=(dp==='/'?'':dp)+'/'+split(sp)[1];else{const pd=node(split(dp)[0]);if(!pd||pd.t!=='d')return{err:`${label}: cannot create '${dst}': No such file or directory`};tp=dp}
   if(tp===sp)continue;if(tp.startsWith(sp+'/'))return{err:`${label}: cannot move '${s}' into itself`};
   const [td,tn]=split(tp),tdir=node(td);tdir.c[findKey(tdir,tn)||tn]=clone(sn);if(move)del(sp)}return{out:''}};
 const lrow=(nm,n)=>`${n.t==='d'?'drwxr-xr-x':'-rw-r--r--'} 1 luke luke ${String(n.t==='d'?4096:(n.d||'').length).padStart(5)} Dec  6 09:50 ${nm}`;

 /* ---- bash ---- */
 const BC={
  pwd:()=>({out:cwd}),whoami:()=>({out:USER}),hostname:()=>({out:HOST}),
  clear:()=>{$('#out',b).innerHTML='';return{out:'',cleared:true}},
  help:()=>({out:'Commands here: pwd ls cd cat echo mkdir touch cp mv rm grep wc head tail sort history clear'+(st.git?' git':'')}),
  history:()=>({out:hist.map((x,i)=>`${String(i+1).padStart(4)}  ${x}`).join('\n')}),
  echo:a=>({out:a.join(' ')}),
  ls:a=>{const [f,r]=flags(a),T=r.length?r:['.'];const o=[],hh=[];
   for(const t of T){const n=node(resolve(t));if(!n)return{err:`ls: cannot access '${t}': No such file or directory`};
    if(n.t==='f'){const x=f.has('l')?lrow(split(resolve(t))[1],n):t;o.push(x);hh.push(esc(x));continue}
    let names=Object.keys(n.c).sort();names=f.has('a')?['.','..',...names]:names.filter(x=>!x.startsWith('.'));const isD=x=>x==='.'||x==='..'||(n.c[x]&&n.c[x].t==='d');
    if(T.length>1){o.push(t+':');hh.push(esc(t)+':')}
    if(f.has('l')){names.forEach(x=>{const row=lrow(x,isD(x)?{t:'d'}:n.c[x]);o.push(row);hh.push(isD(x)?esc(row.slice(0,-x.length))+`<span class="dir">${esc(x)}</span>`:esc(row))})}
    else{o.push(names.join('  '));hh.push(names.map(x=>isD(x)?`<span class="dir">${esc(x)}</span>`:esc(x)).join('  '))}}
   return{out:o.join('\n'),html:hh.join('\n')}},
  cd:a=>{let t=a[0];if(!t||t==='~')t=HOME;else if(t==='-')t=prev;const p=resolve(t),n=node(p);if(!n)return{err:`cd: ${a[0]}: No such file or directory`};if(n.t!=='d')return{err:`cd: ${a[0]}: Not a directory`};prev=cwd;cwd=p;return{out:''}},
  cat:(a,inp)=>{if(!a.length)return{out:inp||''};const o=[];for(const x of a){const n=node(resolve(x));if(!n)return{err:`cat: ${x}: No such file or directory`};if(n.t==='d')return{err:`cat: ${x}: Is a directory`};o.push((n.d||'').replace(/\n$/,''))}return{out:o.join('\n')}},
  mkdir:a=>{const [f,r]=flags(a);if(!r.length)return{err:'mkdir: missing operand'};for(const x of r){const e=makeDir(resolve(x),f.has('p'));if(e)return{err:'mkdir: '+e.replace('%',x)}}return{out:''}},
  touch:a=>{if(!a.length)return{err:'touch: missing file operand'};for(const x of a){const p=resolve(x),[pd,nm]=split(p),d=node(pd);if(!d||d.t!=='d')return{err:`touch: cannot touch '${x}': No such file or directory`};if(!findKey(d,nm))d.c[nm]={t:'f',d:''}}return{out:''}},
  rm:a=>{const [f,r]=flags(a);if(!r.length)return{err:'rm: missing operand'};for(const x of r){const p=resolve(x),n=node(p);if(!n){if(f.has('f'))continue;return{err:`rm: cannot remove '${x}': No such file or directory`}}
   if(n.t==='d'&&!f.has('r')&&!f.has('R'))return{err:`rm: cannot remove '${x}': Is a directory`};if(p==='/'||p===HOME||HOME.startsWith(p+'/'))return{err:`rm: refusing to remove '${x}' in this practice shell`};del(p)}return{out:''}},
  mv:a=>{if(a.length<2)return{err:'mv: missing destination file operand'};return moveCopy(a.slice(0,-1),a[a.length-1],true,'mv')},
  cp:a=>{const [f,r]=flags(a);if(r.length<2)return{err:'cp: missing destination file operand'};return moveCopy(r.slice(0,-1),r[r.length-1],false,'cp',f.has('r')||f.has('R'))},
  grep:(a,inp)=>{const [f,r]=flags(a),pat=r[0];if(pat==null)return{err:'usage: grep [-i] [-n] [-c] [-v] PATTERN [FILE]'};let src=inp||'';
   if(r[1]){const n=node(resolve(r[1]));if(!n)return{err:`grep: ${r[1]}: No such file or directory`};if(n.t==='d')return{err:`grep: ${r[1]}: Is a directory`};src=n.d||''}
   const re=new RegExp(pat.replace(/[.+?^${}()|[\]\\]/g,'\\$&'),f.has('i')?'i':''),L=lines(src).map((l,i)=>[l,i+1]).filter(([l])=>f.has('v')?!re.test(l):re.test(l));
   if(f.has('c'))return{out:String(L.length)};
   const ge=new RegExp(re.source,'g'+(f.has('i')?'i':''));
   return{out:L.map(([l,n])=>(f.has('n')?n+':':'')+l).join('\n'),html:L.map(([l,n])=>(f.has('n')?n+':':'')+(f.has('v')?esc(l):esc(l).replace(new RegExp(esc(pat).replace(/[.+?^${}()|[\]\\]/g,'\\$&'),'g'+(f.has('i')?'i':'')),m=>`<span class="hit">${m}</span>`))).join('\n')}},
  wc:(a,inp)=>{const [f,r]=flags(a);let src=inp||'';if(r[0]){const n=node(resolve(r[0]));if(!n||n.t!=='f')return{err:`wc: ${r[0]}: No such file or directory`};src=n.d||''}
   const n=lines(src).length;if(f.has('l'))return{out:r[0]?`${n} ${r[0]}`:String(n)};return{out:`${n} ${src.split(/\s+/).filter(Boolean).length} ${src.length}${r[0]?' '+r[0]:''}`}},
  head:(a,inp)=>headTail(a,inp,true),tail:(a,inp)=>headTail(a,inp,false),
  sort:(a,inp)=>{const [f,r]=flags(a);let src=inp||'';if(r[0]){const n=node(resolve(r[0]));if(!n||n.t!=='f')return{err:`sort: cannot read: ${r[0]}: No such file or directory`};src=n.d}const L=lines(src).sort();if(f.has('r'))L.reverse();return{out:L.join('\n')}},
  nano:()=>({err:'Editors are not available here. Use echo "text" > file to write, or >> to append.'}),
  man:a=>({out:`No manual pages here. On a real system, try man ${a[0]||'ls'} or ${a[0]||'ls'} --help.`}),
  sudo:(a,inp)=>a.length?exec(a.map(s=>({s})),inp):{err:'usage: sudo COMMAND'}
 };
 BC.vim=BC.vi=BC.nano;
 function headTail(a,inp,head){let n=10,rest=[];for(let i=0;i<a.length;i++){if(a[i]==='-n'){n=+a[i+1];i++}else if(/^-\d+$/.test(a[i]))n=+a[i].slice(1);else if(a[i]==='-f'){}else rest.push(a[i])}
  let src=inp||'';if(rest[0]){const nd=node(resolve(rest[0]));if(!nd||nd.t!=='f')return{err:`${head?'head':'tail'}: cannot open '${rest[0]}' for reading: No such file or directory`};src=nd.d}
  const L=lines(src);return{out:(head?L.slice(0,n):L.slice(Math.max(0,L.length-n))).join('\n')}}

 /* ---- PowerShell ---- */
 const ALIAS={ls:'get-childitem',dir:'get-childitem',gci:'get-childitem',cd:'set-location',sl:'set-location',chdir:'set-location',pwd:'get-location',gl:'get-location',cat:'get-content',gc:'get-content',type:'get-content',echo:'write-output',write:'write-output',rm:'remove-item',del:'remove-item',ri:'remove-item',rmdir:'remove-item',erase:'remove-item',mv:'move-item',move:'move-item',mi:'move-item',cp:'copy-item',copy:'copy-item',cpi:'copy-item',cls:'clear-host',clear:'clear-host',sls:'select-string',measure:'measure-object',ni:'new-item',sort:'sort-object',select:'select-object',history:'get-history',h:'get-history',man:'get-help',help:'get-help',md:'mkdir'};
 const NAMES={'get-childitem':'Get-ChildItem','set-location':'Set-Location','get-location':'Get-Location','get-content':'Get-Content','write-output':'Write-Output','remove-item':'Remove-Item','move-item':'Move-Item','copy-item':'Copy-Item','clear-host':'Clear-Host','select-string':'Select-String','measure-object':'Measure-Object','new-item':'New-Item','sort-object':'Sort-Object','select-object':'Select-Object','get-history':'Get-History','get-help':'Get-Help','get-alias':'Get-Alias','get-command':'Get-Command','get-process':'Get-Process',mkdir:'mkdir'};
 const SW=new Set(['recurse','force','line','descending','file','directory']),PN={type:'itemtype',dest:'destination',p:'path'};
 const pp=a=>{const n={},pos=[];for(let i=0;i<a.length;i++){const x=a[i];if(/^-[a-z]/i.test(x)){let k=x.slice(1).toLowerCase();k=PN[k]||k;if(SW.has(k))n[k]=true;else{n[k]=a[i+1];i++}}else pos.push(x)}return{n,pos}};
 const notFound=(cmd,p)=>({err:`${cmd}: Cannot find path '${disp(resolve(p))}' because it does not exist.`});
 const psRow=(nm,n)=>`${n.t==='d'?'d----':'-a---'}           12/6/2026  9:50 AM ${n.t==='d'?'      ':String((n.d||'').length).padStart(6)} ${nm}`;
 const psTable=(dir,items)=>{const head=`\n    Directory: ${disp(dir)}\n\nMode                 LastWriteTime         Length Name\n----                 -------------         ------ ----`;
  return{out:head+'\n'+items.map(([nm,n])=>psRow(nm,n)).join('\n'),html:esc(head)+'\n'+items.map(([nm,n])=>{const r=psRow(nm,n);return n.t==='d'?esc(r.slice(0,-nm.length))+`<span class="dir">${esc(nm)}</span>`:esc(r)}).join('\n')}};
 const PSC={
  'get-location':()=>({out:`\nPath\n----\n${disp(cwd)}`}),
  'set-location':a=>{const {n,pos}=pp(a),t=n.path||pos[0]||HOME,p=resolve(t),nd=node(p);if(!nd)return notFound('Set-Location',t);if(nd.t!=='d')return{err:`Set-Location: '${t}' is not a folder.`};prev=cwd;cwd=p;return{out:''}},
  'get-childitem':a=>{const {n,pos}=pp(a),T=n.path?[n.path]:pos.length?pos:['.'];
   if(T.length===1){const p=resolve(T[0]),nd=node(p);if(!nd)return notFound('Get-ChildItem',T[0]);if(nd.t==='d'){let ks=Object.keys(nd.c).sort((x,y)=>(nd.c[y].t==='d')-(nd.c[x].t==='d')||x.localeCompare(y));if(!n.force)ks=ks.filter(k=>!k.startsWith('.'));return psTable(p,ks.map(k=>[k,nd.c[k]]))}}
   const items=[];for(const t of T){const p=resolve(t),nd=node(p);if(!nd)return notFound('Get-ChildItem',t);items.push([split(p)[1],nd])}return psTable(cwd,items)},
  'get-content':(a,inp)=>{const {n,pos}=pp(a),f=n.path||pos[0];if(!f)return{err:'Get-Content: Supply a -Path.'};const nd=node(resolve(f));if(!nd)return notFound('Get-Content',f);if(nd.t==='d')return{err:`Get-Content: Unable to get content because it is a directory: '${disp(resolve(f))}'.`};
   let L=lines(nd.d);if(n.tail)L=L.slice(-(+n.tail));if(n.totalcount||n.first||n.head)L=L.slice(0,+(n.totalcount||n.first||n.head));return{out:L.join('\n')}},
  'write-output':a=>({out:a.join('\n')}),
  'new-item':a=>{const {n,pos}=pp(a),type=String(n.itemtype||'file').toLowerCase();let base=n.path||(n.name?null:pos[0]),nm=n.name||(n.path||!pos[0]?pos[0]:null);
   const target=nm?resolve((base?base+'/':'')+nm):base?resolve(base):null;if(!target)return{err:'New-Item: Supply -Name or -Path for the new item.'};
   if(node(target))return{err:`New-Item: An item with the specified name ${disp(target)} already exists.`};const [pd]=split(target),d=node(pd);if(!d||d.t!=='d')return notFound('New-Item',disp(pd));
   if(type.startsWith('d'))makeDir(target,false);else writeFile(target,n.value||'');return psTable(pd,[[split(target)[1],node(target)]])},
  mkdir:a=>PSC['new-item'](['-ItemType','Directory',...a]),
  'remove-item':a=>{const {n,pos}=pp(a),T=n.path?[n.path]:pos;if(!T.length)return{err:'Remove-Item: Supply a -Path.'};for(const t of T){const p=resolve(t),nd=node(p);if(!nd)return notFound('Remove-Item',t);
   if(nd.t==='d'&&Object.keys(nd.c).length&&!n.recurse)return{err:`Remove-Item: The item at ${disp(p)} has children and the -Recurse parameter was not specified.`};if(p==='/'||p===HOME||HOME.startsWith(p+'/'))return{err:'Remove-Item: Refusing to remove that folder in this practice shell.'};del(p)}return{out:''}},
  'move-item':a=>{const {n,pos}=pp(a),src=[...(n.path?[n.path]:[]),...(n.destination?pos:pos.slice(0,-1))],dst=n.destination||pos[pos.length-1];if(!src.length||!dst)return{err:'Move-Item: Supply a source and a -Destination.'};return moveCopy(src,dst,true,'Move-Item')},
  'copy-item':a=>{const {n,pos}=pp(a),src=[...(n.path?[n.path]:[]),...(n.destination?pos:pos.slice(0,-1))],dst=n.destination||pos[pos.length-1];if(!src.length||!dst)return{err:'Copy-Item: Supply a source and a -Destination.'};return moveCopy(src,dst,false,'Copy-Item',true)},
  'clear-host':()=>{$('#out',b).innerHTML='';return{out:'',cleared:true}},
  'select-string':(a,inp)=>{const {n,pos}=pp(a),pat=n.pattern||pos[0],f=n.path||pos[1];if(!pat)return{err:'Select-String: Supply a -Pattern.'};let src=inp||'',nm='';if(f){const nd=node(resolve(f));if(!nd)return notFound('Select-String',f);src=nd.d;nm=split(resolve(f))[1]}
   const re=new RegExp(pat.replace(/[.+?^${}()|[\]\\]/g,'\\$&'),'i');return{out:lines(src).map((l,i)=>[l,i+1]).filter(([l])=>re.test(l)).map(([l,i])=>nm?`${nm}:${i}:${l}`:l).join('\n')}},
  'measure-object':(a,inp)=>{const {n}=pp(a),c=lines(inp||'').length;return{out:n.line?`\nLines\n-----\n${String(c).padStart(5)}`:`\nCount    : ${c}`}},
  'sort-object':(a,inp)=>{const {n}=pp(a),L=lines(inp||'').sort();if(n.descending)L.reverse();return{out:L.join('\n')}},
  'select-object':(a,inp)=>{const {n}=pp(a),L=lines(inp||'');return{out:(n.first?L.slice(0,+n.first):n.last?L.slice(-(+n.last)):L).join('\n')}},
  'get-alias':a=>{const x=(a[0]||'').toLowerCase(),t=ALIAS[x];if(!t||t==='mkdir')return{err:`Get-Alias: This command cannot find a matching alias because an alias with the name '${a[0]||''}' does not exist.`};return{out:`\nCommandType     Name\n-----------     ----\nAlias           ${x} -> ${NAMES[t]}`}},
  'get-command':a=>{const x=(a[0]||'').toLowerCase();if(ALIAS[x]&&ALIAS[x]!=='mkdir')return PSC['get-alias']([x]);if(NAMES[x])return{out:`\nCommandType     Name\n-----------     ----\nCmdlet          ${NAMES[x]}`};return{err:`Get-Command: The term '${a[0]||''}' is not recognized as a name of a cmdlet, function, script file, or executable program.`}},
  'get-help':a=>({out:`Help is not installed in this practice shell. On a real PC, try Get-Help ${a[0]||'Get-ChildItem'} -Examples.`}),
  'get-history':()=>({out:hist.map((x,i)=>`${String(i+1).padStart(4)} ${x}`).join('\n')}),
  'get-process':()=>({out:`\n NPM(K)    PM(M)      WS(M)     CPU(s)      Id ProcessName\n ------    -----      -----     ------      -- -----------\n     84   412.20     388.10     951.42    9120 chrome\n     31    88.40      92.70      12.33    4412 explorer\n     47   960.50     901.20    2210.80    7781 UnrealEditor`})
 };

 /* ---- git ---- */
 const files=()=>{const out={},r=node(repo.root);const walk=(n,rel)=>{for(const k of Object.keys(n.c)){if(k==='.git')continue;const ch=n.c[k],rp=rel?rel+'/'+k:k;if(ch.t==='d')walk(ch,rp);else out[rp]=ch.d}};if(r)walk(r,'');return out};
 const ignored=p=>{const gi=node(repo.root+'/.gitignore');if(!gi)return false;return lines(gi.d).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#')).some(pat=>{const q=pat.replace(/\/$/,'');if(p===q||p.startsWith(q+'/'))return true;if(q.includes('*')){const re=new RegExp('^'+q.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+'$');return re.test(p.split('/').pop())}return p.split('/').pop()===q})};
 const tipId=()=>repo.br[repo.head]||null,snapOf=id=>id?repo.cm[id].snap:{},headSnap=()=>snapOf(tipId());
 const rel=x=>{const p=resolve(x);return p===repo.root?'':p.startsWith(repo.root+'/')?p.slice(repo.root.length+1):null};
 const inRepo=()=>repo&&(cwd===repo.root||cwd.startsWith(repo.root+'/'));
 const status=()=>{const W=files(),I=repo.idx,H=headSnap(),S1=[],S2=[],U=[];
  new Set([...Object.keys(I),...Object.keys(H)]).forEach(p=>{if(I[p]!==H[p])S1.push([H[p]==null?'new file':I[p]==null?'deleted':'modified',p])});
  Object.keys(I).forEach(p=>{if(W[p]==null)S2.push(['deleted',p]);else if(W[p]!==I[p])S2.push(['modified',p])});
  Object.keys(W).forEach(p=>{if(I[p]==null&&!ignored(p))U.push(p)});return{S1:S1.sort((a,b)=>a[1].localeCompare(b[1])),S2,U:U.sort()}};
 const anc=(a,b)=>{const seen=new Set(),q=[b];while(q.length){const x=q.shift();if(!x||seen.has(x))continue;if(x===a)return true;seen.add(x);q.push(...repo.cm[x].par)}return false};
 const base=(a,b)=>{const A=new Set(),q=[a];while(q.length){const x=q.shift();if(!x||A.has(x))continue;A.add(x);q.push(...repo.cm[x].par)}const q2=[b],s2=new Set();while(q2.length){const x=q2.shift();if(!x||s2.has(x))continue;if(A.has(x))return x;s2.add(x);q2.push(...repo.cm[x].par)}return null};
 const applySnap=(from,to)=>{Object.keys(from).forEach(p=>{if(to[p]==null)del(repo.root+'/'+p)});Object.keys(to).forEach(p=>writeFile(repo.root+'/'+p,to[p]))};
 const newId=()=>{let id;do{id=Math.random().toString(16).slice(2,9).padEnd(7,'0')}while(repo.cm[id]);return id};
 const mkCommit=(msg,par,snap)=>{const id=newId();repo.seq=(repo.seq||0)+1;repo.cm[id]={id,msg,par,snap:{...snap},seq:repo.seq};repo.br[repo.head]=id;return id};
 const deco=id=>{const L=Object.keys(repo.br).filter(k=>repo.br[k]===id).sort((x,y)=>(y===repo.head)-(x===repo.head)).map(k=>k===repo.head?'HEAD -> '+k:k);return L.length?` (${L.join(', ')})`:''};
 const dirty=()=>{const s=status();return s.S1.length||s.S2.length};
 const switchTo=(name,created)=>{const from=headSnap(),to=snapOf(repo.br[name]);applySnap(from,to);repo.head=name;repo.idx={...to};return{out:created?`Switched to a new branch '${name}'`:`Switched to branch '${name}'`}};
 const GIT=a=>{const sub=a[0],r=a.slice(1);
  if(!sub)return{out:'usage: git <command>. Try init, status, add, commit, log, branch, switch, merge, restore, diff.'};
  if(sub==='init'){if(repo&&repo.root===cwd)return{out:`Reinitialized existing Git repository in ${cwd}/.git/`};repo={root:cwd,cm:{},br:{},head:'main',idx:{},merging:null};node(cwd).c['.git']={t:'d',c:{HEAD:{t:'f',d:'ref: refs/heads/main'}}};return{out:`Initialized empty Git repository in ${cwd}/.git/`}}
  if(!inRepo())return{err:'fatal: not a git repository (or any of the parent directories): .git'};
  if(sub==='status'){const s=status(),o=[`On branch ${repo.head}`],hh=[esc(o[0])];if(!tipId()){o.push('','No commits yet');hh.push('','No commits yet')}
   if(repo.merging){o.push('All conflicts fixed but you are still merging.','  (use "git commit" to conclude merge)');hh.push(esc(o[o.length-2]),esc(o[o.length-1]))}
   if(s.S1.length){o.push('','Changes to be committed:');hh.push('','Changes to be committed:');s.S1.forEach(([k,p])=>{const l=`\t${(k+':').padEnd(12)}${p}`;o.push(l);hh.push(`<span class="gg">${esc(l)}</span>`)})}
   if(s.S2.length){o.push('','Changes not staged for commit:');hh.push('','Changes not staged for commit:');s.S2.forEach(([k,p])=>{const l=`\t${(k+':').padEnd(12)}${p}`;o.push(l);hh.push(`<span class="rr">${esc(l)}</span>`)})}
   if(s.U.length){o.push('','Untracked files:');hh.push('','Untracked files:');s.U.forEach(p=>{o.push('\t'+p);hh.push(`<span class="rr">\t${esc(p)}</span>`)})}
   if(!s.S1.length&&!s.S2.length&&!s.U.length){const m=tipId()?'nothing to commit, working tree clean':'nothing to commit (create/copy files and use "git add" to track)';o.push(m);hh.push(m)}
   return{out:o.join('\n'),html:hh.join('\n')}}
  if(sub==='add'){if(!r.length)return{err:'Nothing specified, nothing added.'};const W=files();
   for(const x of r){const all=x==='.'||x==='-A'||x==='--all';const p=all?(x==='.'?rel('.'):''):rel(x);if(p===null)return{err:`fatal: ${x}: '${x}' is outside repository`};
    const match=k=>p===''||k===p||k.startsWith(p+'/');const ks=new Set([...Object.keys(W),...Object.keys(repo.idx)].filter(match).filter(k=>!(W[k]!=null&&repo.idx[k]==null&&ignored(k))));
    if(!ks.size){if(!all)return{err:`fatal: pathspec '${x}' did not match any files`};continue}
    ks.forEach(k=>{if(W[k]==null)delete repo.idx[k];else repo.idx[k]=W[k]})}return{out:''}}
  if(sub==='commit'){let msg=null,am=false;for(let i=0;i<r.length;i++){if(r[i]==='-m'){msg=r[i+1];i++}else if(r[i]==='-am'){am=true;msg=r[i+1];i++}else if(r[i]==='-a')am=true}
   if(msg==null)return{err:'Use git commit -m "message" here. Real Git would open an editor for the message.'};
   if(am){const W=files();Object.keys(repo.idx).forEach(k=>{if(W[k]==null)delete repo.idx[k];else repo.idx[k]=W[k]})}
   const H=headSnap(),I=repo.idx,ch=new Set([...Object.keys(I),...Object.keys(H)].filter(p=>I[p]!==H[p]));
   if(!ch.size&&!repo.merging){const s=status();return{out:s.S2.length||s.U.length?'no changes added to commit (use "git add" first)':'nothing to commit, working tree clean'}}
   if(Object.values(I).some(v=>/^<<<<<<< /m.test(v)))return{err:'error: Committing is not possible because you still have conflict markers in a file.'};
   const first=!tipId(),par=[tipId(),repo.merging].filter(Boolean);repo.merging=null;const id=mkCommit(msg,par,I);
   return{out:`[${repo.head}${first?' (root-commit)':''} ${id}] ${msg}\n ${ch.size} file${ch.size===1?'':'s'} changed`}}
  if(sub==='log'){let id=tipId();if(!id)return{err:`fatal: your current branch '${repo.head}' does not have any commits yet`};const one=r.includes('--oneline'),o=[];
   while(id){const cm=repo.cm[id];o.push(one?`${id}${deco(id)} ${cm.msg}`:`commit ${id}${deco(id)}${cm.par.length>1?'\nMerge: '+cm.par.join(' '):''}\nAuthor: Luke <luke@lpworx.com>\nDate:   Sun Dec 6 09:50 2026\n\n    ${cm.msg}\n`);id=cm.par[0]}
   return{out:o.join('\n'),html:o.map(l=>esc(l).replace(/^(commit )?([0-9a-f]{7})/gm,(m,a,h)=>(a||'')+`<span class="hit">${h}</span>`)).join('\n')}}
  if(sub==='branch'){if(!r.length)return{out:Object.keys(repo.br).sort().map(k=>(k===repo.head?'* ':'  ')+k).join('\n')||''};
   if(r[0]==='-d'||r[0]==='-D'){const nm=r[1];if(!repo.br[nm])return{err:`error: branch '${nm}' not found`};if(nm===repo.head)return{err:`error: cannot delete branch '${nm}' used by worktree at '${repo.root}'`};
    if(r[0]==='-d'&&!anc(repo.br[nm],tipId()))return{err:`error: the branch '${nm}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${nm}'.`};const id=repo.br[nm];delete repo.br[nm];return{out:`Deleted branch ${nm} (was ${id}).`}}
   const nm=r[0];if(!tipId())return{err:`fatal: not a valid object name: '${repo.head}'`};if(repo.br[nm])return{err:`fatal: a branch named '${nm}' already exists`};repo.br[nm]=tipId();return{out:''}}
  if(sub==='switch'||sub==='checkout'){const create=r[0]==='-c'||r[0]==='-b',nm=create?r[1]:r[0];if(!nm)return{err:`usage: git ${sub} [${sub==='switch'?'-c':'-b'}] <branch>`};
   if(create){if(repo.br[nm])return{err:`fatal: a branch named '${nm}' already exists`};if(!tipId())return{err:'fatal: make a first commit before creating branches here'};repo.br[nm]=tipId();repo.head=nm;return{out:`Switched to a new branch '${nm}'`}}
   if(!repo.br[nm])return{err:`fatal: invalid reference: ${nm}`};if(nm===repo.head)return{out:`Already on '${nm}'`};
   if(dirty()){const s=status();return{err:`error: Your local changes to the following files would be overwritten by ${sub}:\n\t${[...s.S1,...s.S2].map(x=>x[1]).join('\n\t')}\nPlease commit your changes or stash them before you switch branches.`}}
   return switchTo(nm,false)}
  if(sub==='merge'){const nm=r[0],t=repo.br[nm],cur=tipId();if(!t)return{err:`merge: ${nm} - not something we can merge`};if(dirty())return{err:'error: commit or stash your changes before you merge.'};
   if(anc(t,cur))return{out:'Already up to date.'};
   if(anc(cur,t)){const from=headSnap(),to=snapOf(t);applySnap(from,to);repo.br[repo.head]=t;repo.idx={...to};const ch=[...new Set([...Object.keys(from),...Object.keys(to)])].filter(p=>from[p]!==to[p]);return{out:`Updating ${cur}..${t}\nFast-forward\n ${ch.join('\n ')}\n ${ch.length} file${ch.length===1?'':'s'} changed`}}
   const B=snapOf(base(cur,t)),O=headSnap(),T=snapOf(t),M={},conf=[];
   new Set([...Object.keys(O),...Object.keys(T),...Object.keys(B)]).forEach(p=>{const o=O[p],th=T[p],bb=B[p];if(o===th){if(o!=null)M[p]=o}else if(o===bb){if(th!=null)M[p]=th}else if(th===bb){if(o!=null)M[p]=o}else{conf.push(p);M[p]=`<<<<<<< HEAD\n${(o||'').replace(/\n$/,'')}\n=======\n${(th||'').replace(/\n$/,'')}\n>>>>>>> ${nm}\n`}});
   applySnap(O,M);if(conf.length){repo.merging=t;Object.keys(M).forEach(p=>{if(!conf.includes(p))repo.idx[p]=M[p]});return{err:conf.map(p=>`CONFLICT (content): Merge conflict in ${p}`).join('\n')+'\nAutomatic merge failed; fix conflicts and then commit the result.'}}
   repo.idx={...M};mkCommit(`Merge branch '${nm}'`,[cur,t],M);return{out:"Merge made by the 'ort' strategy."}}
  if(sub==='restore'){const staged=r.includes('--staged'),ps2=r.filter(x=>x!=='--staged');if(!ps2.length)return{err:'fatal: you must specify path(s) to restore'};const H=headSnap();
   for(const x of ps2){const p=rel(x);if(p===null)return{err:`error: pathspec '${x}' did not match any file(s) known to git`};const keys=Object.keys(staged?{...H,...repo.idx}:repo.idx).filter(k=>p===''||k===p||k.startsWith(p+'/'));
    if(!keys.length)return{err:`error: pathspec '${x}' did not match any file(s) known to git`};keys.forEach(k=>{if(staged){if(H[k]==null)delete repo.idx[k];else repo.idx[k]=H[k]}else writeFile(repo.root+'/'+k,repo.idx[k])})}return{out:''}}
  if(sub==='diff'){const staged=r.includes('--staged')||r.includes('--cached'),A=staged?headSnap():repo.idx,Bs=staged?repo.idx:files(),o=[],hh=[];
   Object.keys({...A,...(staged?Bs:{})}).sort().forEach(p=>{const x=A[p],y=Bs[p];if(!staged&&y==null&&x==null)return;if(x===y)return;if(!staged&&A[p]==null)return;
    const xl=lines(x||''),yl=lines(y||''),hdr=[`diff --git a/${p} b/${p}`,`--- a/${p}`,`+++ b/${p}`];o.push(...hdr);hh.push(...hdr.map(esc));
    xl.filter(l=>!yl.includes(l)).forEach(l=>{o.push('-'+l);hh.push(`<span class="rr">-${esc(l)}</span>`)});yl.filter(l=>!xl.includes(l)).forEach(l=>{o.push('+'+l);hh.push(`<span class="gg">+${esc(l)}</span>`)})});
   return{out:o.join('\n'),html:hh.join('\n')}}
  if(['push','pull','fetch','clone','remote'].includes(sub))return{err:'This practice repo has no remote. On a real repo, push sends commits to GitHub and pull brings theirs down.'};
  return{err:`git ${sub} is not available in this practice shell. Try status, add, commit, log, branch, switch, merge, restore or diff.`}};

 /* ---- tokenizer and runner ---- */
 const tokenize=line=>{const t=[];let cur='',q=null,has=false;const push=()=>{if(cur||has){t.push({s:cur,q:has});cur='';has=false}};
  for(let i=0;i<line.length;i++){const ch=line[i];if(q){if(ch===q)q=null;else cur+=ch;continue}
   if(ch==='"'||ch==="'"){q=ch;has=true;continue}if(/\s/.test(ch)){push();continue}
   if(ch==='|'){push();t.push({op:'|'});continue}if(ch==='>'){push();if(line[i+1]==='>'){t.push({op:'>>'});i++}else t.push({op:'>'});continue}cur+=ch}
  if(q)return null;push();return t};
 function exec(seg,inp){const name=seg[0].s,args=[];seg.slice(1).forEach(t=>{if(!t.q&&t.s.includes('*'))args.push(...glob(t.s));else args.push(t.s)});
  if(ps){const k=ALIAS[name.toLowerCase()]||name.toLowerCase(),fn=PSC[k];if(!fn)return{err:`${name}: The term '${name}' is not recognized as a name of a cmdlet, function, script file, or executable program.`};return fn(args,inp)}
  if(name==='git')return st.git?GIT(args):{err:'git is not available in this practice shell.'};
  const fn=BC[name];if(!fn)return{err:`${name}: command not found`};return fn(args,inp)}
 const run=line=>{const toks=tokenize(line);if(!toks)return{err:'Unclosed quote. Close it and try again.'};if(!toks.length)return{out:''};
  const segs=[[]];let redir=null;
  for(let i=0;i<toks.length;i++){const t=toks[i];if(t.op==='|'){segs.push([]);continue}if(t.op){const f=toks[i+1];if(!f||f.op)return{err:`Missing a file name after ${t.op}`};redir={m:t.op,f:f.s};i++;continue}segs[segs.length-1].push(t)}
  let inp=null,res={out:''};for(const sg of segs){if(!sg.length)return{err:'Empty command in the pipeline.'};res=exec(sg,inp);if(res.err)return res;inp=res.out||''}
  if(redir){const p=resolve(redir.f),[pd,nm]=split(p),d=node(pd);if(!d||d.t!=='d')return{err:`${redir.f}: No such file or directory`};const k=findKey(d,nm),ex=k&&d.c[k];if(ex&&ex.t==='d')return{err:`${redir.f}: Is a directory`};
   const txt=(res.out||'').replace(/\n?$/,'\n');if(redir.m==='>>'&&ex)ex.d=(ex.d&&!ex.d.endsWith('\n')?ex.d+'\n':ex.d||'')+txt;else d.c[k||nm]={t:'f',d:txt};return{out:''}}
  return res};

 /* ---- task checks ---- */
 const api={get cwd(){return cwd},get last(){return hist[hist.length-1]||''},get out(){return lastOut},
  exists:p=>!!node(resolve(p)),isDir:p=>{const n=node(resolve(p));return!!n&&n.t==='d'},read:p=>{const n=node(resolve(p));return n&&n.t==='f'?n.d:null},ran:re=>hist.some(x=>re.test(x)),
  get repo(){return repo},get branch(){return repo&&repo.head},branches:()=>repo?Object.keys(repo.br):[],tip:x=>repo&&repo.br[x],
  count:()=>{if(!repo)return 0;let n=0,id=tipId();while(id){n++;id=repo.cm[id].par[0]}return n},
  staged:p=>!!repo&&repo.idx[p]!=null&&repo.idx[p]!==headSnap()[p],headFile:p=>repo?headSnap()[p]:undefined};

 /* ---- UI ---- */
 b.innerHTML=`${st.title?`<h2>${st.title}</h2>`:''}<div class="prose"><p>${st.intro}</p></div><div class="task" id="tk"></div>${st.git?'<div class="ggraph" id="gg" aria-live="polite"></div>':''}
 <div class="term shell"><div class="tb"><i></i><i></i><i></i><span>${ps?'PowerShell':'bash'} · ${ps?'Windows':USER+'@'+HOST}</span></div><div class="out" id="out"></div>
 <form class="sline" id="sf" autocomplete="off"><span class="ps1" id="p1"></span><input id="si" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Type a command"></form></div>
 <div class="acts"><button class="btn sm ghost" id="hn" type="button">Hint</button><button class="btn sm ghost" id="tb" type="button">Tab</button><button class="btn sm ghost" id="up" type="button">Last command</button></div>`;
 const out=$('#out',b),inp=$('#si',b),p1=$('#p1',b);
 const prompt=()=>ps?`PS ${disp(cwd)}> `:`${USER}@${HOST}:${disp(cwd)}$ `;
 const drawGraph=()=>{const g=$('#gg',b);if(!g)return;if(!repo||!Object.keys(repo.cm).length){g.innerHTML=`<span class="dim">${repo?'No commits yet.':'Not a Git repository yet.'} The commit graph appears here.</span>`;return}
  const ids=Object.values(repo.cm).sort((x,y)=>y.seq-x.seq).map(x=>x.id),lane={},order=['main',...Object.keys(repo.br).filter(k=>k!=='main').sort()];
  order.forEach((br,li)=>{let id=repo.br[br];while(id&&lane[id]==null){lane[id]=li;id=repo.cm[id].par[0]}});ids.forEach(id=>{if(lane[id]==null)lane[id]=order.length});
  const used=[...new Set(ids.map(i=>lane[i]))].sort((x,y)=>x-y),RH=24,X=l=>14+used.indexOf(l)*20,Y=i=>14+i*RH,row={};ids.forEach((id,i)=>row[id]=i);let s='';
  ids.forEach(id=>repo.cm[id].par.forEach(p=>{if(row[p]==null)return;const x1=X(lane[id]),y1=Y(row[id]),x2=X(lane[p]),y2=Y(row[p]);s+=x1===x2?`<path class="ge" d="M${x1} ${y1}V${y2}"/>`:`<path class="ge" d="M${x1} ${y1}C${x1} ${y1+RH*.7} ${x2} ${y2-RH*.7} ${x2} ${y2}"/>`}));
  const lx=14+used.length*20+4;ids.forEach(id=>{const cm=repo.cm[id],x=X(lane[id]),y=Y(row[id]),tips=Object.keys(repo.br).filter(k=>repo.br[k]===id),hd=repo.br[repo.head]===id;
   s+=`<circle class="gn ${hd?'hd':''}" cx="${x}" cy="${y}" r="${hd?6:4.5}"/><text class="gt3" x="${lx}" y="${y+4}"><tspan class="gid">${id}</tspan>${tips.map(t=>` <tspan class="gbr${t===repo.head?' cur':''}">${t===repo.head?'HEAD → ':''}${esc(t)}</tspan>`).join('')} ${esc(cm.msg)}</text>`});
  g.innerHTML=`<svg class="gsvg" viewBox="0 0 340 ${Y(ids.length-1)+12}" role="img" aria-label="Commit graph">${s}</svg>`};
 const showTask=()=>{drawGraph();const t=tasks[ti];$('#tk',b).innerHTML=t?`<small>Task ${ti+1} of ${tasks.length}</small><p>${t.q}</p>`:`<small>All ${tasks.length} tasks done</small><p>Nice work in the shell.</p>`;p1.textContent=prompt()};
 const print=(cls,html)=>{const s=document.createElement('span');s.className=cls;s.innerHTML=html;out.append(s);out.scrollTop=out.scrollHeight};
 if(repo===null&&st.repo){const save=cwd;GIT(['init']);GIT(['add','.']);GIT(['commit','-m','Initial commit']);cwd=save}
 print('dim',esc(st.motd||(ps?'Windows PowerShell practice shell. Type commands and press Enter.':'Practice shell. Type commands and press Enter. Try help.')));
 const submit=line=>{line=line.trim();print('pr',esc(prompt())+`<b>${esc(line)}</b>`);if(!line){showTask();return}
  hist.push(line);hp=-1;const r=run(line);lastOut=r.err||r.out||'';
  if(r.err)print('er',esc(r.err));else if(!r.cleared&&(r.html||r.out))print('res',r.html||esc(r.out));
  if(r.err)SFX.tap();
  const t=tasks[ti];if(t&&t.ok(api)){ti++;SFX.pair();c.clear();if(ti>=tasks.length){inp.blur();c.done(st.why||'Every task done, typed by hand.')}}
  showTask();out.scrollTop=out.scrollHeight};
 $('#sf',b).onsubmit=e=>{e.preventDefault();const v=inp.value;inp.value='';submit(v)};
 const complete=()=>{const v=inp.value,m=v.match(/(\S*)$/),word=m[1],i=word.lastIndexOf('/'),dir=i>=0?word.slice(0,i+1):'',part=word.slice(i+1),d=node(resolve(dir||'.'));
  if(!d||d.t!=='d')return;const opts=Object.keys(d.c).filter(k=>(ps?k.toLowerCase().startsWith(part.toLowerCase()):k.startsWith(part))&&(!k.startsWith('.')||part.startsWith('.')));
  if(opts.length===1){const k=opts[0];inp.value=v.slice(0,v.length-word.length)+dir+k+(d.c[k].t==='d'?'/':' ')}else if(opts.length>1){print('dim',esc(opts.join('  ')));let pre=opts[0];opts.forEach(o=>{while(!o.startsWith(pre))pre=pre.slice(0,-1)});if(pre.length>part.length)inp.value=v.slice(0,v.length-word.length)+dir+pre}inp.focus()};
 inp.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();complete()}else if(e.key==='ArrowUp'){e.preventDefault();if(!hist.length)return;hp=hp<0?hist.length-1:Math.max(0,hp-1);inp.value=hist[hp]}else if(e.key==='ArrowDown'){e.preventDefault();if(hp<0)return;hp++;if(hp>=hist.length){hp=-1;inp.value=''}else inp.value=hist[hp]}};
 $('#tb',b).onclick=complete;
 $('#up',b).onclick=()=>{if(hist.length){inp.value=hist[hist.length-1];inp.focus()}};
 $('#hn',b).onclick=()=>{const t=tasks[ti];if(!t)return;const H=[].concat(t.hint);c.tip(`Try ${H.map(x=>`<code>${esc(x)}</code>`).join(', then ')}`)};
 out.onclick=()=>inp.focus();
 showTask();
}
RENDER.shell=shellStep;

SIMS.chmod=function(b,c){
 const T=[['setup.sh','A script: you read, write and run it. Everyone else may read and run it.',755],['index.html','A web page: you read and write it. Everyone else only reads it.',644],['id_ed25519','Your SSH private key: only you read and write it. Nobody else gets anything.',600]];
 const who=['Owner','Group','Others'],what=[['Read',4,'r'],['Write',2,'w'],['Run',1,'x']];let k=0,bits=[6,4,4];
 b.innerHTML=`<h2>Set the permissions</h2><div class="sim"><div class="task" id="tk"></div><div class="perm" id="pm"></div><pre class="code" id="pl"></pre><button class="btn sm" id="ap">Apply chmod</button></div>`;
 const sym=()=>bits.map(v=>what.map(([,n,ch])=>v&n?ch:'-').join('')).join(''),num=()=>bits.join('');
 const draw=()=>{const f=k<T.length?T[k][0]:'';$('#tk',b).innerHTML=k<T.length?`<small>Task ${k+1} of ${T.length} · ${f}</small><p>${T[k][1]}</p>`:'<small>All tasks done</small><p>Read 4, write 2, run 1. Add them up for each group.</p>';
  $('#pm',b).innerHTML='<span></span>'+what.map(w=>`<span class="ph">${w[0]}<small>${w[1]}</small></span>`).join('')+who.map((wh,i)=>`<span class="pw">${wh}<b>${bits[i]}</b></span>`+what.map(([,n])=>`<button class="pbit ${bits[i]&n?'on':''}" data-i="${i}" data-n="${n}" aria-pressed="${!!(bits[i]&n)}" aria-label="${wh} ${n}"></button>`).join('')).join('');
  $('#pl',b).textContent=`$ chmod ${num()} ${f}\n-${sym()} 1 luke luke ${f}`;
  $$('.pbit',b).forEach(o=>o.onclick=()=>{bits[+o.dataset.i]^=+o.dataset.n;SFX.tap();c.clear();draw()})};
 $('#ap',b).onclick=()=>{if(k>=T.length)return;if(+num()===T[k][2]){SFX.pair();c.clear();k++;draw();if(k>=T.length){$('#ap',b).disabled=true;c.done('755 for scripts and folders, 644 for normal files, 600 for private keys. Those three cover most of real life.')}}else c.wrong(`That is ${num()}, or ${sym()}. Check each row against the task.`)};
 draw();
};
