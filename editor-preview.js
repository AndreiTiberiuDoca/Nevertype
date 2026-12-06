const productDialog=document.querySelector('#product-dialog');
document.querySelector('.preview-enlarge')?.addEventListener('click',()=>productDialog.showModal());
document.querySelector('.product-dialog-close').addEventListener('click',()=>productDialog.close());
productDialog.addEventListener('click',event=>{if(event.target!==productDialog)return;const box=productDialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)productDialog.close()});
const rootSize=()=>parseFloat(getComputedStyle(document.documentElement).fontSize);
function updateViewportUnits(){const root=rootSize();document.documentElement.style.setProperty('--viewport-width-unit',innerWidth/100/root+'rem');document.documentElement.style.setProperty('--viewport-height-unit',innerHeight/100/root+'rem')}
updateViewportUnits();window.addEventListener('resize',updateViewportUnits);
const previewResize=new ResizeObserver(entries=>{for(const entry of entries){entry.target.style.setProperty('--preview-scale',entry.contentRect.width/1120);entry.target.style.setProperty('--preview-unit',entry.contentRect.width/100/rootSize()+'rem')}});
document.querySelectorAll('.product-visual').forEach(preview=>previewResize.observe(preview));
