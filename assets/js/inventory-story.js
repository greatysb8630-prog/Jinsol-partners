(()=>{
const app=document.getElementById('app');
const slides=[...document.querySelectorAll('.slide')];
const N=slides.length;
const CH=[
  {name:'INTRO',c:'#0071E3'},
  {name:'CHAPTER 1 · 시작은 스마트폰 속 ChatGPT 질문',c:'#0071E3'},
  {name:'CHAPTER 2 · 아이디어를 시스템으로 구조화',c:'#30D158'},
  {name:'CHAPTER 3 · 개발 과정과 성과',c:'#BF5AF2'},
  {name:'CHAPTER 4 · 시사점',c:'#FF9F0A'}];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur=-1,busy=false,pending=null,busyTo=-1;
function stepBy(d){const base=pending!=null?pending:(busy?busyTo:cur);go(base+d)}

function fit(){const s=Math.min(innerWidth/1600,innerHeight/900);app.style.setProperty('--s',s);app._s=s}
addEventListener('resize',fit);fit();
slides.forEach(s=>s.style.setProperty('--ac',CH[+s.dataset.ch].c));
document.getElementById('tot').textContent=N;

/* ---------- word split ---------- */
document.querySelectorAll('[data-split]').forEach(el=>{
  let i=0;
  const walk=node=>{
    [...node.childNodes].forEach(ch=>{
      if(ch.nodeType===3){
        const parts=ch.textContent.split(/(\s+)/);const frag=document.createDocumentFragment();
        parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){frag.appendChild(document.createTextNode(' '));return}
          const w=document.createElement('span');w.className='w';const wi=document.createElement('span');wi.className='wi';wi.style.setProperty('--i',i++);wi.textContent=p;w.appendChild(wi);frag.appendChild(w)});
        ch.replaceWith(frag);
      }else if(ch.nodeType===1&&ch.tagName!=='BR')walk(ch);
    });
  };walk(el);
});

/* ---------- pager / overview ---------- */
const pager=document.getElementById('pager'),ovGrid=document.getElementById('ovGrid');
slides.forEach((s,i)=>{
  const c=CH[+s.dataset.ch].c;
  const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0');b.style.setProperty('--c',c);b.title=s.dataset.title;b.onclick=()=>go(i);pager.appendChild(b);
  const o=document.createElement('button');o.style.setProperty('--c',c);
  o.innerHTML=`<b>${String(i+1).padStart(2,'0')}</b><span>${s.dataset.title}</span><small>${CH[+s.dataset.ch].name.split(' · ')[0]}</small>`;
  o.onclick=()=>{toggleOv(false);go(i)};ovGrid.appendChild(o);
});
const ov=document.getElementById('overview');
function toggleOv(v){ov.classList.toggle('open',v??!ov.classList.contains('open'))}
document.getElementById('ovBtn').onclick=()=>toggleOv();
document.getElementById('ovClose').onclick=()=>toggleOv(false);
document.getElementById('fsBtn').onclick=fs;
function fs(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()}

/* ---------- timers ---------- */
const timers=new Set(),intervals=new Set();
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id}
function every(fn,ms){const id=setInterval(fn,ms);intervals.add(id);return id}
function clearAll(){timers.forEach(clearTimeout);timers.clear();intervals.forEach(clearInterval);intervals.clear()}

