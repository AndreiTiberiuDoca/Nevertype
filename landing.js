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
 ['blockquote','.doctor i','.doctor strong','.doctor small','.result strong','.result span'].forEach((s,i)=>q(s).textContent=items[index][i]);
 buttons.slice(2).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
buttons.forEach((b,i)=>b.onclick=()=>show(i<2?index+2*i-1:i-2));show(0);
document.addEventListener('click',e=>{if(!e.target.closest('.menu-toggle')&&q('#navigation').classList.contains('open'))setMenuOpen(false)});
const gallery=q('.samples'),card=q('.live'),line=q('.live p'),status=q('.live>div>small'),specialty=q('.live>small');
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
 const running=visible&&!motion.matches&&!document.hidden;
 gallery.classList.toggle('playing',running);
 if(motion.matches){position=examples[step][1].length;draw();}
 else if(running)tick();
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();}).observe(gallery);
motion.addEventListener('change',resume);
document.addEventListener('visibilitychange',resume);
})();