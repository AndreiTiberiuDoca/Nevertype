(() => {
const section=document.querySelector('.feature-showcase');if(!section)return;
const features=[["transcribe","microphone","Transcriere în timp real","Medicul vorbește natural, iar textul apare în fișă, cu terminologie medicală în limba română.","Înregistrare activă"],["confidence","chart-bar","Scor de încredere per cuvânt","Cuvintele incerte sunt evidențiate, pentru a putea fi verificate în context.","Analiză transcriere"],["correct","cursor-arrow-rays","Corecție cu un click","Apasă pe cuvântul marcat și alege sugestia potrivită pentru document.","Revizuire document"],["editor","squares-2x2","Editor și șabloane","Șabloanele clinicii tale, cu titluri, liste și formatare adaptată documentelor voastre.","Editor · Șablon"],["export","arrow-up-tray","Export și integrare","PDF pentru print, Word pentru editare și o simulare a transferului în sistemul clinicii.","Export document"]];
const tabs=[...section.querySelectorAll('.fs-tab')],panel=section.querySelector('.fs-panel'),windowTitle=section.querySelector('#fs-window-title');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 64rem), (hover: none) and (pointer: coarse)');
let active=0,autoplay=!reduced.matches,hovered=false,visible=false,autoTimer=null,demoTimer=null,exportTimers=[];
const dictation="Pacienta în vârstă de 58 de ani se prezintă pentru dureri articulare la nivelul genunchilor, accentuate dimineața, cu redoare matinală de aproximativ 30 de minute. Se recomandă radiografie bilaterală și reevaluare peste două săptămâni.";
const scores=[["Pacientul",98],["acuză",91],["dispnee",72],["de",99],["efort",96],["și",99],["palpitații",64],["intermitente.",88],["TA",97],["145/90",81],["mmHg,",93],["AV",95],["92",58],["bpm.",90],["Se",99],["inițiază",77],["bisoprolol",41],["2,5",69],["mg.",94]];
const fixes=[{wrong:"jenunchilor",options:["genunchilor","genunchiului","genunchi"]},{wrong:"redoare matinara",options:["redoare matinală","durere matinală"]},{wrong:"metotrexad",options:["metotrexat","metamizol"]}];
const templates={
 "Consultație reumatologie":[["h","Anamneză"],["p","Dureri articulare la nivelul genunchilor, accentuate dimineața."],["h","Examen clinic"],["li","Tumefacție genunchi drept"],["li","Mobilitate limitată, flexie 110°"],["h","Diagnostic"],["b","Gonartroză bilaterală, stadiul II"]],
 "Control cardiologic":[["h","Motivul prezentării"],["p","Control periodic, HTA esențială grad II."],["h","Parametri"],["li","TA 135/85 mmHg"],["li","AV 72 bpm, ritm sinusal"],["h","Recomandări"],["b","Continuă bisoprolol 2,5 mg/zi"]],
 "Scrisoare medicală":[["h","Către medicul de familie"],["p","Vă trimitem pacientul evaluat în data de 12.03.2026."],["h","Concluzii"],["li","Investigații paraclinice în limite normale"],["li","Reevaluare peste 6 luni"],["h","Semnătura"],["b","Prof. dr. Ioana Mirescu"]]
};
let stopped=false,typed=0,threshold=95,corrected={},openFix=0,selectedTemplate=Object.keys(templates)[0],format={bold:true};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function stopTimers(){clearTimeout(autoTimer);autoTimer=null;clearInterval(demoTimer);demoTimer=null;exportTimers.forEach(clearTimeout);exportTimers=[];}
function updateAuto(){
 clearTimeout(autoTimer);autoTimer=null;
 const running=!mobile.matches&&autoplay&&!hovered&&visible&&!document.hidden&&!reduced.matches;
 section.classList.toggle('fs-running',running);section.classList.toggle('fs-auto',autoplay);
 if(running){const progress=tabs[active].querySelector('.fs-progress span');progress.getAnimations().forEach(a=>a.currentTime=0);}
 if(running)autoTimer=setTimeout(()=>select((active+1)%features.length,false),8000);
 const transcribe=!stopped&&active===0&&visible&&!document.hidden&&!reduced.matches&&typed<dictation.length;
 clearInterval(demoTimer);demoTimer=null;if(transcribe)demoTimer=setInterval(()=>{typed=Math.min(typed+1,dictation.length);updateTranscript();if(typed===dictation.length){clearInterval(demoTimer);demoTimer=null;}},32);
}
// Measure the natural text even when its surrounding slot is collapsed.
const list=section.querySelector('.fs-tabs');
const descriptions=tabs.map(tab=>tab.querySelector('.fs-tab-description'));
const picker=section.querySelector('.fs-picker select');
const choiceTitle=section.querySelector('#fs-choice-title');
const choiceText=section.querySelector('#fs-choice-description');
const choiceIcon=section.querySelector('.fs-picker .fs-icon');
features.forEach((f,i)=>picker.add(new Option(f[2],String(i))));
picker.addEventListener('change',()=>select(picker.selectedIndex));
function syncPicker(){
 picker.selectedIndex=active;
 choiceTitle.textContent=features[active][2];
 choiceText.textContent=descriptions[active].textContent;
 choiceIcon.replaceChildren(tabs[active].querySelector('svg').cloneNode(true));
 panel.setAttribute('aria-labelledby',mobile.matches?choiceTitle.id:tabs[active].id);
 panel.setAttribute('role',mobile.matches?'region':'tabpanel');
}
function sizeDescriptions(){
 if(mobile.matches)return;
 const height=Math.ceil(Math.max(...descriptions.map(el=>el.getBoundingClientRect().height)));
 list.style.setProperty('--description-height',height+'px');
 const base=tabs.reduce((sum,tab)=>sum+tab.querySelector('.fs-tab-heading').getBoundingClientRect().height+34,0);
 list.style.setProperty('--tabs-height',(height+base+parseFloat(getComputedStyle(list).rowGap)*(tabs.length-1))+'px');
}
sizeDescriptions();
const descriptionObserver=new ResizeObserver(sizeDescriptions);
[...descriptions,...list.querySelectorAll('.fs-tab-heading')].forEach(el=>descriptionObserver.observe(el));
function select(i,manual=true,focus=false){
 descriptions.forEach((text,n)=>text.setAttribute('aria-hidden',String(n!==i)));
 panel.scrollTop=0;
 if(manual)autoplay=false;stopTimers();active=i;
 tabs.forEach((t,n)=>{t.classList.toggle('is-active',n===i);t.setAttribute('aria-selected',String(n===i));t.tabIndex=n===i?0:-1;});
 syncPicker();windowTitle.textContent=features[i][4];
 typed=reduced.matches?dictation.length:0;corrected={};openFix=0;threshold=95;
 render();

 if(focus)tabs[i].focus({preventScroll:true});updateAuto();
}
tabs.forEach((t,i)=>{
 t.addEventListener('click',()=>select(i));
 t.addEventListener('keydown',e=>{const next={ArrowDown:(i+1)%5,ArrowRight:(i+1)%5,ArrowUp:(i+4)%5,ArrowLeft:(i+4)%5,Home:0,End:4};if(e.key in next){e.preventDefault();select(next[e.key],true,true);}});
});
section.addEventListener('focusin',()=>{autoplay=false;updateAuto();});
const windowEl=section.querySelector('.fs-window');
windowEl.addEventListener('mouseenter',()=>{hovered=true;updateAuto();});windowEl.addEventListener('mouseleave',()=>{hovered=false;updateAuto();});
document.addEventListener('visibilitychange',updateAuto);
reduced.addEventListener('change',()=>{autoplay=!reduced.matches;select(active,false);});
mobile.addEventListener('change',()=>{hovered=false;syncPicker();sizeDescriptions();updateAuto();});
if('IntersectionObserver' in window)new IntersectionObserver(e=>{visible=e[0].intersectionRatio>=.15;updateAuto();},{threshold:.15}).observe(section);else visible=true;
function render(){
 panel.classList.remove('fs-fade');void panel.offsetWidth;panel.classList.add('fs-fade');
 if(active===0)renderTranscribe();if(active===1)renderConfidence();if(active===2)renderCorrection();if(active===3)renderEditor();if(active===4)renderExport();
}
function renderTranscribe(){
 stopped=false;
 const levels=[54,36,76,76,42,42,94,58,100,42,65,100,53,88,30,100,42,65,100,42,59,94,58,100,35,71,94,88,30,88,47,65,47,100,65,100,100,42,94,59,59,100];
 const bars=levels.map((h,i)=>'<i style="--h:'+h+'%;--d:-'+i*97+'ms;--speed:'+(420+i%6*95)+'ms"></i>').join('');
 panel.innerHTML='<div class="fs-demo fs-transcribe"><div class="fs-recorder"><button type="button" class="fs-record-toggle" aria-label="Oprește transcrierea"><svg class="heroicon" data-heroicon="stop" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5.25 7.5A2.25 2.25 0 0 1 7.5 5.25h9a2.25 2.25 0 0 1 2.25 2.25v9a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-9Z"/></svg><svg class="heroicon" data-heroicon="play" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z"/></svg></button><span class="fs-wave" aria-hidden="true">'+bars+'</span><span class="fs-timer">00:00</span></div><div class="fs-overline">Anamneză</div><p class="fs-transcript"><span class="fs-typed"></span><span class="fs-caret" aria-hidden="true"></span></p></div>';
 function restart(){stopped=false;typed=reduced.matches?dictation.length:0;updateTranscript();updateAuto();}
 panel.querySelector('.fs-record-toggle').onclick=()=>{
  if(typed===dictation.length)return restart();
  stopped=!stopped;updateTranscript();updateAuto();
 };
 updateTranscript();
}
function updateTranscript(){
 const node=panel.querySelector('.fs-typed');if(!node)return;node.textContent=dictation.slice(0,typed);
 const timer=panel.querySelector('.fs-timer');
 const time='00:'+String(Math.floor(typed*.032)).padStart(2,'0');
 if(timer.textContent!==time)timer.textContent=time;
 const demo=panel.querySelector('.fs-transcribe'),done=typed>=dictation.length;
 if(typed===0||done||stopped||demo.classList.contains('is-complete')){
  demo.classList.toggle('is-complete',stopped||done);
  demo.querySelector('.fs-record-toggle').setAttribute('aria-label',done?'Pornește din nou transcrierea':stopped?'Continuă transcrierea':'Oprește transcrierea');
  windowTitle.textContent=done?'Transcriere finalizată':stopped?'Transcriere oprită':features[0][4];
 }
}
function renderConfidence(){
 const avg=Math.round(scores.reduce((a,x)=>a+x[1],0)/scores.length);
 panel.innerHTML='<div class="fs-demo"><div class="fs-score-summary"><div><small>Precizie medie</small><strong>'+avg+'%</strong></div><div><small>De verificat</small><strong class="fs-flag-count"></strong></div><div><small>Cuvinte</small><strong>'+scores.length+'</strong></div></div><p class="fs-scored">'+scores.map(([w,s])=>'<button type="button" class="fs-word" data-score="'+s+'" aria-label="'+esc(w)+', '+s+'% încredere">'+esc(w)+'<span class="fs-tooltip" aria-hidden="true">'+s+'% încredere</span></button>').join(' ')+'</p><div class="fs-threshold"><label for="fs-threshold">Prag de evidențiere <output id="fs-threshold-value">95%</output></label><input id="fs-threshold" type="range" min="40" max="99" value="95"><p>Modifică pragul. Apasă sau treci peste un cuvânt pentru a vedea scorul.</p></div></div>';
 panel.querySelector('#fs-threshold').addEventListener('input',e=>{threshold=+e.target.value;applyThreshold();});
 const words=panel.querySelectorAll('.fs-word');
 function reveal(w){
  words.forEach(other=>other.classList.toggle('show-score',other===w));
  const tip=w.querySelector('.fs-tooltip');
  tip.style.marginLeft='0px';
  const box=tip.getBoundingClientRect(),frame=panel.getBoundingClientRect();
  tip.style.marginLeft=Math.max(frame.left+6-box.left,Math.min(0,frame.right-6-box.right))+'px';
 }
 words.forEach(w=>{
  for(const event of ['pointerenter','focus','click'])w.addEventListener(event,()=>reveal(w));
  for(const event of ['pointerleave','blur'])w.addEventListener(event,()=>w.classList.remove('show-score'));
  w.addEventListener('keydown',e=>{if(e.key==='Escape')w.classList.remove('show-score')});
 });
 applyThreshold();
}
function applyThreshold(){panel.querySelector('.show-score')?.classList.remove('show-score');panel.querySelector('.fs-flag-count').textContent=scores.filter(x=>x[1]<threshold).length;panel.querySelector('#fs-threshold-value').textContent=threshold+'%';panel.querySelectorAll('.fs-word').forEach(w=>{const s=+w.dataset.score;w.classList.toggle('is-flagged',s<threshold);w.style.setProperty('--tone',s>=85?'#34c759':s>=65?'#ff9f0a':'#ff3b30');});}
function fixWord(i){
 if(corrected[i])return '<span class="fs-fixed">'+esc(corrected[i])+'</span>';
 return '<span class="fs-fix"><button type="button" class="fs-error" data-fix="'+i+'" aria-expanded="'+(openFix===i)+'">'+esc(fixes[i].wrong)+'</button>'+(openFix===i?'<span class="fs-suggestions"><span>Sugestii AI</span>'+fixes[i].options.map((o,k)=>'<button type="button" data-option="'+i+':'+k+'">'+esc(o)+(k===0?'<small>94%</small>':'')+'</button>').join('')+'</span>':'')+'</span>';
}
function fitPopup(){
 const popup=panel.querySelector('.fs-suggestions');if(!popup)return;
 popup.style.transform='none';const box=popup.getBoundingClientRect(),frame=panel.getBoundingClientRect();
 popup.style.transform='translateX('+Math.max(frame.left+8-box.left,Math.min(0,frame.right-8-box.right))+'px)';
}
window.addEventListener('resize',fitPopup);
function renderCorrection(){
 const count=Object.keys(corrected).length;requestAnimationFrame(fitPopup);
 panel.innerHTML='<div class="fs-demo"><div class="fs-overline">Motivul prezentării</div><p class="fs-correction">Dureri cronice la nivelul '+fixWord(0)+', cu '+fixWord(1)+' de aproximativ 30 de minute. Pacienta urmează tratament cu '+fixWord(2)+' 15 mg/săptămână.</p><div class="fs-correction-bottom"><span role="status">'+(count===3?'<svg class="heroicon" data-heroicon="check-circle" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg> Document verificat':'Corectate <strong>'+count+'</strong> din 3. Apasă pe cuvintele roșii.')+'</span><button type="button" class="fs-text-button" data-reset>Resetează</button></div></div>';
 panel.querySelectorAll('[data-fix]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.fix;openFix=openFix===i?null:i;renderCorrection();panel.querySelector('[data-fix="'+i+'"]')?.focus();}));
 panel.querySelectorAll('[data-option]').forEach(b=>b.addEventListener('click',()=>{const [i,k]=b.dataset.option.split(':').map(Number);corrected[i]=fixes[i].options[k];openFix=fixes.findIndex((_,j)=>!corrected[j]);renderCorrection();panel.querySelector(openFix>=0?'[data-fix="'+openFix+'"]':'[data-reset]')?.focus();}));
 panel.querySelector('[data-reset]').addEventListener('click',()=>{corrected={};openFix=0;renderCorrection();panel.querySelector('[data-fix="0"]')?.focus();});
}
const toolGroups=[
 [
  ['h1','Titlu 1','<svg class="heroicon" data-heroicon="h1" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.243 4.493v7.5m0 0v7.502m0-7.501h10.5m0-7.5v7.5m0 0v7.501m4.501-8.627 2.25-1.5v10.126m0 0h-2.25m2.25 0h2.25"/></svg>'],
  ['h2','Titlu 2','<svg class="heroicon" data-heroicon="h2" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21.75 19.5H16.5v-1.609a2.25 2.25 0 0 1 1.244-2.012l2.89-1.445c.651-.326 1.116-.955 1.116-1.683 0-.498-.04-.987-.118-1.463-.135-.825-.835-1.422-1.668-1.489a15.202 15.202 0 0 0-3.464.12M2.243 4.492v7.5m0 0v7.502m0-7.501h10.5m0-7.5v7.5m0 0v7.501"/></svg>']
 ],
 [
  ['bold','Aldin','<svg class="heroicon" data-heroicon="bold" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.75 3.744h-.753v8.25h7.125a4.125 4.125 0 0 0 0-8.25H6.75Zm0 0v.38m0 16.122h6.747a4.5 4.5 0 0 0 0-9.001h-7.5v9h.753Zm0 0v-.37m0-15.751h6a3.75 3.75 0 1 1 0 7.5h-6m0-7.5v7.5m0 0v8.25m0-8.25h6.375a4.125 4.125 0 0 1 0 8.25H6.75m.747-15.38h4.875a3.375 3.375 0 0 1 0 6.75H7.497v-6.75Zm0 7.5h5.25a3.75 3.75 0 0 1 0 7.5h-5.25v-7.5Z"/></svg>'],
  ['italic','Cursiv','<svg class="heroicon" data-heroicon="italic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5.248 20.246H9.05m0 0h3.696m-3.696 0 5.893-16.502m0 0h-3.697m3.697 0h3.803"/></svg>'],
  ['underline','Subliniere','<svg class="heroicon" data-heroicon="underline" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M17.995 3.744v7.5a6 6 0 1 1-12 0v-7.5m-2.25 16.502h16.5"/></svg>'],
  ['strike','Tăiere cu o linie','<svg class="heroicon" data-heroicon="strikethrough" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 12a8.912 8.912 0 0 1-.318-.079c-1.585-.424-2.904-1.247-3.76-2.236-.873-1.009-1.265-2.19-.968-3.301.59-2.2 3.663-3.29 6.863-2.432A8.186 8.186 0 0 1 16.5 5.21M6.42 17.81c.857.99 2.176 1.812 3.761 2.237 3.2.858 6.274-.23 6.863-2.431.233-.868.044-1.779-.465-2.617M3.75 12h16.5"/></svg>'],
  ['code','Cod','<svg class="heroicon" data-heroicon="code-bracket" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5"/></svg>']
 ],
 [
  ['list','Listă cu marcatori','<svg class="heroicon" data-heroicon="list-bullet" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/></svg>'],
  ['number','Listă numerotată','<svg class="heroicon" data-heroicon="numbered-list" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8.242 5.992h12m-12 6.003H20.24m-12 5.999h12M4.117 7.495v-3.75H2.99m1.125 3.75H2.99m1.125 0H5.24m-1.92 2.577a1.125 1.125 0 1 1 1.591 1.59l-1.83 1.83h2.16M2.99 15.745h1.125a1.125 1.125 0 0 1 0 2.25H3.74m0-.002h.375a1.125 1.125 0 0 1 0 2.25H2.99"/></svg>'],
  ['mention','Menționează medicul','<svg class="heroicon" data-heroicon="at-symbol" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Zm0 0c0 1.657 1.007 3 2.25 3S21 13.657 21 12a9 9 0 1 0-2.636 6.364M16.5 12V8.25"/></svg>']
 ]
];
function renderEditor(){
 const toolbar=toolGroups.map(group=>'<div class="fs-tool-group">'+group.map(([key,label,svg])=>
  '<button type="button" data-format="'+key+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+Boolean(format[key])+'">'+svg+'</button>'
 ).join('')+'</div>').join('');
 panel.innerHTML='<div class="fs-demo"><div class="fs-template-list" aria-label="Șabloane">'+Object.keys(templates).map((t,i)=>'<button type="button" data-template="'+i+'" aria-pressed="'+(t===selectedTemplate)+'">'+esc(t)+'</button>').join('')+'</div><div class="fs-editor"><div class="fs-editor-tools" role="group" aria-label="Formatare">'+toolbar+'</div><div class="fs-editor-content"></div></div></div>';
 panel.querySelectorAll('[data-template]').forEach(b=>b.addEventListener('click',()=>{selectedTemplate=Object.keys(templates)[+b.dataset.template];panel.querySelectorAll('[data-template]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateEditor();}));

 const box=panel.querySelector('.fs-editor-content');
 const buttons=[...panel.querySelectorAll('[data-format]')];
 function updateEditor(){
  for(const b of buttons)b.setAttribute('aria-pressed',String(!!format[b.dataset.format]));
  let num=0;
  box.className='fs-editor-content'+(format.italic?' is-italic':'')+(format.h1?' large-headings':format.h2?' medium-headings':'');
  box.innerHTML=templates[selectedTemplate].map(([t,s])=>{
   if(t==='h')return '<h3>'+esc(s)+'</h3>';
   if(t==='li')return '<p class="fs-list-line"><span>'+(format.list?'•':format.number?++num+'.':'–')+'</span>'+esc(s)+'</p>';
   if(t!=='b')return '<p>'+esc(s)+'</p>';
   let line=esc(s);
   if(format.underline)line='<u>'+line+'</u>';
   if(format.strike)line='<s>'+line+'</s>';
   if(format.code)line='<code>'+line+'</code>';
   return '<p class="'+(format.bold?'is-bold':'')+'">'+line+(format.mention?' <span class="fs-mention">@medic</span>':'')+'</p>';
  }).join('');
 }
 buttons.forEach(b=>b.onclick=()=>{
  const key=b.dataset.format;
  const other={h1:'h2',h2:'h1',list:'number',number:'list'}[key];
  if(other)format[other]=false;
  format[key]=!format[key];
  updateEditor();
 });
 updateEditor();
}
function xmlEscape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))}
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let b=0;b<8;b++)crc=(crc>>>1)^(crc&1?0xedb88320:0)}return(crc^0xffffffff)>>>0}
function zipStored(files){const chunks=[],central=[];let offset=0,centralSize=0;const enc=new TextEncoder();for(const[name,content]of Object.entries(files)){const n=enc.encode(name),data=enc.encode(content),crc=crc32(data),header=new Uint8Array(30+n.length),v=new DataView(header.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);header.set(n,30);chunks.push(header,data);const c=new Uint8Array(46+n.length),d=new DataView(c.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,n.length,true);d.setUint32(42,offset,true);c.set(n,46);central.push(c);centralSize+=c.length;offset+=header.length+data.length}const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,central.length,true);v.setUint16(10,central.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);return new Blob([...chunks,...central,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
function createDocx(data){const para=(s,bold=false)=>'<w:p><w:r><w:rPr>'+(bold?'<w:b/>':'')+'<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">'+xmlEscape(s)+'</w:t></w:r></w:p>',body=para(data.title,true)+para(siteText('Exemplu fictiv NeverType — fără date de pacient'))+data.sections.map(([h,b])=>(h?para(h,true):'')+para(b)).join('');return zipStored({'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>'})}

const exportData=()=>({title:'Fișă de consultație',sections:[['Anamneză',dictation],['Semnătura','Prof. dr. Ioana Mirescu · Reumatologie']]});
function renderExport(){
 panel.innerHTML='<div class="fs-demo"><div class="fs-export-stack"><div class="fs-export-sheet"><div class="fs-export-sheet-heading"><strong>Fișă de consultație</strong><span>Verificat</span></div>'+[92,100,76,0,60,88,70].map(w=>w?'<i style="width:'+w+'%"></i>':'<br>').join('')+'<p>Prof. dr. Ioana Mirescu · Reumatologie</p></div></div><div class="fs-export-targets">'+[['pdf','PDF','Gata de printat'],['docx','Word','DOCX editabil'],['his','Simulează HIS','Fișa pacientului']].map(([k,l,s])=>'<button type="button" data-export="'+k+'"><span class="fs-export-icon" aria-hidden="true">'+({pdf:'<svg class="heroicon" data-heroicon="printer" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z"/></svg>',docx:'<svg class="heroicon" data-heroicon="document-arrow-down" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/></svg>',his:'<svg class="heroicon" data-heroicon="arrow-up-tray" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"/></svg>'})[k]+'</span><strong>'+l+'</strong><small>'+s+'</small></button>').join('')+'</div><p class="fs-export-status" role="status">Exemplu fictiv. Transferul HIS este doar o simulare.</p></div>';
 panel.querySelectorAll('[data-export]').forEach(b=>b.addEventListener('click',()=>runExport(b)));
}
function runExport(button){
 const k=button.dataset.export,status=panel.querySelector('.fs-export-status'),data=exportData();
 try{
 if(k==='docx'){const url=URL.createObjectURL(createDocx(data)),a=document.createElement('a');a.href=url;a.download='nevertype-exemplu.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent='Documentul DOCX a fost pregătit pentru descărcare.';}
 if(k==='pdf'){const win=window.open('','_blank');if(!win){status.textContent='Permite deschiderea ferestrei pentru salvare PDF.';return;}win.document.write('<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>NeverType — document exemplu</title><style>body{font:16px Arial;line-height:1.7;max-width:700px;margin:40px auto;padding:24px;color:#08152b}h1{font-size:28px}h2{font-size:20px}@media print{aside{display:none}@page{size:A4;margin:25mm}}</style></head><body><aside><button onclick="window.print()">Tipărește / Salvează PDF</button><p>Exemplu fictiv · Fără date de pacient</p></aside><h1>'+esc(data.title)+'</h1>'+data.sections.map(([h,p])=>'<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>').join('')+'</body></html>');win.document.close();status.textContent='Documentul este deschis. Folosește „Salvează ca PDF” în fereastra de tipărire.';}
 if(k==='his'){button.disabled=true;button.querySelector('small').textContent='Se simulează…';status.textContent='Simulare de transfer către fișa pacientului…';exportTimers.push(setTimeout(()=>{if(!button.isConnected)return;button.disabled=false;button.classList.add('is-done');button.querySelector('small').textContent='Simulare finalizată';status.textContent='Simulare finalizată. Nu au fost trimise date unui sistem extern.';},1300));return;}
 button.classList.add('is-done');button.querySelector('small').textContent=k==='pdf'?'Document deschis':'Fișier pregătit';
 }catch{status.textContent='Operațiunea nu a reușit. Încearcă din nou.';}
}
function followHash(){
 const aliases={'#dictare':0,'#demo':0,'#functionalitati':0,'#features':0,'#revizuire':2,'#export':4};
 if(Object.hasOwn(aliases,location.hash)){select(aliases[location.hash],true);requestAnimationFrame(()=>section.scrollIntoView({block:'start'}));}
}
window.addEventListener('hashchange',followHash);select(0,false);followHash();
})();
