const productDialog=document.querySelector('#product-dialog');
document.querySelector('.preview-enlarge')?.addEventListener('click',()=>productDialog.showModal());
document.querySelector('.product-dialog-close').addEventListener('click',()=>productDialog.close());
productDialog.addEventListener('click',event=>{if(event.target!==productDialog)return;const box=productDialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)productDialog.close()});
const rootSize=()=>parseFloat(getComputedStyle(document.documentElement).fontSize);
function updateViewportUnits(){const root=rootSize();document.documentElement.style.setProperty('--viewport-width-unit',innerWidth/100/root+'rem');document.documentElement.style.setProperty('--viewport-height-unit',innerHeight/100/root+'rem')}
updateViewportUnits();window.addEventListener('resize',updateViewportUnits);
const previewResize=new ResizeObserver(entries=>{for(const entry of entries){entry.target.style.setProperty('--preview-scale',entry.contentRect.width/1120);entry.target.style.setProperty('--preview-unit',entry.contentRect.width/100/rootSize()+'rem')}});
document.querySelectorAll('.product-visual').forEach(preview=>previewResize.observe(preview));

const heroPreview = document.querySelector('.hero-app-preview');
const transcript = [...heroPreview.querySelectorAll('[data-hero-transcript]')]
  .map(element => ({ element, source: element.textContent }));
const recordingClocks = heroPreview.querySelectorAll('[data-hero-clock]');
const recordingLabels = heroPreview.querySelectorAll('[data-hero-recording-label]');
const heroWordCount = heroPreview.querySelector('[data-hero-word-count]');
const replay = heroPreview.querySelector('[data-hero-replay]');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const animatedWordLimit = 18;
const msPerWord = 250;
let words = [];
let timer;
let hasPlayed = false;

function renderTranscript() {
  words = transcript.flatMap(({ element, source }) => {
    const parts = siteText(source).split(/(\s+)/);
    const wordElements = [];
    element.replaceChildren(...parts.map(part => {
      if (/^\s*$/.test(part)) return document.createTextNode(part);
      const word = document.createElement('span');
      word.className = 'hero-transcript-word';
      word.textContent = part;
      wordElements.push(word);
      return word;
    }));
    return wordElements;
  });
}

function updateRecording(count, active) {
  const seconds = Math.floor(Math.min(count, animatedWordLimit) * msPerWord / 1000);
  const stamp = '00:' + String(seconds).padStart(2, '0');
  for (const clock of recordingClocks) {
    clock.textContent = stamp;
    clock.dateTime = 'PT' + seconds + 'S';
  }
  for (const label of recordingLabels) {
    label.textContent = siteText(active ? 'Înregistrare în curs...' : 'Dictare încheiată');
  }
  heroWordCount.textContent = count + ' ' + siteText('cuvinte');
  heroPreview.classList.toggle('is-recording', active);
}

function showCompletedTranscript() {
  clearInterval(timer);
  renderTranscript();
  updateRecording(words.length, false);
}

function simulateDictation() {
  hasPlayed = true;
  showCompletedTranscript();
  if (motionPreference.matches) return;
  for (const word of words) word.classList.add('is-pending');
  const lastAnimatedWord = Math.min(animatedWordLimit, words.length);
  let count = 0;
  updateRecording(count, true);
  timer = setInterval(() => {
    words[count].classList.remove('is-pending');
    count++;
    if (count < lastAnimatedWord) {
      updateRecording(count, true);
      return;
    }
    clearInterval(timer);
    for (const word of words.slice(count)) word.classList.remove('is-pending');
    updateRecording(words.length, false);
  }, msPerWord);
}

showCompletedTranscript();
replay.hidden = motionPreference.matches;
replay.addEventListener('click', simulateDictation);
motionPreference.addEventListener('change', () => {
  replay.hidden = motionPreference.matches;
  if (motionPreference.matches) showCompletedTranscript();
});
document.addEventListener('site:language', () => showCompletedTranscript());
const heroObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  heroObserver.disconnect();
  if (!hasPlayed && !motionPreference.matches) simulateDictation();
});
heroObserver.observe(heroPreview);