/* ---------- navigation with wipe ---------- */
const enterHooks={},leaveHooks={};
const wpA=document.getElementById('wpA'),wpB=document.getElementById('wpB'),wnum=document.getElementById('wnum');
function activate(i){
  if(cur>=0){slides[cur].classList.remove('active');leaveHooks[cur]?.()}
  clearAll();
  cur=i;const s=slides[i];void s.offsetWidth;s.classList.add('active');
  const bg=s.dataset.bg||'';app.classList.toggle('dark',bg==='dark');app.classList.toggle('gray',bg==='gray');
  const c=CH[+s.dataset.ch].c;app.style.setProperty('--ac',c);fxColor(c);
  document.getElementById('chapterLabel').textContent=CH[+s.dataset.ch].name;
  [...pager.children].forEach((b,k)=>b.setAttribute('aria-current',k===i));
  document.getElementById('cur').textContent=String(i+1).padStart(2,'0');
  app.style.setProperty('--prog',((i+1)/N*100)+'%');
  history.replaceState(null,'','#'+(i+1));
  s.querySelectorAll('[data-count]').forEach(countUp);
  s.querySelectorAll('[data-type]').forEach(el=>typeText(el,el.dataset.type,32,false,900));
  enterHooks[i]?.();
}
function go(i,instant){
  i=Math.max(0,Math.min(N-1,i));if(i===cur)return;
  if(busy){pending=i;return}
  if(instant||reduce||cur<0){activate(i);return}
  busy=true;busyTo=i;const dir=i>cur?1:-1;const s=slides[i];const c=CH[+s.dataset.ch].c;
  const second=s.dataset.bg==='dark'?'#0B0B0F':(s.dataset.bg==='gray'?'#F5F5F7':'#ffffff');
  wpA.style.background=c;wpB.style.background=second;
  wnum.querySelector('b').textContent=String(i+1).padStart(2,'0');wnum.querySelector('span').textContent=s.dataset.title;
  wnum.style.color=s.dataset.bg==='dark'?'#fff':'#1D1D1F';wnum.querySelector('b').style.color=c;
  const from=`translateX(${-120*dir}%) skewX(-14deg)`,mid='translateX(0) skewX(-14deg)',to=`translateX(${120*dir}%) skewX(-14deg)`;
  const D=1050;
  wpA.animate([{transform:from},{transform:mid,offset:.42},{transform:mid,offset:.5},{transform:to}],{duration:D,easing:'cubic-bezier(.77,0,.18,1)'});
  wpB.animate([{transform:from},{transform:from,offset:.08},{transform:mid,offset:.46},{transform:mid,offset:.58},{transform:to}],{duration:D,easing:'cubic-bezier(.77,0,.18,1)'});
  wnum.animate([{opacity:0,transform:'scale(.85)'},{opacity:0,offset:.38},{opacity:1,transform:'scale(1)',offset:.5},{opacity:1,offset:.6},{opacity:0,transform:'scale(1.08)'}],{duration:D,easing:'ease-out'});
  setTimeout(()=>activate(i),D*.5);
  setTimeout(()=>{busy=false;if(pending!=null){const p=pending;pending=null;go(p)}},D);
}
document.getElementById('prev').onclick=()=>stepBy(-1);
document.getElementById('next').onclick=()=>stepBy(1);
/* ---------- keyboard + wireless presenter ---------- */
const blank=document.getElementById('blank');
function setBlank(c){if(!c||blank.dataset.c===c){blank.className='blank';blank.dataset.c='';return}blank.dataset.c=c;blank.className='blank on '+c}
const NEXT=['ArrowRight','ArrowDown','PageDown',' ','Enter','n','N'],PREV=['ArrowLeft','ArrowUp','PageUp','Backspace','p','P'];
let lastKey=0;
addEventListener('keydown',e=>{
  const k=e.key;
  if(['b','B','.'].includes(k)){e.preventDefault();setBlank('black');return}
  if(['w','W',','].includes(k)){e.preventDefault();setBlank('white');return}
  if(blank.dataset.c){e.preventDefault();setBlank(null);return}
  if(k==='F5'){e.preventDefault();if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();if(!e.shiftKey)go(0);return}
  if(NEXT.includes(k)||PREV.includes(k)){
    if(k==='Enter'&&e.target.closest&&e.target.closest('button,a'))return;
    e.preventDefault();
    const t=Date.now();if(e.repeat&&t-lastKey<350)return;lastKey=t;
    if(ov.classList.contains('open'))toggleOv(false);
    stepBy(NEXT.includes(k)?1:-1);return}
  if(k==='Home')go(0);else if(k==='End')go(N-1);
  else if(k==='f'||k==='F')fs();
  else if(k==='o'||k==='O')toggleOv();
  else if(k==='Escape'){toggleOv(false);setBlank(null)}
});
/* ---------- mouse: click = next, right-click = prev, side buttons ---------- */
const HOT='button,a,input,.card,.flip,.it,.f,.p,.row,.answer,.note,.dash,.phone,.step,.scene,.tree,.callout,.quote,.shot,.zero,.overview,.vs,.hd';
app.addEventListener('click',e=>{
  if(blank.dataset.c){setBlank(null);return}
  if(e.button!==0||e.target.closest(HOT)||e.target.closest('.topbar,.bottombar'))return;
  if(getSelection&&String(getSelection()).length)return;
  stepBy(1);
});
app.addEventListener('contextmenu',e=>{e.preventDefault();if(blank.dataset.c){setBlank(null);return}if(ov.classList.contains('open'))return;stepBy(-1)});
app.addEventListener('mouseup',e=>{if(e.button===3){e.preventDefault();stepBy(-1)}else if(e.button===4){e.preventDefault();stepBy(1)}});
let wheelLock=0;
addEventListener('wheel',e=>{if(ov.classList.contains('open'))return;const t=Date.now();if(t-wheelLock<1100||Math.abs(e.deltaY)<30)return;wheelLock=t;stepBy(e.deltaY>0?1:-1)},{passive:true});
let tx=null;addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)stepBy(d<0?1:-1);tx=null});

