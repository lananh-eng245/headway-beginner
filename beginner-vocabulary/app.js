/* Beginner Vocabulary: lesson path in the style of Sky Words 4. Data comes encrypted from d/index.bin (see vault.js). */
let DATA=null,UNITS=[],W={},ALL=[],SECS=[];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const uniq=a=>[...new Set(a)];
const T=k=>W[k].t;
const plain=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const yest=()=>{const d=new Date();d.setDate(d.getDate()-1);return ymd(d)};
const norm=s=>plain(s).toLowerCase().replace(/[’‘`´]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
const letters=s=>plain(s).toLowerCase().replace(/[^a-z]/g,'');

/* pictures: icon name, '#11' a number, 'c:tháng 1' a calendar page, 'o:#fff' a colour */
const svgUri=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const numSvg=n=>svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="6" y="10" width="88" height="80" rx="20" fill="#ffc93c"/><rect x="6" y="10" width="88" height="72" rx="20" fill="#ffdf7e"/><text x="50" y="63" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="${n.length>8?15:n.length>4?20:n.length>3?30:n.length>2?38:46}" fill="#5a3d00">${esc(n)}</text></svg>`);
function calSvg(l){const f=l.length>9?14:l.length>7?16:20;return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="8" y="14" width="84" height="78" rx="12" fill="#fff" stroke="#d7e6cc" stroke-width="3"/><path d="M8 26a12 12 0 0 1 12-12h60a12 12 0 0 1 12 12v12H8z" fill="#ff5a5f"/><rect x="26" y="6" width="7" height="16" rx="3.5" fill="#53694f"/><rect x="67" y="6" width="7" height="16" rx="3.5" fill="#53694f"/><text x="50" y="71" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="${f}" fill="#1c3a1e">${esc(l)}</text></svg>`)}
const colSvg=c=>svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 8c22 0 40 15 40 36 0 24-20 22-22 34-2 10-10 14-20 14C26 92 10 74 10 50S28 8 50 8z" fill="${c}" stroke="#1c3a1e" stroke-opacity=".25" stroke-width="3"/></svg>`);
const src=p=>p[0]==='#'?numSvg(p.slice(1)):p.startsWith('c:')?calSvg(p.slice(2)):p.startsWith('o:')?colSvg(p.slice(2)):'ic/'+p+'.svg';
const picN=(p,cls='')=>p?`<span class="pic ${cls}"><img src="${src(p)}" alt="" loading="lazy"></span>`:'';
const pic=(k,cls)=>picN(W[k].p,cls);
/* a picture always carries its Vietnamese meaning, so that no picture has to be guessed */
const tileK=k=>pic(k)+`<span class="cap ${W[k].p?'':'solo'}">${esc(W[k].vi)}</span>`;

/* ---------- sections and lessons ---------- */
const COL=[['#58B947','#2f7d22'],['#2B9BF4','#1565c0'],['#FF8A3D','#b34a00'],['#A35BE0','#7a35b5'],['#EF5DA0','#b32a6d'],['#1FB5A8','#0d766d']];
const LN={learn:['Từ mới','n-learn','Làm quen từ mới, rồi chọn đúng nghĩa và hình.'],listen:['Nghe và đọc','n-listen','Nghe, đọc và ghép cặp các từ vừa học.'],write:['Viết từ','n-spell','Điền chữ còn thiếu, ghép chữ cái và viết từ.'],
 sent:['Mẫu câu','n-sent','Điền từ, hỏi – đáp và xếp câu.'],speak:['Luyện nói','n-speak','Bấm mic rồi đọc to từ và mẫu câu.'],chal:['Thử thách','n-chal','Trộn tất cả các dạng bài. Cố gắng không sai nhé!'],
 rwords:['Ôn từ vựng','n-book','Nghe, đọc và ghép cặp từ của nhiều unit.'],rwrite:['Ôn viết','n-spell','Ghép chữ cái và viết từ của nhiều unit.'],rsent:['Ôn mẫu câu','n-sent','Mẫu câu của nhiều unit trộn lẫn.'],rmix:['Ôn xen kẽ','n-book','Từ vựng, viết và mẫu câu xen kẽ nhau.']};
const kindOf=k=>k.replace(/\d+$/,''),numOf=k=>+(/\d+$/.exec(k)||[1])[0];
const PLK={learn:'vocab',rwords:'vocab',listen:'listen',write:'write',rwrite:'write',sent:'read',rsent:'read',speak:'speak',chal:'chal',rmix:'vocab'};
const BADGE={vocab:'books',listen:'headphone',write:'pencil',read:'open-book',speak:'studio-microphone',chal:'trophy'};
const plSvg=(k,cls='')=>`<span class="pl ${cls}" aria-hidden="true"><svg viewBox="0 0 120 96"><use href="#mascot-sym"/></svg><img src="ic/${BADGE[k]}.svg" alt=""></span>`;
const info=(s,k)=>{const [name,icon,d]=LN[kindOf(k)],many=s.nodes.filter(x=>kindOf(x)===kindOf(k)).length>1;return {name:name+(many?' '+numOf(k):''),icon,d:kindOf(k)==='learn'?UNITS[s.units[0]-1].groups[numOf(k)-1].map(T).slice(0,4).join(', ')+'…':d}};
function setup(data){
 DATA=data;W={};
 UNITS=data.units.map((u,i)=>{const [c,cd]=COL[i%COL.length];u.c=c;u.cd=cd;u.words=u.groups.flat();for(const k in u.w){const [t,vi,p]=u.w[k];W[k]={t,vi,p,u:u.n}}u.sents.forEach(s=>s.u=u.n);u.qas=u.sents.filter(s=>s.q);return u});
 ALL=UNITS.flatMap(u=>u.words);SECS=[];
 const RN=['rwords1','rmix1','rwrite1','rsent1','rmix2','speak1','chal1'];
 const rev=(id,title,sub,a,b,L='★',c='#F5A300',cd='#9a6200')=>SECS.push({id,title,chip:title,L,sub,c,cd,units:UNITS.slice(a-1,b).map(u=>u.n),nodes:RN,rev:1});
 UNITS.forEach(u=>{
  const nodes=[];let since=0,m=0;u.span={};
  u.groups.forEach((g,i)=>{nodes.push('learn'+(i+1));since++;const last=i===u.groups.length-1;if(since===3||(last&&since)){const kind=m%2?'write':'listen',key=kind+(Math.floor(m/2)+1);nodes.push(key);u.span[key]=u.groups.slice(i+1-since,i+1).flat();m++;since=0}});
  if(!u.span.write1){nodes.push('write1');u.span.write1=u.words}
  nodes.push('sent1','sent2','speak1','chal1');
  SECS.push({id:'u'+u.n,title:'Unit '+u.n+' · '+u.title,chip:'U'+u.n,L:String(u.n),sub:u.vi,c:u.c,cd:u.cd,units:[u.n],nodes});
  if(u.n===5)rev('r1','Review 1','Ôn tập Units 1 – 5',1,5);
  if(u.n===10)rev('r2','Review 2','Ôn tập Units 6 – 10',6,10);
  if(u.n===14){rev('r3','Review 3','Ôn tập Units 11 – 14',11,14);rev('r4','Ôn cả sách','Units 1 – 14',1,14,'♛')}
 });
}

/* ---------- saved progress ---------- */
const KEY='beginner-vocabulary-v1';
let S={xp:0,streak:0,last:'',day:'',dayXp:0,done:{},sound:true};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const ROUNDS=3;const fullDone=id=>(S.done[id]||0)>=ROUNDS;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
if(S.day!==today()){S.day=today();S.dayXp=0}
if(S.last&&S.last!==today()&&S.last!==yest())S.streak=0;
const GOAL=30;

/* ---------- sound effects ---------- */
let AC=null;
const ac=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC};
function tone(f,t0,dur,type='sine',vol=.14,f2){const a=ac();if(!a||!S.sound)return;const t=a.currentTime+t0;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.05)}
const SFX={
 tap:()=>tone(520,0,.07,'triangle',.12,820),
 place:()=>tone(700,0,.06,'sine',.12,1000),
 back:()=>tone(600,0,.06,'sine',.1,380),
 ok:()=>{tone(784,0,.12,'triangle',.13);tone(1047,.1,.14,'triangle',.13);tone(1568,.2,.28,'sine',.1)},
 bad:()=>{tone(260,0,.16,'square',.05,190);tone(200,.14,.26,'square',.05,140)},
 match:()=>{tone(880,0,.08,'sine',.12,1320);tone(1320,.07,.1,'sine',.08)},
 win:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.11,.22,'triangle',.12));[1047,1319,1568].forEach(f=>tone(f,.6,.7,'sine',.07))},
 combo:()=>{[988,1319,1760].forEach((f,i)=>tone(f,i*.06,.12,'sine',.08))},
 lose:()=>{[440,392,330,262].forEach((f,i)=>tone(f,i*.16,.24,'triangle',.1))},
};


