(()=>{
const items=[
['Înainte terminam fișele seara, acasă. Acum le închid între consultații. NeverType recunoaște terminologia reumatologică mai bine decât orice am încercat până acum.','IM','Dr. Ioana Mirescu','Reumatologie','−42 min','de documentare pe zi'],
['Folosesc același șablon pentru fiecare control. Dictez observațiile, verific valorile și am scrisoarea pregătită pentru pacient.','AP','Dr. Andrei Pop','Cardiologie','12','scrisori într-o dimineață'],
['Mi-am făcut șabloane pentru consultații, controale și trimiteri. Când deschid fișa, găsesc informațiile în ordinea în care am nevoie de ele.','EC','Dr. Elena Cazan','Medicină de familie','3','șabloane folosite zilnic']];
let index=0;
const q=s=>document.querySelector(s),buttons=[...document.querySelectorAll('.controls button')];
function show(n){
 index=(n+items.length)%items.length;
 ['blockquote','.doctor i','.doctor strong','.doctor small','.result strong','.result span'].forEach((s,i)=>q(s).textContent=items[index][i]);
 buttons.slice(2).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
buttons.forEach((b,i)=>b.onclick=()=>show(i<2?index+2*i-1:i-2));show(0);
document.addEventListener('click',e=>{if(!e.target.closest('.menu-toggle')&&q('#navigation').classList.contains('open'))setMenuOpen(false)});
const gallery=q('.samples');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let timer,step=0;
function cycle(){
 clearInterval(timer);
 if(motion.matches||document.hidden||gallery.getBoundingClientRect().bottom<=0)return;
 timer=setInterval(()=>{step=(step+1)%3;q('.live p').textContent=['TA 135/85 mmHg, AV 72 bpm, ritm sinusal.','Pacientul revine pentru controlul periodic.','Se recomandă monitorizarea tensiunii arteriale.'][step]},4200);
}
new IntersectionObserver(cycle).observe(gallery);motion.addEventListener('change',cycle);document.addEventListener('visibilitychange',cycle);
})();