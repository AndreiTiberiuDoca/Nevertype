const sectionMenu=document.querySelector('#navigation');
const sectionLinks=[...sectionMenu.querySelectorAll('a[href^="#"]')];
const header=document.querySelector('.site-header');
const pageSections=[...document.querySelectorAll('main>section')];
let sectionFrame=0,activeMenuId;
function markActiveSection(id){
  if(id===activeMenuId)return;
  activeMenuId=id;
  for(const link of sectionLinks){const active=link.hash===`#${id}`;link.classList.toggle('is-current',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}
}
function updateActiveSection(){
  sectionFrame=0;
  const anchorLine=header.getBoundingClientRect().bottom+parseFloat(getComputedStyle(document.documentElement).fontSize)*1.5;
  let current;
  for(const section of pageSections){const rect=section.getBoundingClientRect();if(rect.top<=anchorLine&&rect.bottom>anchorLine){current=section;break}}
  // The last section can be too short to reach the header at maximum scroll.
  const contact=pageSections.find(section=>section.id==='contact');
  if(contact){
    const rect=contact.getBoundingClientRect();
    const nearPageEnd=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-parseFloat(getComputedStyle(document.documentElement).fontSize)*2;
    const contactInView=rect.top<window.innerHeight&&rect.bottom>header.getBoundingClientRect().bottom;
    if(contactInView&&(nearPageEnd||rect.top<=Math.max(anchorLine,window.innerHeight*.45)))current=contact;
  }
  markActiveSection(current?.id||null);
}
function scheduleSectionUpdate(){if(!sectionFrame)sectionFrame=requestAnimationFrame(updateActiveSection)}
window.addEventListener('scroll',scheduleSectionUpdate,{passive:true});
window.addEventListener('resize',scheduleSectionUpdate);
function openTemplateFromHash() {
  if (location.hash === '#functionalitati') {
    const template = document.getElementById('functionalitati');
    template.open = true;
    requestAnimationFrame(() => template.scrollIntoView());
  }
}
window.addEventListener('hashchange', () => {
  openTemplateFromHash();
  scheduleSectionUpdate();
});
openTemplateFromHash();
window.addEventListener('pageshow',scheduleSectionUpdate);
window.addEventListener('load',scheduleSectionUpdate);
new ResizeObserver(scheduleSectionUpdate).observe(document.querySelector('main'));
document.fonts.ready.then(scheduleSectionUpdate);
for(const link of sectionLinks)link.addEventListener('click',()=>markActiveSection(link.hash.slice(1)));
updateActiveSection();