/* ---------- voices: clips cut from the course recordings, nothing else ---------- */
const PLAYER=new Audio();PLAYER.preload='auto';PLAYER.setAttribute('playsinline','');
let unlocked=false;const unlock=()=>{if(unlocked)return;unlocked=true;try{PLAYER.src='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABgAAAykAWlpaWlpaWlpaWlpaWlpaWnt7e3t7e3t7e3t7e3t7e3t7nJycnJycnJycnJycnJycnL29vb29vb29vb29vb29vb293t7e3t7e3t7e3t7e3t7e3t7/////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQCowAAAAAAAAMpso+sIAAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';const pr=PLAYER.play();pr&&pr.then(()=>{if(PLAYER.src.startsWith('data:'))PLAYER.pause()}).catch(()=>{})}catch(e){}try{ac()}catch(e){}};
['touchend','pointerup','keydown'].forEach(ev=>addEventListener(ev,unlock,{once:false,passive:true,capture:true}));
let talkEl=null,playNo=0;const CL={};
const clipAt=(text,u)=>{const v=DATA.voice,key=norm(text);if(u&&v[u]?.[key])return [u,...v[u][key]];for(const n in v)if(v[n][key])return [n,...v[n][key]];return null};
const has=(text,u)=>!!clipAt(text,u);
function clipUrl([u,off,len]){const id=u+'@'+off;return CL[id]??=Vault.pack(u).then(b=>URL.createObjectURL(new Blob([new Uint8Array(b,off,len)],{type:'audio/mpeg'}))).catch(e=>{delete CL[id];throw e})}
function hush(){playNo++;PLAYER.onended=PLAYER.onerror=null;try{PLAYER.pause()}catch(e){}if(talkEl)talkEl.classList.remove('talk');talkEl=null}
async function say(text,slow,el,after,u){
 hush();const c=clipAt(text,u||(L&&L.cur&&L.cur.u));if(!c){after&&after();return}
 const me=playNo;talkEl=el||null;if(el)el.classList.add('talk');
 let done=false;const fin=()=>{if(done||me!==playNo)return;done=true;if(el)el.classList.remove('talk');after&&after()};
 try{const url=await clipUrl(c);if(me!==playNo)return;PLAYER.onended=fin;PLAYER.onerror=fin;PLAYER.src=url;PLAYER.playbackRate=slow?.7:1;PLAYER.preservesPitch=true;await PLAYER.play()}
 catch(e){if(me===playNo&&!(e&&e.name==='NotAllowedError'))toast('Chưa tải được giọng đọc, bạn kiểm tra mạng nhé');fin()}
}

/* ---------- confetti / toast ---------- */
function confetti(n=70){const cols=['#ffc93c','#ff5a5f','#3cc35f','#2b9bf4','#9b51e0','#ff8a3d','#ff6fb5'];for(let i=0;i<n;i++){const d=document.createElement('i');d.className='cf';d.style.left=Math.random()*100+'vw';d.style.background=pick(cols);d.style.setProperty('--dx',(Math.random()*160-80)+'px');d.style.animationDuration=(1.6+Math.random()*1.6)+'s';d.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),3800)}}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1500)}


/* ---------- header / tabs ---------- */
function hdr(){
 $('hStreak').textContent=S.streak;$('hXp').textContent=S.xp;
 const p=Math.min(100,Math.round(S.dayXp/GOAL*100));$('goal1').style.width=$('goal2').style.width=p+'%';
 $('goalT1').textContent='Mục tiêu hôm nay · '+S.dayXp+' / '+GOAL+' XP';$('goalT2').textContent=S.dayXp>=GOAL?'Đã đạt mục tiêu hôm nay! Giỏi quá!':`${S.dayXp} / ${GOAL} XP hôm nay`;
 $('bSound').innerHTML=`<svg><use href="#i-${S.sound?'spk':'mute'}"/></svg>`;
}
const VIEWS=['learn','words','pats'];
function tab(v){VIEWS.forEach(x=>{$('view-'+x).hidden=x!==v;$('t-'+x).setAttribute('aria-selected',x===v)});renderChips(v);window.scrollTo({top:0})}
VIEWS.forEach(v=>$('t-'+v).onclick=()=>{SFX.tap();tab(v)});
function renderChips(v){const list=v==='learn'?SECS:SECS.filter(s=>!s.rev);$('chips').innerHTML=list.map(s=>`<button data-j="${v}-${s.id}"><i style="background:${s.c}"></i>${esc(s.chip)}</button>`).join('')}
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;SFX.tap();const el=$(b.dataset.j);if(el){const h=document.querySelector('header').offsetHeight+12;scrollTo({top:el.getBoundingClientRect().top+scrollY-h,behavior:'smooth'})}};

/* ---------- path ---------- */
const nodeId=(s,k)=>s.id+'-'+k;
const splitId=id=>{const i=id.lastIndexOf('-');return [id.slice(0,i),id.slice(i+1)]};
function curNode(){for(const s of SECS)for(const k of s.nodes)if(!fullDone(nodeId(s,k)))return nodeId(s,k);return null}
const OFF=[0,52,80,52,0,-52,-80,-52];
let openPop=null;
function renderPath(){
 const cur=curNode();let idx=0;openPop=null;
 $('path').innerHTML=SECS.map((s,si)=>{
  const prev=s.units.slice(0,4).flatMap(n=>UNITS[n-1].words.filter(k=>/^[a-z]/.test(W[k].p||'')&&W[k].p[1]!==':').slice(0,s.rev?1:4)).slice(0,4);
  const nodes=s.nodes.map(k=>{
   const id=nodeId(s,k),st=Math.min(ROUNDS,S.done[id]||0),fin=st>=ROUNDS,o=OFF[(idx++)%8],I=info(s,k);
   const stars=st?`<div class="stars">${[1,2,3].map(j=>`<svg style="color:${j<=st?'#ffc93c':'var(--line)'}"><use href="#i-star" fill="currentColor"/></svg>`).join('')}</div>`:'';
   return `<div class="node ${fin?'done':st?'part':''} ${id===cur?'cur':''}" style="transform:translateX(${o}px);--c:${s.c};--cd:${s.cd};--c2:${s.cd}">
    ${id===cur?plSvg(PLK[kindOf(k)],'plcur '+(o>0?'plL':'plR')):''}${id===cur?`<div class="bubble">${st?'LƯỢT '+(st+1)+'/'+ROUNDS:'BẮT ĐẦU!'}</div>`:''}
    <button class="nb" data-n="${id}" aria-label="${esc(s.title+': '+I.name)}"><svg><use href="#${fin?'n-done':I.icon}"/></svg>${st&&!fin?`<span class="rnd">${st}/${ROUNDS}</span>`:''}</button>
    <div class="lab">${esc(I.name)}</div>${stars}</div>`}).join('');
  const side=si%2?'left:2%':'right:2%';
  return `<section class="sec" id="learn-${s.id}">
   <div class="banner" style="background:${s.cd}"><span class="L">${esc(s.L)}</span><div><h2>${esc(s.title)}</h2><p>${esc(s.sub)}</p></div><div class="pv">${prev.map(k=>pic(k)).join('')}</div></div>
   <div class="nodes"><svg class="mascot-side mascot" viewBox="0 0 120 96" style="${side};top:${60+(si%3)*40}px" aria-hidden="true"><use href="#mascot-sym"/></svg>${nodes}</div></section>`}).join('');
}
const closePop=()=>{if(openPop){openPop.parentElement.classList.remove('open');openPop.remove();openPop=null}};
$('path').onclick=e=>{
 const m=e.target.closest('.mascot');if(m){m.classList.remove('hop');void m.offsetWidth;m.classList.add('hop');SFX.combo();return}
 const b=e.target.closest('.nb');if(!b)return;SFX.tap();
 const id=b.dataset.n,node=b.parentElement,same=openPop&&openPop.dataset.for===id;closePop();if(same)return;
 const [sid,k]=splitId(id);const s=SECS.find(x=>x.id===sid),I=info(s,k),n=S.done[id]||0;
 const p=document.createElement('div');p.className='pop';p.dataset.for=id;
 p.innerHTML=`${plSvg(PLK[kindOf(k)],'plpop')}<h4>${esc(I.name)}</h4><p>${esc(I.d)}</p><div class="rdots">${[1,2,3].map(j=>`<i class="${j<=n?'on':''}"></i>`).join('')}</div><p class="rnote">${n>=ROUNDS?'Đã xong 3 lượt. Ôn lại với câu hỏi mới nhé!':`Lượt ${n+1}/${ROUNDS}: mỗi lượt câu hỏi khác nhau.`}</p><button>${n>=ROUNDS?'ÔN LẠI +5 XP':(n?'HỌC LƯỢT '+(n+1):'BẮT ĐẦU')+' +10 XP'}</button>`;
 p.querySelector('button').onclick=ev=>{ev.stopPropagation();SFX.tap();closePop();startLesson(id)};
 node.appendChild(p);node.classList.add('open');openPop=p;
 const r=p.getBoundingClientRect(),over=r.right-(innerWidth-8),under=8-r.left;if(over>0)p.style.marginLeft=-over*2+'px';else if(under>0)p.style.marginLeft=under*2+'px';p.scrollIntoView({block:'nearest',behavior:'smooth'});
};
document.addEventListener('click',e=>{if(openPop&&!e.target.closest('.node'))closePop()});