/* ---------- pointer: parallax, cursor, tilt ---------- */
const ring=document.getElementById('curRing'),dot=document.getElementById('curDot');
let mx=800,my=450,rx=800,ry=450,mouseIn=false;
function toApp(e){const r=app.getBoundingClientRect(),s=r.width/1600;return[(e.clientX-r.left)/s,(e.clientY-r.top)/s]}
app.addEventListener('mousemove',e=>{
  [mx,my]=toApp(e);if(!mouseIn){ring.classList.remove('hide');dot.classList.remove('hide');rx=mx;ry=my}mouseIn=true;
  dot.style.transform=`translate(${mx}px,${my}px)`;
  const s=slides[cur];if(s){s.style.setProperty('--mx',((mx/1600-.5)*2).toFixed(3));s.style.setProperty('--my',((my/900-.5)*2).toFixed(3))}
  const hot=e.target.closest('button,a,.card,.flip,.it,.f,.p,.row,.answer,.note,.dash,.phone,.step');
  ring.classList.toggle('big',!!hot);ring.classList.toggle('hide',!!e.target.closest('.dash'));dot.classList.toggle('hide',!!e.target.closest('.dash'));
});
app.addEventListener('mouseleave',()=>{mouseIn=false;ring.classList.add('hide');dot.classList.add('hide')});
app.addEventListener('mouseenter',()=>{ring.classList.remove('hide');dot.classList.remove('hide')});
app.addEventListener('mousedown',e=>{if(reduce)return;const[x,y]=toApp(e);const f=document.createElement('i');f.className='clickfx';f.style.left=x+'px';f.style.top=y+'px';app.appendChild(f);setTimeout(()=>f.remove(),650)});
(function loopCursor(){rx+=(mx-rx)*.18;ry+=(my-ry)*.18;ring.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(loopCursor)})();
document.querySelectorAll('[data-tilt]').forEach(el=>{
  el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.setProperty('--ry',((x-.5)*14)+'deg');el.style.setProperty('--rx',((.5-y)*12)+'deg');el.style.setProperty('--gx',(x*100)+'%');el.style.setProperty('--gy',(y*100)+'%')});
  el.addEventListener('mouseleave',()=>{el.style.setProperty('--ry','0deg');el.style.setProperty('--rx','0deg')});
});

