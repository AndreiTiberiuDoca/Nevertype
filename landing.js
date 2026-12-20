(()=>{
const items=[
['Înainte terminam fișele seara, acasă. Acum le închid între consultații. NeverType recunoaște terminologia reumatologică mai bine decât orice am încercat până acum.','IM','Dr. Ioana Mirescu','Reumatologie','−42 min','de documentare pe zi'],
['Folosesc același șablon pentru fiecare control. Dictez observațiile, verific valorile și am scrisoarea pregătită pentru pacient.','AP','Dr. Andrei Pop','Cardiologie','12','scrisori într-o dimineață'],
['Mi-am făcut șabloane pentru consultații, controale și trimiteri. Când deschid fișa, găsesc informațiile în ordinea în care am nevoie de ele.','EC','Dr. Elena Cazan','Medicină de familie','3','șabloane folosite zilnic']];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let index=0;
const q=s=>document.querySelector(s),buttons=[...document.querySelectorAll('.controls button')];
function show(n){
 if(!motion.matches && n!==index){
  for(const node of [q('.quote [aria-live]'),q('.result')]){
   node.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }
 }
 index=(n+items.length)%items.length;
 q('.review-card').dataset.slide=index;
 ['blockquote','.doctor i','.doctor strong','.doctor small','.result strong','.result span'].forEach((s,i)=>q(s).textContent=items[index][i]);
 buttons.slice(2).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
buttons.forEach((b,i)=>b.onclick=()=>show(i<2?index+2*i-1:i-2));show(0);
document.addEventListener('click',e=>{if(!e.target.closest('.menu-toggle')&&q('#navigation').classList.contains('open'))setMenuOpen(false)});
const gallery=q('.samples'),card=q('.live'),line=q('.live p'),status=q('.live>div>small'),specialty=q('.live>small');
// Use a single animation frame per pointer update. CSS handles easing and the existing idle float.
const hero=q('.intro');
const wide=matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)');
let frame=0,px=0,py=0;
function moveCards(){
 frame=0;
 gallery.style.setProperty('--pointer-x',px);
 gallery.style.setProperty('--pointer-y',py);
}
function centerCards(){
 cancelAnimationFrame(frame);
 px=py=0;
 moveCards();
}
function pointerMove(e){
 if(!wide.matches||motion.matches||e.pointerType!=='mouse')return;
 const box=hero.getBoundingClientRect();
 px=2*(e.clientX-box.left)/box.width-1;
 py=2*(e.clientY-box.top)/box.height-1;
 if(!frame)frame=requestAnimationFrame(moveCards);
}
hero.addEventListener('pointermove',pointerMove,{passive:true});
hero.addEventListener('pointerleave',centerCards);
window.addEventListener('blur',centerCards);
wide.addEventListener('change',()=>{centerCards();resume()});
motion.addEventListener('change',centerCards);
const examples=[
 ['Cardiologie','TA 135/85 mmHg, AV 72 bpm, ritm sinusal.'],
 ['Reumatologie','Durere la nivelul genunchiului drept, accentuată la urcatul scărilor.'],
 ['Medicină de familie','Pacientul revine pentru controlul periodic.']
];
let visible=false,step=0,timer,position=0;
function draw(){
 const [name,phrase]=examples[step];
 const done=position>=phrase.length;
 card.classList.toggle('saved',done);
 status.textContent=done?'Salvat':'Live';
 line.textContent=phrase.slice(0,position);
 specialty.textContent='Exemplu · '+name;
 card.dataset.step=step;
}
function tick(){
 if(position>=examples[step][1].length){step=(step+1)%examples.length;position=0;}
 position++;
 draw();
 timer=setTimeout(tick,position===examples[step][1].length?2300:55);
}
function resume(){
 clearTimeout(timer);
 const running=wide.matches&&visible&&!motion.matches&&!document.hidden;
 gallery.classList.toggle('playing',running);
 if(motion.matches){position=examples[step][1].length;draw();}
 else if(running)tick();
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();}).observe(gallery);
motion.addEventListener('change',resume);
const metrics=q('.hero-metrics');
const counters=[...metrics.querySelectorAll('.hero-metric>div')].map(node=>{
 const original=node.firstChild.nodeValue;
 const number=original.match(/^[\d,]+/)[0];
 return {text:node.firstChild,original,target:Number(number.replace(',','.')),suffix:original.slice(number.length),precision:number.includes(',')?1:0};
});
function countUp(){
 const start=performance.now()+Math.max(0,1050-performance.now());
 function step(now){
  const progress=motion.matches?1:Math.min(1,Math.max(0,(now-start)/1350));
  for(const c of counters){
   c.text.nodeValue=progress===1?c.original:(c.target*(1-(1-progress)**3)).toFixed(c.precision).replace('.',',')+c.suffix;
  }
  if(progress<1)requestAnimationFrame(step);
 }
 requestAnimationFrame(step);
}
if(!motion.matches){
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const node=entry.target;
   reveal.unobserve(node);
   if(motion.matches)continue;
   if(node===metrics){countUp();continue;}
   if(node.getBoundingClientRect().top<0)continue;
   node.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:480,delay:Number(node.dataset.delay),easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
  }
 },{threshold:.06});
 reveal.observe(metrics);
 const groups=['.enterprise-grid>div,.cd-panel','.enterprise-details article','.fs-heading','.fs-tabs,.fs-window','.review-head,.review-card','.contact-copy,.invite'];
 for(const group of groups)document.querySelectorAll(group).forEach((el,i)=>{el.dataset.delay=i*90;reveal.observe(el)});
}
document.addEventListener('visibilitychange',resume);
})();
;(()=>{
 const faq=document.getElementById('faq');
 if(!faq)return;
 // Measure the tallest answer at the current column width, including text zoom.
 const list=faq.querySelector('.faq-list');
 const items=[...list.querySelectorAll('details')];
 const measure=document.createElement('div');
 measure.className='faq-measure';
 measure.setAttribute('aria-hidden','true');
 for(const item of items)measure.append(item.querySelector('p').cloneNode(true));
 list.append(measure);
 function reserveAnswer(){
  let height=measure.getBoundingClientRect().height;
  for(const item of items){
   const style=getComputedStyle(item);
   height+=item.querySelector('summary').getBoundingClientRect().height+
    parseFloat(style.borderTopWidth)+parseFloat(style.borderBottomWidth);
  }
  list.style.minHeight=Math.ceil(height)+'px';
  syncTheme();
 }
 const observer=new ResizeObserver(reserveAnswer);
 observer.observe(measure);
 for(const item of items)observer.observe(item.querySelector('summary'));
 reserveAnswer();
 function syncTheme(){
  const {top,height}=faq.getBoundingClientRect();
  const threshold=Math.min(window.innerHeight*.43,height);
  const tone=top+height<=threshold?'night':'day';
  if(faq.dataset.tone!==tone)faq.dataset.tone=tone;
 }
 addEventListener('scroll',syncTheme,{passive:true});
 addEventListener('resize',syncTheme);
 addEventListener('pageshow',syncTheme);
 document.fonts.ready.then(syncTheme);
 syncTheme();
})();
