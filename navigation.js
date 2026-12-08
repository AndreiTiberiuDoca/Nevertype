const header = document.querySelector('.site-header');
const sectionLinks = [...header.querySelectorAll('#navigation a[href^="#"], .nav-cta[href^="#"]')];
const pageSections = [...document.querySelectorAll('main > section')];
const navigationSections = new Map(
  pageSections.filter(section => sectionLinks.some(link => link.hash === '#' + section.id))
    .map(section => ['#' + section.id, section])
);
const lastSection = [...navigationSections.values()].at(-1);
let sectionFrame = 0;
let activeMenuId;
let navigationTarget = null;

function markActiveSection(id) {
  if (id === activeMenuId) return;
  activeMenuId = id;
  for (const link of sectionLinks) {
    const active = Boolean(id) && link.hash === '#' + id;
    link.classList.toggle('is-current', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function trackNavigation(hash) {
  const section = navigationSections.get(hash);
  navigationTarget = section ? { section, reached: false } : null;
  if (section) markActiveSection(section.id);
}

function updateActiveSection() {
  sectionFrame = 0;
  header.classList.toggle('is-scrolled', window.scrollY > 0);
  const root = document.documentElement;
  const headerBottom = header.getBoundingClientRect().bottom;
  const pageBottom = Math.max(0, root.scrollHeight - window.innerHeight);
  const scrollPadding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;

  if (navigationTarget) {
    const { section, reached } = navigationTarget;
    const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const position = window.scrollY + section.getBoundingClientRect().top;
    const destination = Math.max(0, Math.min(pageBottom, position - scrollPadding - margin));
    if (Math.abs(window.scrollY - destination) < 4) {
      navigationTarget.reached = true;
      markActiveSection(section.id);
      return;
    }
    if (reached) navigationTarget = null;
  }

  const anchorLine = Math.max(headerBottom, scrollPadding) + 2;
  const current = pageSections.find(section => {
    const rect = section.getBoundingClientRect();
    return rect.top <= anchorLine && rect.bottom > anchorLine;
  });
  const lastRect = lastSection?.getBoundingClientRect();
  const lastAtEnd = lastRect && window.scrollY >= pageBottom - 4
    && lastRect.top < window.innerHeight
    && lastRect.bottom > headerBottom;
  markActiveSection(lastAtEnd ? lastSection.id : current?.id ?? null);
}

function scheduleSectionUpdate() {
  if (!sectionFrame) sectionFrame = requestAnimationFrame(updateActiveSection);
}

window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
window.addEventListener('resize', scheduleSectionUpdate);

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (navigationSections.has(link.hash)) {
    trackNavigation(link.hash);
    scheduleSectionUpdate();
  }
});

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
  if (location.hash === '#demo') document.querySelector('.dictation-scenarios').open = true;
  requestAnimationFrame(() => flow.scrollIntoView({ block: 'start', behavior: 'instant' }));
}

window.addEventListener('hashchange', () => {
  trackNavigation(location.hash);
  showFlowFromHash();
  scheduleSectionUpdate();
});

selectFlowTab(Math.max(0, flowTabFromHash()));
showFlowFromHash();
window.addEventListener('pageshow',scheduleSectionUpdate);
window.addEventListener('load',scheduleSectionUpdate);
new ResizeObserver(scheduleSectionUpdate).observe(document.body);
document.fonts.ready.then(scheduleSectionUpdate);
trackNavigation(location.hash);
scheduleSectionUpdate();

function redirectContactLink() {
  if (location.hash === '#contact') location.replace('demo.html#demo-form');
}

window.addEventListener('hashchange', redirectContactLink);
redirectContactLink();
