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
const flow = document.getElementById('cum');
const tablist = flow.querySelector('.flow-links');
const tabs = [...tablist.querySelectorAll('a')];
const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

tablist.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.id = 'flow-tab-' + panel.id;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
});

function selectFlowTab(index, { focus = false, updateHash = false } = {}) {
  tabs.forEach((tab, position) => {
    const active = position === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[position].hidden = !active;
  });
  const activeTab = tabs[index];
  if (focus) activeTab.focus({ preventScroll: true });
  if (updateHash && location.hash !== activeTab.hash) {
    history.replaceState(history.state, '', activeTab.hash);
  }
  scheduleSectionUpdate();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectFlowTab(index, { focus: true, updateHash: true });
  });

  tab.addEventListener('keydown', event => {
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
      ' ': index,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    selectFlowTab(destinations[event.key], { focus: true, updateHash: true });
  });
});

function flowTabFromHash() {
  const aliases = { '#demo': '#dictare', '#functionalitati': '#dictare' };
  const hash = aliases[location.hash] ?? location.hash;
  return tabs.findIndex(tab => tab.hash === hash);
}

function showFlowFromHash() {
  const index = flowTabFromHash();
  if (index < 0) return;
  selectFlowTab(index);
  const template = document.getElementById('functionalitati');
  if (location.hash === '#functionalitati') template.open = true;
  const target = location.hash === '#functionalitati' ? template : flow;
  requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
}

window.addEventListener('hashchange', () => {
  showFlowFromHash();
  scheduleSectionUpdate();
});

selectFlowTab(Math.max(0, flowTabFromHash()));
showFlowFromHash();
window.addEventListener('pageshow',scheduleSectionUpdate);
window.addEventListener('load',scheduleSectionUpdate);
new ResizeObserver(scheduleSectionUpdate).observe(document.querySelector('main'));
document.fonts.ready.then(scheduleSectionUpdate);
for(const link of sectionLinks)link.addEventListener('click',()=>markActiveSection(link.hash.slice(1)));
updateActiveSection();