/* ---------- particle field ---------- */
const cv=document.getElementById('fx'),cx=cv.getContext('2d');let fxRGB=[0,113,227];
function fxColor(h){fxRGB=[1,3,5].map(k=>parseInt(h.slice(k,k+2),16))}
const P=[...Array(64)].map(()=>({x:Math.random()*1600,y:Math.random()*900,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5,r:Math.random()*2+1}));
function drawFx(){
  cx.clearRect(0,0,1600,900);
  const dark=app.classList.contains('dark'),a=dark?.55:.28;const[r,g,b]=fxRGB;
  for(const p of P){
    if(!reduce){p.x+=p.vx;p.y+=p.vy;}
    if(mouseIn){const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy);if(d<160&&d>0){p.x+=dx/d*1.6;p.y+=dy/d*1.6}}
    if(p.x<0)p.x=1600;if(p.x>1600)p.x=0;if(p.y<0)p.y=900;if(p.y>900)p.y=0;
    cx.fillStyle=`rgba(${r},${g},${b},${a})`;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill();
  }
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);if(d<130){cx.strokeStyle=`rgba(${r},${g},${b},${a*(1-d/130)*.6})`;cx.lineWidth=1;cx.beginPath();cx.moveTo(P[i].x,P[i].y);cx.lineTo(P[j].x,P[j].y);cx.stroke()}}
  if(mouseIn)for(const p of P){const d=Math.hypot(p.x-mx,p.y-my);if(d<220){cx.strokeStyle=`rgba(${r},${g},${b},${a*(1-d/220)})`;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(mx,my);cx.stroke()}}
  requestAnimationFrame(drawFx);
}
drawFx();

/* ---------- helpers ---------- */
function countUp(el){
  const to=+el.dataset.count,from=+(el.dataset.from||0),dur=1500,pad=+(el.dataset.pad||0);
  const fmt=v=>{const s=Math.round(v).toLocaleString('ko-KR');return pad?s.padStart(pad,'0'):s};
  el.textContent=fmt(from);
  const done=()=>{el.textContent=fmt(to);if(el.hasAttribute('data-hit')){const c=el.closest('.numc');c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}};
  if(reduce){done();return}
  later(()=>{const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=fmt(from+(to-from)*e);if(p<1)requestAnimationFrame(f);else done()};requestAnimationFrame(f)},700);
}
function typeText(el,text,speed=90,caret=false,delay=700){
  el.textContent='';let i=0;
  const tick=()=>{el.textContent=text.slice(0,++i);if(caret){const c=document.createElement('span');c.className='caret';el.appendChild(c)}if(i<text.length)later(tick,speed)};
  if(reduce){el.textContent=text;return}
  later(tick,delay);
}
function stars(id,n){const box=document.getElementById(id);for(let k=0;k<n;k++){const i=document.createElement('i');i.style.left=Math.random()*100+'%';i.style.top=Math.random()*100+'%';i.style.animationDelay=(Math.random()*3)+'s';const z=Math.random()<.2?4:2;i.style.width=i.style.height=z+'px';box.appendChild(i)}}
stars('stars',80);stars('stars2',60);