/* ---------- word bank & patterns ---------- */
const spkI='<svg class="si" aria-hidden="true"><use href="#i-spk"/></svg>';
function renderWords(){
 $('words').innerHTML=UNITS.map(u=>`<h2 class="uh" id="words-u${u.n}"><i style="background:${u.c}"></i>Unit ${u.n} · ${esc(u.title)}</h2>
  <div class="grid">${u.words.map(k=>{const v=has(T(k),u.n);return `<${v?'button':'div'} class="wcard ${v?'':'mute'}" ${v?`data-say="${esc(T(k))}" data-u="${u.n}"`:''}>${v?spkI:''}${pic(k)}<b class="w">${esc(T(k))}</b><span>${esc(W[k].vi)}</span></${v?'button':'div'}>`}).join('')}</div>`).join('');
 $('pats').innerHTML=UNITS.map(u=>`<h2 class="uh" id="pats-u${u.n}"><i style="background:${u.c}"></i>Unit ${u.n} · ${esc(u.title)}</h2>${u.pats.map((p,pi)=>`<div class="pat" style="border-left:8px solid ${u.c}"><h3 class="w">${esc(p[0])}${p[1]&&p[1]!=='…'?`<br><span class="pa">– ${esc(p[1])}</span>`:''}</h3><div class="vi">${esc(p[2])}</div>
  <div class="ex">${u.sents.filter(s=>s.g===pi).map(s=>{const q=s.q&&has(s.q,u.n),a=has(s.en,u.n),v=q||a;return `<${v?'button':'div'} class="exi" ${v?`data-say="${esc(q?s.q:s.en)}" data-u="${u.n}"${q&&a?` data-then="${esc(s.en)}"`:''}`:''}>${picN(s.p)}<span class="w">${s.q?esc(s.q)+' – ':''}${esc(s.pre)}<u>${esc(s.b)}</u>${esc(s.post)}<small>${s.q?esc(s.qvi)+' – ':''}${esc(s.vi)}</small></span>${v?spkI:''}</${v?'button':'div'}>`}).join('')}</div></div>`).join('')}`).join('');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b&&!b.closest('#lesson')){SFX.tap();const th=b.dataset.then,u=b.dataset.u;say(b.dataset.say,false,null,th?()=>setTimeout(()=>say(th,false,null,null,u),250):null,u)}});
function renderWod(){const d=new Date(),l=ALL.filter(k=>W[k].p&&has(T(k),W[k].u));const k=l[(d.getFullYear()*372+d.getMonth()*31+d.getDate())*17%l.length];$('wod').innerHTML=`${pic(k)}<div><b class="w">${esc(T(k))}</b><span class="muted">${esc(W[k].vi)} · Unit ${W[k].u}</span></div>`;$('wod').dataset.say=T(k);$('wod').dataset.u=W[k].u}

/* ---------- question builders ---------- */
/* words that are too close in meaning never stand side by side as options */
const SYN=['big large huge','great fantastic amazing wonderful excellent fabulous lovely cool nice delicious exciting','awful terrible horrible disgusting','fine|OK|very well|well|good|really good','Goodbye!|Bye!|See you later!|Hi!|Hello!','flat apartment house villa','college university school campus','photo picture','desk table','boots shoes','start begin','fast quickly','slow slowly carefully','rucksack bag','trousers jeans','café|coffee shop','street square','Dad Daddy father','Mum mother','a lot of|How many?|How much?','wind weather','hotel hostel','trip tour cruise safari flight','jumper shirt','entry entrance','speak chat','work job','meal dinner lunch','post send','baby born','relax stay','find see','cooker cook','chemist’s medicine aspirin','railway station|station','grandad grandmother','taxi driver|bus driver|drive','famous popular','typical traditional'].map(l=>l.split(l.includes('|')?'|':' '));
const parts=v=>v.toLowerCase().replace(/[()]/g,',').split(/[,;]/).map(x=>x.trim()).filter((x,i,l)=>x&&(x!=='người'||l.length===1));
const near=(a,b)=>{const x=W[a],y=W[b];if(norm(x.t)===norm(y.t)||(x.p&&x.p===y.p))return true;if(SYN.some(l=>l.includes(x.t)&&l.includes(y.t)))return true;const P=parts(x.vi),R=parts(y.vi);return P.some(p=>R.some(r=>p===r||(!/^(\d|của )/.test(p)&&!r.startsWith('của ')&&(` ${p} `.includes(` ${r} `)||` ${r} `.includes(` ${p} `)))))};
const cls=k=>{const p=W[k].p||'';return p[0]==='#'?1:p.startsWith('c:')?2:p.startsWith('o:')?3:p.startsWith('flag-')?4:/[.!?]$/.test(T(k))?5:0};
/* first words of the same sort (countries with countries, numbers with numbers) */
function distract(k,pool,n=3){const own=UNITS[W[k].u-1].words,c=cls(k),same=l=>l.filter(x=>cls(x)===c);const out=[];for(const src of [same(pool),same(own),pool,own,ALL])for(const x of shuf(src)){if(out.length>=n)return out;if(x!==k&&!near(x,k)&&!out.some(o=>near(o,x)))out.push(x)}return out}
const O4=(k,pool)=>shuf([k,...distract(k,pool)]);
const V=k=>has(T(k),W[k].u),VS=s=>has(s.en,s.u);
const wordsIn=t=>t.split(/\s+/).filter(x=>/[a-z0-9]/i.test(x)).map(x=>x.replace(/^[“(]|[.,?!”)]+$/g,''));
const Q={
 intro:k=>({t:'intro',k}),
 listenPic:(k,pool)=>V(k)?{t:'listenPic',k,o:O4(k,pool)}:Q.wordPic(k,pool),
 listenWord:(k,pool)=>V(k)?{t:'listenWord',k,o:O4(k,pool)}:Q.viWord(k,pool),
 viWord:(k,pool)=>({t:'viWord',k,o:O4(k,pool)}),
 wordPic:(k,pool)=>({t:'wordPic',k,o:O4(k,pool)}),
 match:ks=>{const out=[];for(const k of shuf(ks))if(out.length<4&&!out.some(o=>near(o,k)))out.push(k);return {t:'match',ks:out}},
 missing:(k,pool)=>{const w=plain(T(k));if(letters(w).length<3)return Q.viWord(k,pool);const idx=pick([...w].map((c,i)=>/[a-z]/i.test(c)?i:-1).filter(i=>i>=0));const ch=w[idx].toLowerCase();return {t:'missing',k,idx,o:shuf([ch,...shuf('abcdefghiklmnoprstuwy'.split('').filter(x=>x!==ch)).slice(0,3)])}},
 spell:(k,pool)=>{const tg=plain(T(k)),n=letters(tg).length,ws=wordsIn(T(k));if(n<3)return Q.viWord(k,pool);if(n>12)return ws.length>2?{t:'sBuild',s:{en:T(k),vi:W[k].vi,p:W[k].p,u:W[k].u},words:ws,tiles:shuf([...ws,pick(['the','at','you','is'].filter(x=>!ws.includes(x)))])}:Q.type(k);const Ls=letters(tg);const ex=shuf('abdegimnoprstu'.split('').filter(x=>!Ls.includes(x))).slice(0,n<=5?2:n<=10?1:0);return {t:'spell',k,tg,tiles:shuf([...Ls,...ex])}},
 type:k=>({t:'type',k}),
 sFill:s=>({t:'sFill',s,o:shuf([s.b,...s.alts])}),
 sListen:(s,all)=>VS(s)?{t:'sListen',s,o:shuf([s.en,...shuf(uniq(all.filter(x=>x.u===s.u&&norm(x.en)!==norm(s.en)).map(x=>x.en))).slice(0,2)])}:Q.sFill(s),
 sBuild:s=>{const words=wordsIn(s.en);if(words.length<3||words.length>9)return Q.sFill(s);const ex=pick(['the','a','is','are','do','in','on','at','you','my'].filter(x=>!words.map(w=>w.toLowerCase()).includes(x)));return {t:'sBuild',s,words,tiles:shuf([...words,ex])}},
 sType:s=>({t:'sType',s}),
 qa:s=>({t:'qa',s,o:shuf([s.en,...s.d])}),
 sayW:k=>({t:'sayit',text:T(k),vi:W[k].vi,p:W[k].p,kind:'word',uu:W[k].u}),
 sayS:s=>({t:'sayit',text:s.en,vi:s.vi,p:s.p,kind:'sent',uu:s.u}),
 sayA:s=>({t:'sayit',text:s.en,vi:s.vi,p:s.p,ask:s.q,askvi:s.qvi,kind:'ans',uu:s.u}),
};
/* a source that runs through the whole list before it repeats */
const deal=arr=>{let a=[];return ()=>{if(!a.length)a=shuf(arr);return a.pop()}};
function buildLesson(id){
 const r=(S.done[id]||0)%ROUNDS,[sid,key]=splitId(id),k=kindOf(key),no=numOf(key),s=SECS.find(x=>x.id===sid),one=UNITS[s.units[0]-1],us=s.units.map(n=>UNITS[n-1]);
 const sentsAll=us.flatMap(u=>u.sents);let pool=us.flatMap(u=>u.words),q=[];
 const half=!s.rev&&k==='sent',cut=half?Math.ceil(one.pats.length/2):0,sents=half?sentsAll.filter(x=>no===1?x.g<cut:x.g>=cut):sentsAll,qas=sents.filter(x=>x.q);
 if(one.span[key]&&!s.rev)pool=one.span[key];
 const wd=s.rev?(()=>{const d=us.map(u=>deal(u.words));const o=deal(d.map((_,i)=>i));return ()=>d[o()]()})():deal(pool);
 const sd=s.rev?(()=>{const d=us.map(u=>deal(u.sents));const o=deal(d.map((_,i)=>i));return ()=>d[o()]()})():deal(sents),qd=deal(qas);
 const D=(fn,n)=>Array.from({length:n},()=>fn(wd(),pool)),G=(fn,n)=>Array.from({length:n},()=>fn(sd(),sentsAll)),A=n=>qas.length?Array.from({length:n},()=>Q.qa(qd())):G(Q.sFill,n);
 const vfirst=(arr,n,t)=>{const v=shuf(arr.filter(t)),o=shuf(arr.filter(x=>!t(x)));return [...v,...o].slice(0,n)};
 if(k==='speak'){
  if(r===0)return shuf([...vfirst(pool,9,V).map(Q.sayW),...vfirst(sents,3,VS).map(Q.sayS)]);
  if(r===1)return shuf([...vfirst(sents,8,VS).map(Q.sayS),...vfirst(pool,3,V).map(Q.sayW)]);
  return shuf([...vfirst(qas,6,x=>has(x.q,x.u)).map(Q.sayA),...vfirst(sents,3,VS).map(Q.sayS),...vfirst(pool,3,V).map(Q.sayW)])}
 if(k==='learn'){const g=one.groups[no-1],n=g.length;pool=g;const gd=deal(g),X=(fn,m)=>Array.from({length:m},()=>fn(gd(),g));
  if(r===0){shuf(g).forEach(w=>q.push(Q.intro(w),Q.listenPic(w,g)));q.push(...shuf([...X(Q.viWord,n),...X(Q.wordPic,2)]),Q.match(g))}
  else if(r===1){q=shuf([...X(Q.listenWord,n),...X(Q.missing,Math.ceil(n/2)),...X(Q.wordPic,Math.floor(n/2))]);q.splice(q.length>>1,0,Q.match(g));q.push(Q.match(g))}
  else{q=shuf([...X(Q.spell,n),...X(Q.listenPic,3),...X(Q.viWord,3)]);q.splice(q.length>>1,0,Q.match(g))}
  return q}
 if(k==='listen'||k==='rwords')q=r===0?[...D(Q.listenPic,5),...D(Q.viWord,4),...D(Q.wordPic,3)]:r===1?[...D(Q.listenWord,5),...D(Q.wordPic,4),...D(Q.missing,2)]:[...D(Q.listenWord,4),...D(Q.spell,3),...D(Q.viWord,4)];
 else if(k==='write'||k==='rwrite')q=r===0?[...D(Q.missing,4),...D(Q.spell,5),...D(Q.type,2)]:r===1?[...D(Q.missing,3),...D(Q.spell,4),...D(Q.type,4)]:[...D(Q.type,5),...D(Q.spell,4),...D(Q.listenWord,2)];
 else if(k==='sent'||k==='rsent')q=r===0?[...G(Q.sFill,5),...A(3),...G(Q.sListen,2),...G(Q.sBuild,2)]:r===1?[...G(Q.sBuild,4),...A(3),...G(Q.sListen,3),...G(Q.sFill,2)]:[...G(Q.sType,4),...G(Q.sBuild,4),...A(3),...G(Q.sFill,1)];
 else if(k==='rmix'){const sets=[[()=>D(Q.viWord,1),()=>D(Q.spell,1),()=>G(Q.sFill,1)],[()=>D(Q.listenWord,1),()=>G(Q.sBuild,1),()=>D(Q.missing,1)],[()=>D(Q.wordPic,1),()=>A(1),()=>D(Q.type,1),()=>G(Q.sType,1)]][(r+no-1)%3];
  for(let i=0;i<15;i++)q.push(...sets[i%sets.length]());q.splice(7,0,Q.match(Array.from({length:12},wd)));return q}
 else q=[...D(Q.listenWord,2),...D(Q.viWord,2),...D(Q.spell,2),...D(Q.type,2),...G(Q.sFill,2),...G(Q.sBuild,2),...G(Q.sListen,1),...G(Q.sType,1),...A(2)];
 q=shuf(q);if(k!=='sent'&&k!=='rsent')q.push(Q.match(pool));
 return q;
}

