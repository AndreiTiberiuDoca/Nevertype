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
  const text = showcase.querySelector('.dictation-text');
  const liveLine = showcase.querySelector('.live-dictation');
  const sourceSentence = text.textContent;
  let sentence = siteText(sourceSentence);
  const wordCount = showcase.querySelector('.preview-word-count');
  const recordingLabels = showcase.querySelectorAll('.preview-recording-state');
  const clocks = showcase.querySelectorAll('.preview-recorder time, .preview-active-recording time');
  let timer;
  let visible = false;
  let finished = false;
  let position = 0;

  function showText(value) {
    text.textContent = value;
    wordCount.textContent = value.trim().split(/\s+/).filter(Boolean).length + ' ' + siteText('cuvinte');
  }

  function showTime(seconds) {
    const stamp = '00:' + String(seconds).padStart(2, '0');
    clocks.forEach(clock => {
      clock.textContent = stamp + (clock.closest('.preview-active-recording') ? ' Min' : '');
      clock.dateTime = 'PT' + seconds + 'S';
    });
  }

  function pause() {
    clearTimeout(timer);
    liveLine.classList.remove('is-typing');
  }

  function finish() {
    finished = true;
    pause();
    showText(sentence);
    showTime(3);
    recordingLabels.forEach(label => { label.textContent = siteText('Dictare încheiată'); });
    showcase.classList.add('is-finished');
  }

  function typeNext() {
    showText(sentence.slice(0, ++position));
    showTime(Math.floor(position / 17));
    if (position === sentence.length) finish();
    else timer = setTimeout(typeNext, 45);
  }

  function updatePlayback() {
    pause();
    if (finished) return;
    if (motionPreference.matches) {
      finish();
      return;
    }
    if (visible && !document.hidden) {
      liveLine.classList.add('is-typing');
      timer = setTimeout(typeNext, position ? 45 : 300);
    }
  }

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !finished && position === 0 && !motionPreference.matches) showText('');
    updatePlayback();
    if (finished) visibilityObserver.disconnect();
  }, {threshold: .15});

  visibilityObserver.observe(showcase);
  document.addEventListener('visibilitychange', updatePlayback);
  document.addEventListener('site:language', () => {
    const translated = siteText(sourceSentence);
    if (translated === sentence) return;
    sentence = translated;
    finish();
  });
  motionPreference.addEventListener('change', () => {
    resetTilt();
    updatePlayback();
  });
}
