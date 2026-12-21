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

const mobileToggle = header.querySelector('.menu-toggle');
let scrollAnchor = window.scrollY;

function revealHeader() {
  scrollAnchor = Math.max(0, window.scrollY);
  header.classList.remove('nav-hidden');
}

function syncHeader(pageBottom) {
  // Ignore elastic overscroll and small changes in scroll direction.
  const y = Math.max(0, Math.min(window.scrollY, pageBottom));
  if (y <= 96 || mobileToggle?.getAttribute('aria-expanded') === 'true' ||
      header.querySelector(':focus-visible')) {
    scrollAnchor = y;
    header.classList.remove('nav-hidden');
    return;
  }
  if (header.classList.contains('nav-hidden')) {
    scrollAnchor = Math.max(scrollAnchor, y);
    if (scrollAnchor - y >= 8) revealHeader();
  } else {
    scrollAnchor = Math.min(scrollAnchor, y);
    if (y - scrollAnchor >= 24) {
      header.classList.add('nav-hidden');
      scrollAnchor = y;
    }
  }
}

header.addEventListener('focusin', revealHeader);
window.addEventListener('pageshow', revealHeader);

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

  syncHeader(pageBottom);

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

window.addEventListener('hashchange', () => { trackNavigation(location.hash); scheduleSectionUpdate(); });
window.addEventListener('pageshow',scheduleSectionUpdate);
window.addEventListener('load',scheduleSectionUpdate);
new ResizeObserver(scheduleSectionUpdate).observe(document.body);
document.fonts.ready.then(scheduleSectionUpdate);
trackNavigation(location.hash);
scheduleSectionUpdate();

