const productDialog=document.querySelector('#product-dialog');
document.querySelector('.preview-enlarge')?.addEventListener('click',()=>productDialog.showModal());
document.querySelector('.product-dialog-close').addEventListener('click',()=>productDialog.close());
productDialog.addEventListener('click',event=>{if(event.target!==productDialog)return;const box=productDialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)productDialog.close()});
const rootSize=()=>parseFloat(getComputedStyle(document.documentElement).fontSize);
function updateViewportUnits(){const root=rootSize();document.documentElement.style.setProperty('--viewport-width-unit',innerWidth/100/root+'rem');document.documentElement.style.setProperty('--viewport-height-unit',innerHeight/100/root+'rem')}
updateViewportUnits();window.addEventListener('resize',updateViewportUnits);
const previewResize=new ResizeObserver(entries=>{for(const entry of entries){entry.target.style.setProperty('--preview-scale',entry.contentRect.width/1120);entry.target.style.setProperty('--preview-unit',entry.contentRect.width/100/rootSize()+'rem')}});
document.querySelectorAll('.product-visual').forEach(preview=>previewResize.observe(preview));

const showcase=document.querySelector('.native-showcase');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
if(showcase){
  let frameRequest;
  const resetTilt=()=>{cancelAnimationFrame(frameRequest);showcase.style.setProperty('--tilt-x','0deg');showcase.style.setProperty('--tilt-y','0deg');showcase.style.setProperty('--float-x','0rem');showcase.style.setProperty('--float-y','0rem')};
  showcase.addEventListener('pointermove',event=>{
    if(motionPreference.matches||event.pointerType==='touch')return;
    cancelAnimationFrame(frameRequest);
    frameRequest=requestAnimationFrame(()=>{const box=showcase.getBoundingClientRect();const x=Math.max(-1,Math.min(1,(event.clientX-box.left)/box.width*2-1));const y=Math.max(-1,Math.min(1,(event.clientY-box.top)/box.height*2-1));showcase.style.setProperty('--tilt-x',`${-y*3}deg`);showcase.style.setProperty('--tilt-y',`${x*4}deg`);showcase.style.setProperty('--float-x',`${x*.5625}rem`);showcase.style.setProperty('--float-y',`${y*.4375}rem`)});
  });
  showcase.addEventListener('pointerleave',resetTilt);
  const text=showcase.querySelector('.dictation-text');
  const liveLine=showcase.querySelector('.live-dictation');
  const phrases=['Pacientul se prezintă pentru o consultație de control. Starea generală este bună, fără modificări semnificative.'];
  const wordCount=showcase.querySelector('.preview-word-count');
  let timer,visible=false,phrase=0,position=0;
  let recordingTimer,recordingSeconds=0;
  const recordingClocks=showcase.querySelectorAll('.preview-recorder time,.preview-active-recording time');
  function renderRecordingTime(){const stamp=`00:${String(recordingSeconds).padStart(2,'0')}`;recordingClocks.forEach(clock=>{clock.textContent=stamp+(clock.closest('.preview-active-recording')?' Min':'');clock.dateTime=`PT${recordingSeconds}S`})}
  function stopRecordingClock(){clearInterval(recordingTimer)}
  function startRecordingClock(){stopRecordingClock();recordingSeconds=0;renderRecordingTime();if(!motionPreference.matches)recordingTimer=setInterval(()=>{if(!visible||document.hidden)return;recordingSeconds=(recordingSeconds+1)%11;renderRecordingTime()},1000)}
  function stopTyping(){clearTimeout(timer);liveLine.classList.remove('is-typing')}
  function typeNext(){
    if(!visible||document.hidden||motionPreference.matches){stopTyping();return}
    liveLine.classList.add('is-typing');
    text.textContent=phrases[phrase].slice(0,++position);
    wordCount.textContent=`${text.textContent.trim().split(/\s+/).filter(Boolean).length} cuvinte`;
    if(position<phrases[phrase].length){timer=setTimeout(typeNext,48+Math.random()*35)}
    else{liveLine.classList.remove('is-typing');timer=setTimeout(()=>{text.textContent='';wordCount.textContent='0 cuvinte';phrase=0;position=0;timer=setTimeout(typeNext,1100)},6500)}
  }
  function resumeTyping(){stopTyping();stopRecordingClock();if(visible&&!document.hidden){startRecordingClock();if(!motionPreference.matches){text.textContent='';wordCount.textContent='0 cuvinte';position=0;timer=setTimeout(typeNext,1100)}else{text.textContent=phrases[0];wordCount.textContent=`${phrases[0].split(/\s+/).length} cuvinte`}}}
  const visibilityObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)resumeTyping();else{stopTyping();stopRecordingClock()}},{threshold:.15});
  visibilityObserver.observe(showcase);
  document.addEventListener('visibilitychange',resumeTyping);
  motionPreference.addEventListener('change',()=>{resetTilt();resumeTyping()});
}