/* ---------- speaking (Luyện nói) ---------- */
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;let srBroken=false;
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const numW=n=>n<20?ONES[n]:n<100?TENS[Math.floor(n/10)]+(n%10?' '+ONES[n%10]:''):n===100?'one hundred':n>=1900&&n<2000&&n%100>9?'nineteen '+numW(n%100):String(n);
const spNorm=t=>plain(t).toLowerCase().replace(/[’‘`]/g,"'").replace(/\b(\d{1,2}):00\b/g,(m,h)=>numW(+h)+' oclock').replace(/\b\d+\b/g,n=>numW(+n)).replace(/'/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 9;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
function spSeq(target,alt){const tw=spNorm(target).split(' ').filter(Boolean),toks=spNorm(alt).split(' ').filter(Boolean);let j=0;const hit=tw.map(()=>false);let last=-1;
 for(let i=0;i<tw.length;i++){const w=tw[i];for(let k=j;k<Math.min(toks.length,j+4);k++){const t=toks[k];if(t===w||(w.length>=4&&lev(t,w)<=1)||(w.length>=3&&t.length>w.length&&t.startsWith(w))){hit[i]=true;j=k+1;last=i;break}}}
 return {hit,last}}
function spMatch(target,alts){const tw=spNorm(target).split(' ').filter(Boolean);let best=null;
 for(const al of alts){const toks=spNorm(al).split(' ').filter(Boolean),joined=toks.join('');
  const hit=tw.map(w=>toks.some(t=>t===w||(w.length>=4&&lev(t,w)<=1))||(w.length>=3&&joined.includes(w)));
  const sc=hit.filter(Boolean).length/Math.max(1,tw.length);if(!best||sc>best.sc)best={sc,hit,heard:al}}
 return best||{sc:0,hit:tw.map(()=>false),heard:''}}
const MICS='<svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true"><rect x="8.5" y="2" width="7" height="12" rx="3.5"/><path d="M5 11a7 7 0 0 0 14 0" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M12 18v3.5M8.5 21.5h7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
function speakHTML(q){
 const v=has(q.text,q.uu),va=q.ask&&has(q.ask,q.uu);
 const words=q.text.split(' ').map(w=>`<span class="sw">${esc(w)}</span>`).join(' ');
 const bub=q.ask?`<div class="sbub">${va?smallSpk(q.ask):''}<div><b class="w">${esc(q.ask)}</b><small>${esc(q.askvi)}</small></div></div>`:'';
 return head(q.ask?'Answer the question.':v?'Repeat after me.':'Read aloud.',q.ask?'Đọc to câu trả lời.':v?'Nghe mẫu rồi bấm mic, đọc to theo.':'Bấm mic rồi đọc to.','NÓI')+
 `<div class="spkwrap">${bub}<div class="sline2 ${q.kind==='word'?'wbig':''}">${q.p?`<span class="spic">${picN(q.p)}</span>`:''}<div class="stx">${v?`<div class="say" style="margin:0 0 6px;justify-content:flex-start">${spkIn(q.text)}</div>`:''}<div class="sws w"${q.kind==='word'?` style="font-size:min(34px,calc((100vw - 175px)/${(.58*Math.max(...q.text.split(' ').map(w=>w.length))).toFixed(2)}))"`:''}>${words}</div><div class="qvi" style="margin:4px 0 0">${esc(q.vi)}</div></div></div></div>
 <div class="micbox"><div class="live" id="live" hidden><span class="eq"><i></i><i></i><i></i><i></i><i></i></span><span id="liveT">Đang nghe bạn nói...</span></div><button class="micb" id="micb" aria-label="Bấm để nói">${MICS}<span id="micT">BẤM ĐỂ NÓI</span></button><div class="sres" id="sres"></div>
 <div id="recbox" hidden></div><button class="link cant" id="cantb">Không nói được lúc này</button></div>`}
let REC=null;
const stopAudioAll=hush;
function stopRec(){if(REC){try{REC.abort?REC.abort():REC.stop()}catch(e){}REC=null}}
function speakInit(q){
 L.tries=0;setBtn('KIỂM TRA',true);$('lfoot').style.display='none';
 $('micb').onclick=()=>{if(L.answered)return;if(REC){REC.stop();return}SFX.tap();stopAudioAll();(SRC&&!srBroken)?listenSR(q):recordFallback(q)};
 $('cantb').onclick=()=>{if(L.answered)return;SFX.tap();stopRec();L.skipped++;spkDone(q,false,true)};
}
function micState(on,txt){const b=$('micb');if(!b)return;b.classList.toggle('rec',on);const lv=$('live');if(lv){lv.hidden=!on;if(on)$('liveT').textContent=txt&&/GHI/.test(txt)?'Đang ghi âm...':'Đang nghe bạn nói...'}$('micT').textContent=txt||(on?'ĐANG NGHE... (bấm để dừng)':'BẤM ĐỂ NÓI')}
function listenSR(q,auto){
 let rec;try{rec=new SRC()}catch(e){srBroken=true;return auto?null:recordFallback(q)}
 rec.lang='en-US';rec.interimResults=true;rec.maxAlternatives=5;rec.continuous=false;
 let alts=[],got=false,errd=false;REC=rec;micState(true);
 const tm=setTimeout(()=>{try{rec.stop()}catch(e){}},q.kind==='word'?5000:9000);
 rec.onresult=e=>{alts=[];for(let i=0;i<e.results.length;i++){const r=e.results[i];for(let j=0;j<r.length;j++){alts.push(r[j].transcript)}}
  const all=[];const n=e.results.length;const comb=[];for(let j=0;j<5;j++){let s='';for(let i=0;i<n;i++){const r=e.results[i];s+=' '+(r[j]||r[0]).transcript}comb.push(s)}alts=uniq([...comb,...alts]);got=true;
  const live=(comb[0]||'').trim();$('liveT').textContent=live||'Đang nghe bạn nói...';
  if(q.kind!=='free'){let bs=null;for(const a of alts){const r=spSeq(q.text,a);if(!bs||r.hit.filter(Boolean).length>bs.hit.filter(Boolean).length)bs=r}karaoke(bs.hit)}};
 rec.onerror=e=>{errd=true;clearTimeout(tm);REC=null;micState(false);
  if(auto&&e.error==='not-allowed'){$('sres').textContent='Bấm mic rồi đọc to nhé!';return}
  if(['service-not-allowed','language-not-supported','network'].includes(e.error)||(e.error==='not-allowed'&&!auto)){srBroken=true;$('sres').innerHTML='Máy này chưa cho nhận giọng nói tự động. Bạn bấm mic để <b>ghi âm</b> rồi tự nghe lại nhé.';return}
  if(e.error==='audio-capture'){$('sres').textContent='Không mở được micro. Bạn kiểm tra quyền micro nhé!';return}
  if(e.error==='no-speech'){$('sres').textContent='Chưa nghe thấy gì. Bấm mic và nói to hơn nhé!';return}
  $('sres').textContent='Chưa nghe rõ, bạn thử lại nhé!'};
 rec.onend=()=>{clearTimeout(tm);REC=null;micState(false);if(errd||L.answered)return;if(!got){$('sres').textContent='Chưa nghe thấy gì. Bấm mic và nói to hơn nhé!';return}judge(q,alts)};
 try{rec.start()}catch(e){REC=null;micState(false);if(auto){$('sres').textContent='Bấm mic rồi đọc to nhé!';return}srBroken=true;recordFallback(q)}
}
function karaoke(hit){const ws=[...document.querySelectorAll('#q .sw')];let nx=hit.findIndex(h=>!h);ws.forEach((s,i)=>{if(hit[i]&&!s.classList.contains('ok')){s.classList.add('ok','popw')}s.classList.toggle('nx',i===nx)})}
function paintWords(hit,final){document.querySelectorAll('#q .sw.nx').forEach(x=>x.classList.remove('nx'));document.querySelectorAll('#q .sw').forEach((s,i)=>{const h=hit[i];s.classList.toggle('ok',!!h);s.classList.toggle('miss',final&&!h)})}
function judge(q,alts){
 L.tries++;
 if(q.kind==='free'){const heard=alts[0]||'';const nh=spNorm(alts.join(' '));const ok=heard.trim().split(/\s+/).length>=2&&q.keys.some(k=>nh.includes(k));
  $('sres').textContent='Bạn nói: “'+heard.trim()+'”';if(ok)return spkDone(q,true);
  if(L.tries>=3)return spkDone(q,true,false,true);$('sres').textContent+=' · Trả lời thành câu đầy đủ nhé (ví dụ câu mẫu)!';return}
 const m=spMatch(q.text,alts);paintWords(m.hit,true);const n=m.hit.length,got=m.hit.filter(Boolean).length;const need=q.kind==='word'||n<=2?n:n<=5?n-1:Math.ceil(n*0.75);
 if(got>=need)return spkDone(q,true);
 if(L.tries>=3){return spkDone(q,true,false,true)}
 SFX.bad();$('sres').innerHTML=`Bạn nói: “${esc(m.heard.trim())}”<br><b>${m.sc>=.4?'Gần đúng rồi!':'Chưa đúng rồi!'}</b> Nghe mẫu và đọc lại các từ màu đỏ nhé (lần ${L.tries}/3).`;
}
async function recordFallback(q){
 const box=$('recbox');
 if(!navigator.mediaDevices||!window.MediaRecorder){$('sres').innerHTML='Máy này không ghi âm được. Bạn đọc to theo mẫu rồi bấm <b>Không nói được lúc này</b> để qua câu.';return}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){$('sres').innerHTML='Bạn cần cho phép dùng micro (bấm "Cho phép"). Nếu đã từ chối, vào Cài đặt > Safari > Micro.';return}
 const type=['audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
 const mr=new MediaRecorder(st,type?{mimeType:type}:{});const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);
 const tm=setTimeout(()=>{if(mr.state==='recording')mr.stop()},q.kind==='word'?4000:8000);
 REC={stop:()=>{if(mr.state==='recording')mr.stop()}};micState(true,'ĐANG GHI ÂM... (bấm để dừng)');
 mr.onstop=()=>{clearTimeout(tm);st.getTracks().forEach(t=>t.stop());REC=null;micState(false,'GHI LẠI');
  const url=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType||type||'audio/mp4'}));
  box.hidden=false;box.innerHTML=`<div class="recrow"><button class="ghost" id="myv">▶ Nghe giọng bạn</button>${has(q.text,q.uu)?`<button class="ghost" data-spk="${esc(q.text)}">▶ Nghe mẫu</button>`:''}</div><p class="muted" style="margin:6px 0">Nghe lại giọng của bạn. Đọc đúng rồi thì bấm nút xanh.</p><button class="big green" id="okme">MÌNH ĐỌC ĐÚNG RỒI</button>`;
  $('myv').onclick=()=>{stopAudioAll();const a=PLAYER;a.onended=null;a.src=url;a.playbackRate=1;a.play().catch(()=>{})};
  $('okme').onclick=()=>{SFX.tap();spkDone(q,true)};
  $('myv').click()};
 mr.start();
}
function spkDone(q,ok,skipped,weak){
 if(L.answered)return;L.answered=true;$('lfoot').style.display='';
 L.done++;
 if(skipped){foot('',`<div><h3>Để lần sau nhé!</h3><p class="w">${esc(q.text)}</p></div>`);setBtn('TIẾP TỤC',false,'blue');upd();return}
 L.spoke++;
 if(weak){foot('bad',`<div class="ic"><svg><use href="#i-wrong"/></svg></div><div><h3>Mình luyện thêm sau nhé!</h3><p>Câu mẫu: <b class="w">${esc(q.text)}</b></p></div>`);setBtn('TIẾP TỤC',false,'red');setTimeout(()=>say(q.text),300);upd();return}
 L.combo++;L.best=Math.max(L.best,L.combo);SFX.ok();paintWords(q.text.split(' ').map(()=>true),true);
 foot('ok',`<div class="ic"><svg><use href="#i-check"/></svg></div><div><h3>${pick(['Phát âm hay lắm!','Great speaking!','Đọc chuẩn quá!','Excellent!','Giỏi lắm!'])}</h3><p class="w">${esc(q.kind==='free'?'Mẫu: '+q.text:q.text)}</p></div>`);
 setBtn('TIẾP TỤC',false);upd();
}


/* ---------- drag & drop for word-order tiles (press, hold and drag) ---------- */
const DRAG={};let DG=null,dragEat=false;
document.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-drag]');if(!t||t.disabled||t.classList.contains('used')||(e.pointerType==='mouse'&&e.button!==0))return;
 DG={t,g:t.dataset.drag,x0:e.clientX,y0:e.clientY,on:false,id:e.pointerId,timer:setTimeout(()=>{if(DG&&!DG.on)dgStart(e.clientX,e.clientY)},260)}});
function dgZone(g){return document.querySelector(`[data-dz="${CSS.escape(g)}"]`)}
function dgStart(x,y){const t=DG.t;const r=t.getBoundingClientRect();const c=t.cloneNode(true);c.removeAttribute('data-drag');c.classList.add('dgfly');c.style.width=r.width+'px';c.style.height=r.height+'px';
 DG.dx=x-r.left;DG.dy=y-r.top;c.style.left=(x-DG.dx)+'px';c.style.top=(y-DG.dy)+'px';document.body.appendChild(c);DG.fly=c;DG.on=true;t.classList.add('dgsrc');
 const z=dgZone(DG.g);if(z)z.classList.add('dgzone');try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}try{SFX.tap()}catch(e){}}
function dgIndex(z,x,y){const kids=[...z.querySelectorAll('[data-drag]')].filter(k=>k!==DG.t);let i=0;for(const k of kids){const r=k.getBoundingClientRect();if(y<r.top||(y<=r.bottom&&x<r.left+r.width/2))return i;i++}return kids.length}
function dgPh(z,idx){let ph=z.querySelector('.dph');if(!ph){ph=document.createElement('span');ph.className='dph'}const kids=[...z.querySelectorAll('[data-drag]')].filter(k=>k!==DG.t);const ref=kids[idx];if(ref)z.insertBefore(ph,ref);else z.appendChild(ph)}
function dgOver(z,x,y){if(!z)return false;const r=z.getBoundingClientRect();return x>=r.left-10&&x<=r.right+10&&y>=r.top-28&&y<=r.bottom+28}
document.addEventListener('pointermove',e=>{if(!DG||e.pointerId!==DG.id)return;const x=e.clientX,y=e.clientY;
 if(!DG.on){if(Math.hypot(x-DG.x0,y-DG.y0)>7){clearTimeout(DG.timer);dgStart(x,y)}else return}
 e.preventDefault();DG.fly.style.left=(x-DG.dx)+'px';DG.fly.style.top=(y-DG.dy)+'px';
 const z=dgZone(DG.g);if(dgOver(z,x,y)){dgPh(z,dgIndex(z,x,y));z.classList.add('dghot')}else if(z){const ph=z.querySelector('.dph');ph&&ph.remove();z.classList.remove('dghot')}},{passive:false});
function dgEnd(e,cancel){if(!DG)return;clearTimeout(DG.timer);const d=DG;DG=null;if(!d.on)return;
 dragEat=true;setTimeout(()=>dragEat=false,80);d.fly.remove();d.t.classList.remove('dgsrc');const z=dgZone(d.g);
 let idx=null;if(z){const ph=z.querySelector('.dph');ph&&ph.remove();z.classList.remove('dgzone','dghot');if(!cancel&&dgOver(z,e.clientX,e.clientY)){DG={t:d.t};idx=dgIndex(z,e.clientX,e.clientY);DG=null}}
 if(cancel)return;const fromBuilt=!!(z&&z.contains(d.t));
 if(idx===null&&!fromBuilt)return;const k=d.g.split(':')[0];DRAG[k]&&DRAG[k](d.t,idx===null?-1:idx,d.g)}
document.addEventListener('pointerup',e=>dgEnd(e,false));document.addEventListener('pointercancel',e=>dgEnd(e,true));
document.addEventListener('click',e=>{if(dragEat){e.stopPropagation();e.preventDefault();dragEat=false}},true);
const moveIn=(arr,from,to,val)=>{const a=arr.slice();if(from!=null&&from>=0){a.splice(from,1)}if(to<0)return a;a.splice(Math.min(to,a.length),0,val);return a};
DRAG.L=(t,idx)=>{if(!L||L.answered)return;const fb=t.dataset.b!=null?+t.dataset.b:null;const val=fb!=null?L.built[fb]:+t.dataset.i;
 if(fb==null&&L.built.includes(val))return;L.built=moveIn(L.built,fb,idx,val);SFX.place();drawSlots()};


/* ---------- lesson engine ---------- */
let L=null;
const PRAISE=['Tuyệt vời!','Đúng rồi!','Giỏi lắm!','Great job!','Excellent!','Siêu quá!','Well done!'];
const TRY=['Chưa đúng rồi!','Gần đúng rồi!','Cố lên nào!'];
function startLesson(id){
 ac();const q=buildLesson(id),s=SECS.find(x=>x.id===splitId(id)[0]);
 if(s.units.length===1)Vault.pack(s.units[0]).catch(()=>{});
 S.lastNode=id;save();L={id,queue:q,total:q.filter(x=>x.t!=='intro').length,done:0,hearts:5,mistakes:0,combo:0,best:0,cur:null,answered:false,t0:Date.now(),spoke:0,skipped:0,sayN:q.filter(x=>x.t==='sayit').length};
 $('lesson').classList.add('on');document.body.style.overflow='hidden';next();
}
function setBtn(txt,dis,cls=''){const b=$('lbtn');b.textContent=txt;b.disabled=!!dis;b.className='big '+cls}
function foot(kind,html){$('lfoot').className='lfoot '+(kind||'');$('fb').innerHTML=html||''}
function upd(){$('lprog').style.width=(L.done/L.total*100)+'%';$('lhearts').textContent=L.hearts;$('lcombo').textContent=L.combo>=3?L.combo+' câu liên tiếp!':''}
function next(){
 if(L&&L.finished){closeLesson();return}
 stopRec();hush();$('lfoot').style.display='';upd();
 if(L.hearts<=0)return outOfHearts();
 if(!L.queue.length)return finish();
 L.cur=L.queue.shift();L.cur.u=L.cur.uu||(L.cur.s?L.cur.s.u:L.cur.k?W[L.cur.k].u:0);L.answered=false;L.sel=null;L.check=null;L.onSel=null;L.right=null;foot('','');setBtn('KIỂM TRA',true);
 render(L.cur);document.querySelector('.lbody').scrollTop=0;
}
const spkIn=t=>`<button class="spk" data-spk="${esc(t)}" aria-label="Nghe"><svg><use href="#i-spk"/></svg></button><button class="spk sm" data-slow="${esc(t)}" aria-label="Nghe chậm"><svg><use href="#i-snail"/></svg></button>`;
const spkBtns=(t,st='')=>has(t,L.cur.u)?`<div class="say" style="${st}">${spkIn(t)}</div>`:'';
const head=(en,vi,tag)=>`${tag?`<span class="tag">${esc(tag)}</span>`:''}<h2 class="qt">${esc(en)}</h2><p class="qvi">${esc(vi)}</p>`;
const optPics=o=>`<div class="opts">${o.map((k,i)=>`<button class="opt" data-v="${esc(k)}"><span class="k">${i+1}</span>${tileK(k)}</button>`).join('')}</div>`;
const optText=(o,cls,sayIt)=>`<div class="opts ${cls}">${o.map(([v,t],i)=>`<button class="opt ${cls==='one'?'sento':'wordo'} w" data-v="${esc(v)}" ${sayIt?`data-sayo="${esc(t)}"`:''}><span class="k">${i+1}</span>${esc(t)}</button>`).join('')}</div>`;
const smallSpk=t=>`<button class="spk sm tiny" data-spk="${esc(t)}" aria-label="Nghe"><svg><use href="#i-spk"/></svg></button>`;
function slotsSpell(q){const n=letters(q.tg).length;let li=0;const tl=(t,j)=>`<button class="tile in w" data-b="${j}">${esc(q.tiles[t])}</button>`;return [...q.tg].map(c=>{if(!/[a-z]/i.test(c))return `<span class="slot fix w">${c===' '?'&nbsp;':esc(c)}</span>`;const t=L.built[li++];return t!=null?tl(t,li-1):'<span class="slot"></span>'}).join('')+L.built.slice(n).map((t,j)=>tl(t,n+j)).join('')}
const blankS=s=>`<div class="sline w">${esc(s.pre)}<span class="blank" id="mblank">&nbsp;</span>${esc(s.post)}</div><p class="qvi ctr">${esc(s.vi)}</p>`;
const meaning=k=>`<div class="muted ctr big1">${esc(W[k].vi)}</div>`;
function render(q){
 let h='',auto=null;const tk=q.k&&T(q.k),v=q.k&&V(q.k);
 switch(q.t){
 case 'intro':
  h=`<div class="card intro"><span class="newb">TỪ MỚI · NEW WORD</span>${W[q.k].p?`<div style="margin-top:10px">${pic(q.k)}</div>`:'<div style="height:24px"></div>'}<div class="bigw w">${esc(tk)}</div><div class="vn">${esc(W[q.k].vi)}</div><div style="height:12px"></div>${spkBtns(tk)}</div>`;
  auto=tk;setBtn('TIẾP TỤC',false,'blue');L.check=()=>({ok:true,silent:true});break;
 case 'sayit':h=speakHTML(q);if(!q.ask)auto=q.text;else auto=q.ask;break;
 case 'listenPic':
  h=head('Listen and choose.','Nghe rồi chọn nghĩa đúng.','NGHE')+spkBtns(tk)+optPics(q.o);auto=tk;L.right=q.k;L.check=()=>({ok:L.sel===q.k,ans:tk});break;
 case 'listenWord':
  h=head('Listen and choose the word.','Nghe rồi chọn từ bạn nghe được.','NGHE')+spkBtns(tk)+optText(q.o.map(k=>[k,T(k)]),'');auto=tk;L.right=q.k;L.check=()=>({ok:L.sel===q.k,ans:tk});break;
 case 'viWord':
  h=head('Choose the English word.','Chọn từ tiếng Anh có nghĩa là:','ĐỌC')+`<div class="hero">${pic(q.k)}<div class="vibig">${esc(W[q.k].vi)}</div></div>`+optText(q.o.map(k=>[k,T(k)]),'',true);L.right=q.k;L.check=()=>({ok:L.sel===q.k,ans:tk});break;
 case 'wordPic':
  h=head('Read and choose.','Đọc từ rồi chọn nghĩa đúng.','ĐỌC')+`<div class="hero"><span class="bigw w">${esc(tk)}</span>${v?smallSpk(tk):''}</div>`+optPics(q.o);L.right=q.k;L.check=()=>({ok:L.sel===q.k,ans:`${tk} = ${W[q.k].vi}`,sayAns:tk});break;
 case 'missing':{
  const w=plain(tk),shown=[...w].map((c,i)=>i===q.idx?'<span class="blank" id="mblank" style="min-width:44px">?</span>':(c===' '?' ':esc(c))).join('');
  h=head('Find the missing letter.','Tìm chữ cái còn thiếu.','VIẾT')+`<div class="hero">${pic(q.k)}<span class="bigw w">${shown}</span></div>${meaning(q.k)}${spkBtns(tk)}${optText(q.o.map(c=>[c,c]),'')}`;
  auto=tk;L.right=w[q.idx].toLowerCase();L.onSel=x=>{$('mblank').textContent=x};L.check=()=>({ok:L.sel===L.right,ans:tk});break;}
 case 'spell':
  h=head('Spell the word.',v?'Nghe rồi xếp các chữ cái thành từ.':'Xếp các chữ cái thành từ có nghĩa là:','VIẾT')+`<div class="hero">${pic(q.k)}${spkBtns(tk,'margin:0')}</div>${meaning(q.k)}<div class="slots" id="slots"></div><div class="tiles">${q.tiles.map((c,i)=>`<button class="tile w" data-i="${i}">${esc(c)}</button>`).join('')}</div>`;
  auto=tk;L.built=[];L.check=()=>({ok:L.built.map(i=>q.tiles[i]).join('')===letters(q.tg),ans:tk});break;
 case 'type':
  h=head(v?'Listen and write.':'Write the word.',v?'Nghe rồi viết từ.':'Viết từ tiếng Anh có nghĩa là:','VIẾT')+`<div class="hero">${pic(q.k)}${spkBtns(tk,'margin:0')}</div>${meaning(q.k)}<div class="hint">${[...plain(tk)].map((c,i)=>/[a-z]/i.test(c)?`<span class="${!v&&i===0?'l1 w':''}">${!v&&i===0?esc(c):''}</span>`:'<span class="sp"></span>').join('')}</div><input class="typein" id="typein" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Viết từ" placeholder="Viết ở đây"><button class="link" id="hintb">Gợi ý chữ đầu</button>`;
  auto=tk;L.typeAns=tk;L.check=()=>({ok:typeOk($('typein').value,tk),ans:tk});break;
 case 'sFill':
  h=head('Complete the sentence.','Chọn từ đúng để điền vào câu.','MẪU CÂU')+`<div class="hero">${picN(q.s.p)}</div>`+(q.s.q?`<div class="qline w">${has(q.s.q,q.s.u)?smallSpk(q.s.q):""}<span>${esc(q.s.q)}</span></div>`:'')+blankS(q.s)+optText(q.o.map(t=>[t,t]),'one');
  L.right=q.s.b;L.onSel=x=>{$('mblank').textContent=x};L.check=()=>({ok:L.sel===q.s.b,ans:q.s.en,sayAns:q.s.en});break;
 case 'sListen':
  h=head('Listen and choose.','Nghe rồi chọn câu bạn nghe được.','NGHE CÂU')+spkBtns(q.s.en)+optText(q.o.map(t=>[t,t]),'one');
  auto=q.s.en;L.right=q.s.en;L.check=()=>({ok:L.sel===q.s.en,ans:q.s.en});break;
 case 'qa':{const qv=has(q.s.q,q.s.u);
  h=head('Choose the answer.',qv?'Nghe câu hỏi và chọn câu trả lời đúng.':'Đọc câu hỏi và chọn câu trả lời đúng.','HỎI – ĐÁP')+`<div class="qline w">${qv?smallSpk(q.s.q):''}<span>${esc(q.s.q)}<small>${esc(q.s.qvi)}</small></span></div><div class="hero">${picN(q.s.p)}</div>`+optText(q.o.map(t=>[t,t]),'one');
  auto=q.s.q;L.right=q.s.en;L.check=()=>({ok:L.sel===q.s.en,ans:q.s.en,sayAns:q.s.en});break;}
 case 'sBuild':{const sv=has(q.s.en,q.s.u);
  h=head('Make the sentence.',sv?'Nghe và xếp các từ theo đúng thứ tự.':'Xếp các từ thành câu có nghĩa là:','XẾP CÂU')+`<div class="lmas"><svg viewBox="0 0 120 96" aria-hidden="true"><use href="#mascot-sym"/></svg><div class="say-b">${esc(q.s.vi)}</div>${sv?smallSpk(q.s.en):''}</div><div class="slots" id="slots" data-dz="L" style="gap:8px"></div><div class="tiles">${q.tiles.map((c,i)=>`<button class="tile wtile w" data-drag="L" data-i="${i}">${esc(c)}</button>`).join('')}</div><p class="dghint">Bấm để chọn, hoặc giữ rồi kéo để đổi chỗ. Có một từ thừa.</p>`;
  L.built=[];auto=q.s.en;L.check=()=>({ok:norm(L.built.map(i=>q.tiles[i]).join(' '))===norm(q.words.join(' ')),ans:q.s.en});break;}
 case 'sType':{const sv=VS(q.s);
  h=head('Write the missing word.',sv?'Nghe câu rồi viết phần còn thiếu.':'Viết phần còn thiếu của câu.','VIẾT CÂU')+spkBtns(q.s.en)+`<div class="hero">${picN(q.s.p)}</div><div class="sline w">${esc(q.s.pre)}<input class="typein inl" id="typein" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Phần còn thiếu" size="${Math.max(6,q.s.b.length)}">${esc(q.s.post)}</div><p class="qvi ctr">${esc(q.s.vi)}</p><button class="link" id="hintb">Gợi ý</button>`;
  auto=q.s.en;L.typeAns=q.s.b;L.check=()=>({ok:typeOk($('typein').value,q.s.b),ans:q.s.en});break;}
 case 'match':
  h=head('Match the pairs.','Bấm nghĩa rồi bấm từ đúng với nghĩa đó.','GHÉP CẶP')+`<div class="match"><div class="col">${q.ks.map(k=>`<button class="opt mp" data-m="p" data-v="${esc(k)}">${tileK(k)}</button>`).join('')}</div><div class="col">${shuf(q.ks).map(k=>`<button class="opt wordo w" data-m="w" data-v="${esc(k)}">${esc(T(k))}</button>`).join('')}</div></div>`;
  L.m={p:null,w:null,left:q.ks.length};break;
 }
 const el=$('q');el.innerHTML=h;
 if(q.t==='spell'||q.t==='sBuild')drawSlots();
 if(q.t==='sayit')speakInit(q);
 if(q.t==='type'||q.t==='sType'){const inp=$('typein');let n=0;inp.oninput=()=>setBtn('KIỂM TRA',!inp.value.trim());inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&inp.value.trim()){e.preventDefault();e.stopPropagation();$('lbtn').click()}};$('hintb').onclick=()=>{SFX.tap();n=Math.min(n+1,L.typeAns.length);inp.value=L.typeAns.slice(0,n);$('hintb').textContent='Thêm một chữ nữa';inp.focus();setBtn('KIỂM TRA',false)};setTimeout(()=>inp.focus({preventScroll:true}),350)}
 if(auto)setTimeout(()=>{if(L&&L.cur===q&&!L.answered&&!REC)say(auto,false,el.querySelector('.spk'))},350);
}
function typeOk(v,ans){const a=norm(v),b=norm(ans);const f=x=>x.replace(/[' ]/g,'');return !!a&&(a===b||f(a)===f(b))}
function drawSlots(){
 const q=L.cur,box=$('slots');
 if(q.t==='spell')box.innerHTML=slotsSpell(q);
 else box.innerHTML=L.built.map((t,i)=>`<button class="tile in wtile w" data-drag="L" data-b="${i}">${esc(q.tiles[t])}</button>`).join('')||'<span class="muted" style="align-self:center">Bấm các từ bên dưới</span>';
 document.querySelectorAll('#q .tiles .tile').forEach(b=>b.classList.toggle('used',L.built.includes(+b.dataset.i)));
 setBtn('KIỂM TRA',!L.built.length);
}
$('q').addEventListener('click',e=>{
 if(!L)return;
 const sp=e.target.closest('[data-spk]');if(sp){if(REC)return;say(sp.dataset.spk,false,sp);return}
 const sl=e.target.closest('[data-slow]');if(sl){if(REC)return;say(sl.dataset.slow,true,sl);return}
 if(L.answered)return;
 const q=L.cur,tl=e.target.closest('.tile');
 if(tl){if(tl.dataset.b!=null){SFX.back();L.built.splice(+tl.dataset.b,1)}else{SFX.place();L.built.push(+tl.dataset.i)}drawSlots();return}
 const o=e.target.closest('.opt');if(!o)return;
 if(q.t==='match')return matchTap(o);
 SFX.tap();document.querySelectorAll('#q .opt').forEach(x=>x.classList.toggle('sel',x===o));L.sel=o.dataset.v;
 if(o.dataset.sayo)say(o.dataset.sayo,false,null,null,W[o.dataset.v]?.u);
 if(L.onSel)L.onSel(L.sel);
 setBtn('KIỂM TRA',false);
});
function matchTap(o){
 const m=L.m,side=o.dataset.m;
 if(o.classList.contains('gone')||o.classList.contains('right'))return;
 SFX.tap();if(side==='w')say(T(o.dataset.v),false,null,null,W[o.dataset.v].u);
 document.querySelectorAll(`#q .opt[data-m="${side}"]`).forEach(x=>x.classList.remove('sel'));
 if(m[side]===o){m[side]=null;return}
 o.classList.add('sel');m[side]=o;
 if(m.p&&m.w){
  const a=m.p,b=m.w,me=L.cur;m.p=m.w=null;
  if(a.dataset.v===b.dataset.v){SFX.match();[a,b].forEach(x=>{x.classList.remove('sel');x.classList.add('right')});setTimeout(()=>[a,b].forEach(x=>{x.classList.remove('right');x.classList.add('gone')}),450);
   if(--m.left===0)setTimeout(()=>{if(L&&L.cur===me)result({ok:true,ans:''})},500)}
  else{SFX.bad();[a,b].forEach(x=>{x.classList.remove('sel');x.classList.add('wrong')});setTimeout(()=>[a,b].forEach(x=>x.classList.remove('wrong')),450)}
 }
}
$('lbtn').onclick=()=>{
 if(!L)return;
 if(L.out){startLesson(L.id);return}
 if(L.answered){SFX.tap();return next()}
 if(!L.check)return;
 const r=L.check();if(r)result(r);
};
function result(r){
 const q=L.cur;if(L.answered)return;L.answered=true;
 if(r.silent){next();return}
 if(q.t!=='match')document.querySelectorAll('#q .opt').forEach(x=>{if(x.classList.contains('sel'))x.classList.add(r.ok?'right':'wrong');if(!r.ok&&x.dataset.v===L.right)x.classList.add('right')});
 const inp=$('typein');if(inp){inp.disabled=true;inp.blur()}
 const later=t=>setTimeout(()=>{if(L&&L.cur===q&&L.answered)say(t)},350);
 if(r.ok){
  L.done++;L.combo++;L.best=Math.max(L.best,L.combo);SFX.ok();
  if(L.combo%5===0){const cb=L.combo;setTimeout(()=>{SFX.combo();toast(cb+' câu đúng liên tiếp!');confetti(30)},250)}
  const extra=q.t==='match'?'':q.t==='qa'?esc(q.s.q)+' – '+esc(q.s.en):q.s?esc(q.s.en):esc(T(q.k))+' = '+esc(W[q.k].vi);
  foot('ok',`<div class="ic"><svg><use href="#i-check"/></svg></div><div><h3>${pick(PRAISE)}</h3><p class="w">${extra}</p></div>`);
  setBtn('TIẾP TỤC',false);if(r.sayAns)later(r.sayAns);
 }else{
  L.hearts--;L.mistakes++;L.combo=0;SFX.bad();
  const c={...q};if(c.o)c.o=shuf(c.o);if(c.tiles)c.tiles=shuf(c.tiles);L.queue.push(c);
  foot('bad',`<div class="ic"><svg><use href="#i-wrong"/></svg></div><div><h3>${pick(TRY)}</h3><p>Đáp án đúng: <b class="w">${esc(r.ans)}</b></p></div>`);
  setBtn('ĐÃ HIỂU',false,'red');later(r.sayAns||r.ans);
 }
 upd();
}
function outOfHearts(){
 SFX.lose();foot('','');setBtn('HỌC LẠI',false,'blue');L.out=true;
 $('q').innerHTML=`<div class="end"><svg class="mas" viewBox="0 0 120 96"><use href="#mascot-sad"/></svg><h2 style="color:#d83d42">Hết tim rồi!</h2><p style="font-size:18px">Không sao đâu. Học lại bài này nhé, bạn sẽ làm tốt hơn!</p><button class="ghost" id="backPath" style="margin-top:10px">Về đường học</button></div>`;
 $('backPath').onclick=()=>{SFX.tap();closeLesson()};
}
function finish(){
 const noCount=L.sayN&&L.skipped>L.sayN*0.4;
 const was=S.done[L.id]||0,stars=noCount?Math.min(ROUNDS,was):Math.min(ROUNDS,was+1),left=ROUNDS-stars;
 let xp=was>=ROUNDS?5:10;if(noCount)xp=0;else{if(L.mistakes===0)xp+=5;xp+=Math.min(5,Math.floor(L.best/5)*2)}
 if(!noCount){S.done[L.id]=Math.min(9,was+1);S.xp+=xp;S.dayXp+=xp;if(S.last!==today()){S.streak=S.last===yest()?S.streak+1:1;S.last=today()}}
 save();hdr();
 const acc=Math.round(L.total/(L.total+L.mistakes)*100),secs=Math.round((Date.now()-L.t0)/1000);
 SFX.win();if(!noCount)confetti(90);
 $('lprog').style.width='100%';foot('','');setBtn('TIẾP TỤC',false);
 $('q').innerHTML=`<div class="end">${plSvg(left?PLK[kindOf(splitId(L.id)[1])]:'chal','plend hop')}
  <div class="bigstars">${[1,2,3].map(j=>`<svg class="${j<=stars?'on':''}" style="color:${j<=stars?'#ffc93c':'var(--line)'};animation-delay:${.2+j*.25}s"><use href="#i-star" fill="currentColor"/></svg>`).join('')}</div>
  <h2>${noCount?'Lượt này chưa tính sao':left?`Xong lượt ${stars}/${ROUNDS}!`:was>=ROUNDS?'Ôn tập xong!':'Hoàn thành bài học!'}</h2><p style="font-size:18px;margin:0">${noCount?'Bạn đã bỏ qua nhiều câu nói. Khi nào nói được, làm lại lượt này để nhận sao nhé!':left?`Làm thêm ${left} lượt nữa, câu hỏi mới, để hoàn thành bài này nhé!`:was>=ROUNDS?'Ôn lại giúp bạn nhớ lâu hơn. Giỏi lắm!':'Bạn đã làm đủ 3 lượt. Siêu quá!'}${!noCount&&L.mistakes===0?' Không sai câu nào!':''}</p>
  <div class="kpis"><div class="kpi" style="--kc:#ffc93c"><small>XP</small><b>+${xp}</b></div><div class="kpi" style="--kc:#7ed56f"><small>Chính xác</small><b>${acc}%</b></div><div class="kpi" style="--kc:#7cc4ff"><small>Thời gian</small><b>${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}</b></div></div>
  <p class="muted">Chuỗi ${S.streak} ngày · Hôm nay ${S.dayXp}/${GOAL} XP</p></div>`;
 L.answered=true;L.queue=[];L.finished=true;
}
function focusNode(id){const b=id&&document.querySelector(`.nb[data-n="${id}"]`);if(b)b.parentElement.scrollIntoView({block:'center'})}
function closeLesson(){const id=L&&L.id;stopRec();hush();L=null;$('lesson').classList.remove('on');$('lfoot').style.display='';document.body.style.overflow='';renderPath();hdr();if(id){focusNode(id);requestAnimationFrame(()=>focusNode(id))}}
$('lx').onclick=()=>{SFX.tap();if(!L||L.finished||L.out)return closeLesson();dialog(`<svg viewBox="0 0 120 96" style="width:110px"><use href="#mascot-sad"/></svg><h3>Bạn muốn dừng lại à?</h3><p class="muted">Nếu thoát bây giờ, lượt này sẽ chưa được tính.</p><div class="acts"><button class="big blue" data-a="stay">HỌC TIẾP</button><button class="ghost" data-a="quit" style="color:#c62f35">Thoát bài</button></div>`,a=>{if(a==='quit')closeLesson()})};

/* ---------- dialog & settings ---------- */
function dialog(html,cb){const d=$('dlg');$('dlgIn').innerHTML=html;d.classList.add('on');d.onclick=e=>{const b=e.target.closest('[data-a]');if(e.target===d||b){SFX.tap();d.classList.remove('on');cb&&cb(b?b.dataset.a:null)}}}
$('bSound').onclick=()=>{S.sound=!S.sound;save();hdr();SFX.tap()};
$('bSet').onclick=()=>{SFX.tap();dialog(`<h3>Cài đặt</h3>
 <label>Âm thanh hiệu ứng <input type="checkbox" id="setS" ${S.sound?'checked':''}></label>
 <div class="acts"><button class="big blue" data-a="ok">XONG</button><button class="ghost" id="setL">Khóa trang trên máy này</button><button class="ghost" id="setX" style="color:#c62f35">Xoá tiến độ trên máy này</button></div>`,null);
 $('setS').onchange=e=>{S.sound=e.target.checked;save();hdr()};
 $('setL').onclick=e=>{e.stopPropagation();Vault.lock()};
 $('setX').onclick=e=>{e.stopPropagation();const b=e.target;if(b.dataset.sure){S.xp=0;S.streak=0;S.last='';S.dayXp=0;S.done={};S.lastNode='';save();hdr();renderPath();$('dlg').classList.remove('on')}else{b.dataset.sure=1;b.textContent='Bấm lần nữa để xoá hết'}};
};
document.addEventListener('keydown',e=>{
 if(!L||$('dlg').classList.contains('on')||e.target.classList.contains('typein'))return;
 if(/^[1-4]$/.test(e.key)){const o=document.querySelectorAll('#q .opts .opt')[+e.key-1];o&&o.click()}
 else if(e.key==='Enter'&&!$('lbtn').disabled&&$('lfoot').style.display!=='none'){e.preventDefault();$('lbtn').click()}
});

/* ---------- password, then start ---------- */
function boot(data){
 setup(data);$('gate').hidden=true;$('appx').hidden=false;
 hdr();renderChips('learn');renderPath();renderWords();renderWod();
 setTimeout(()=>{if(S.lastNode&&document.querySelector(`.nb[data-n="${S.lastNode}"]`))focusNode(S.lastNode)},200);
}
$('gform').onsubmit=async e=>{e.preventDefault();const b=$('gbtn');b.disabled=true;$('gerr').textContent='Đang mở...';
 try{const d=await Vault.unlock($('gpw').value.trim(),$('grem').checked);if(d)return boot(d);$('gerr').textContent='Mật khẩu chưa đúng, bạn thử lại nhé.'}
 catch(x){$('gerr').textContent='Không tải được dữ liệu. Bạn kiểm tra mạng rồi thử lại nhé.'}b.disabled=false};
Vault.resume().then(d=>{if(d)boot(d);else{$('gform').hidden=false;$('gwait').hidden=true}});