/* ---------- S1 cover ---------- */
const note=document.getElementById('note'),noteText=document.getElementById('noteText'),plane=document.getElementById('plane'),path=document.getElementById('flightPath'),hub=document.getElementById('hub'),shock=document.getElementById('shock'),links=document.getElementById('links');
const answers=[...document.querySelectorAll('[data-ans]')];
let anims=[];
function coverReset(){anims.forEach(a=>a.cancel());anims=[];noteText.textContent='';plane.style.opacity=0;links.innerHTML='';const L=path.getTotalLength();path.style.strokeDasharray=L;path.style.strokeDashoffset=L}
function coverPlay(){
  clearAll();coverReset();
  const L=path.getTotalLength();const q='이거, 구글 시트로\n만들 수 있을까?';
  if(reduce){noteText.textContent=q;hub.style.opacity=1;answers.forEach(a=>a.style.opacity=1);return}
  anims.push(note.animate([{opacity:0,transform:'rotate(-25deg) translateY(80px) scale(.6)'},{opacity:1,transform:'rotate(-5deg)'}],{duration:800,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'forwards'}));
  anims.push(hub.animate([{opacity:0}],{duration:1,fill:'forwards'}));
  answers.forEach(a=>anims.push(a.animate([{opacity:0}],{duration:1,fill:'forwards'})));
  typeText(noteText,q,85,true,800);
  const tFold=800+q.length*85+800;
  later(()=>anims.push(note.animate([{transform:'rotate(-5deg)',opacity:1},{transform:'rotate(-5deg) scaleY(.45) skewX(-10deg)',opacity:1,offset:.45},{transform:'rotate(-40deg) scale(.15)',opacity:0}],{duration:850,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'})),tFold);
  const tFly=tFold+650,dur=2200;
  later(()=>{
    anims.push(path.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:dur,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}));
    const t0=performance.now();
    const fly=t=>{if(cur!==0)return;const p=Math.min(1,(t-t0)/dur),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;const len=e*L;const pt=path.getPointAtLength(len),pt2=path.getPointAtLength(Math.min(L,len+2));const ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI;
      plane.style.transform=`translate(${pt.x}px,${pt.y}px) rotate(${ang+22}deg) scale(${.35+.65*Math.min(1,p*3)})`;plane.style.opacity=1;if(p<1)requestAnimationFrame(fly)};
    requestAnimationFrame(fly);
  },tFly);
  const tAns=tFly+dur-250;
  later(()=>{
    anims.push(hub.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.12)',offset:.6},{opacity:1,transform:'scale(1)'}],{duration:800,easing:'ease-out',fill:'forwards'}));
    anims.push(shock.animate([{opacity:.9,transform:'scale(1)'},{opacity:0,transform:'scale(28)'}],{duration:1200,easing:'cubic-bezier(.2,.7,.1,1)'}));
    anims.push(app.animate([{transform:app.style.transform||getComputedStyle(app).transform},{transform:`translate(-50%,-50%) scale(${app._s}) translate(4px,-3px)`},{transform:`translate(-50%,-50%) scale(${app._s}) translate(-3px,2px)`},{transform:`translate(-50%,-50%) scale(${app._s})`}],{duration:300}));
  },tAns);
  answers.forEach((a,k)=>later(()=>{
    anims.push(a.animate([{opacity:0,transform:'translateY(30px) scale(.5) rotate(-10deg)'},{opacity:1,transform:'translateY(-6px) scale(1.08) rotate(2deg)',offset:.65},{opacity:1,transform:'none'}],{duration:700,easing:'ease-out',fill:'forwards'}));
    const l=document.createElementNS('http://www.w3.org/2000/svg','line');const ax=a.offsetLeft+a.offsetWidth/2,ay=a.offsetTop+a.offsetHeight/2;
    l.setAttribute('x1',365);l.setAttribute('y1',385);l.setAttribute('x2',ax);l.setAttribute('y2',ay);links.appendChild(l);
    anims.push(l.animate([{opacity:0},{opacity:1}],{duration:600,fill:'forwards'}));
  },tAns+350+k*240));
}
enterHooks[0]=()=>later(coverPlay,200);
leaveHooks[0]=coverReset;
document.getElementById('replay').onclick=e=>{e.stopPropagation();coverPlay()};
document.getElementById('scene').addEventListener('click',coverPlay);

/* ---------- S3 chat ---------- */
const bubs=[...document.querySelectorAll('#s3 [data-b]')];
enterHooks[2]=()=>{bubs.forEach(b=>{b.classList.remove('show');b.style.display=''});
  later(()=>bubs[0].classList.add('show'),900);later(()=>bubs[1].classList.add('show'),1800);
  later(()=>{bubs[1].style.display='none';bubs[2].classList.add('show')},3200)};

/* ---------- S4 steps ---------- */
const steps=document.getElementById('steps'),stepEls=[...steps.querySelectorAll('.step')],rail=steps.querySelector('.rail');
let stepHover=false;
function setStep(k){stepEls.forEach((s,j)=>s.classList.toggle('on',j<=k));rail.style.setProperty('--p',(k<0?0:k/3*100)+'%')}
stepEls.forEach((s,k)=>s.addEventListener('mouseenter',()=>{stepHover=true;setStep(k)}));
steps.addEventListener('mouseleave',()=>stepHover=false);
enterHooks[3]=()=>{setStep(-1);stepHover=false;for(let k=0;k<4;k++)later(()=>{if(!stepHover)setStep(k)},900+k*900)};

/* ---------- S7 architecture ---------- */
const arch=document.getElementById('arch'),its=[...arch.querySelectorAll('.it')],fs5=[...arch.querySelectorAll('.f')],pkt=document.getElementById('pkt');
let archHover=false;
function link(step){fs5.forEach(f=>f.classList.toggle('on',+f.dataset.step===step));its.forEach(t=>t.classList.toggle('on',+t.dataset.link===step));
  const f=fs5[step-1];if(f)pkt.style.setProperty('--py',(f.offsetTop+f.offsetHeight/2-7)+'px')}
its.forEach(t=>t.addEventListener('mouseenter',()=>{archHover=true;link(+t.dataset.link)}));
fs5.forEach(f=>f.addEventListener('mouseenter',()=>{archHover=true;link(+f.dataset.step)}));
arch.addEventListener('mouseleave',()=>archHover=false);
enterHooks[6]=()=>{link(0);archHover=false;for(let k=1;k<=5;k++)later(()=>{if(!archHover)link(k)},1300*k);later(()=>{if(!archHover)link(0)},1300*6)};

/* ---------- S8 daily ---------- */
const ticks=document.getElementById('ticks');
for(let k=0;k<12;k++){const l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('x1',150);l.setAttribute('y1',22);l.setAttribute('x2',150);l.setAttribute('y2',k%3?34:44);l.setAttribute('stroke',k%3?'#3a3a3c':'#8e8e93');l.setAttribute('stroke-width',k%3?3:5);l.setAttribute('transform',`rotate(${k*30} 150 150)`);ticks.appendChild(l)}
const minHand=document.getElementById('minHand'),hourHand=document.getElementById('hourHand'),arc=document.getElementById('clockArc'),pipes=[...document.querySelectorAll('#pipe .p')];
let pipeHover=false;
pipes.forEach((p,k)=>{p.addEventListener('mouseenter',()=>{pipeHover=true;pipes.forEach((q,j)=>q.classList.toggle('on',j<=k))});p.addEventListener('mouseleave',()=>pipeHover=false)});
enterHooks[7]=()=>{pipes.forEach(p=>p.classList.remove('on'));
  if(!reduce){const t0=performance.now();const spin=t=>{if(cur!==7)return;const p=Math.min(1,(t-t0)/1800),e=1-Math.pow(1-p,3);minHand.setAttribute('transform',`rotate(${e*360*7} 150 150)`);hourHand.setAttribute('transform',`rotate(${e*210} 150 150)`);arc.style.strokeDashoffset=880*(1-e*210/360);if(p<1)requestAnimationFrame(spin)};later(()=>requestAnimationFrame(spin),600)}
  pipeHover=false;for(let k=0;k<5;k++)later(()=>{if(!pipeHover)pipes.forEach((p,j)=>p.classList.toggle('on',j<=k))},2300+k*750)};

/* ---------- S9 magnifier ---------- */
const dash=document.getElementById('dash'),lens=document.getElementById('lens'),dimg=document.getElementById('dashImg');
const Z=2.4,LR=170;lens.style.backgroundImage=`url("${dimg.src}")`;
dash.addEventListener('mousemove',e=>{
  const r=dimg.getBoundingClientRect(),sc=r.width/dimg.offsetWidth;
  const x=(e.clientX-r.left)/sc,y=(e.clientY-r.top)/sc,w=dimg.offsetWidth,h=dimg.offsetHeight;
  lens.style.left=(x-LR)+'px';lens.style.top=(y+dimg.offsetTop-LR)+'px';
  lens.style.backgroundSize=`${w*Z}px ${h*Z}px`;lens.style.backgroundPosition=`${-(x*Z-LR)}px ${-(y*Z-LR)}px`;
});

/* ---------- S13 note ---------- */
const finalText=document.getElementById('finalText');
enterHooks[12]=()=>typeText(finalText,"여러분의 현장에서\n던질 '첫 질문'은\n무엇입니까?",85,true,1200);

const start=Math.max(0,Math.min(N-1,(parseInt(location.hash.slice(1))||1)-1));
go(start,true);
})();
(()=>{const h=document.getElementById('rotateHint');if(!h)return;
  h.querySelector('button').addEventListener('click',e=>{e.stopPropagation();h.hidden=true});
  h.addEventListener('click',e=>e.stopPropagation());
  h.addEventListener('touchend',e=>e.stopPropagation());})();
