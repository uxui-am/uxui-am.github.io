const projectMenu = document.querySelector('.case-project-menu');
const projectPanel = document.querySelector('.case-project-panel');
const contactLink = document.querySelector('.case-contact-link');
const contactSection = document.getElementById('contact');
const homepage = new URL('../', location.href);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let loadingProjects;
let scrollFrame;

async function loadProjects() {
  const response = await fetch(homepage);
  if (!response.ok) throw new Error('Latest projects unavailable');
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const projects = page.querySelector('#work .cases');
  if (!projects) throw new Error('Latest projects missing');
  projects.querySelectorAll('.case--extra, .case--soon').forEach(card => card.remove());
  projects.querySelectorAll('[src], [poster], [href]').forEach(element => {
    for (const name of ['src', 'poster', 'href']) {
      const value = element.getAttribute(name);
      if (!value) continue;
      const cardId = element.closest('article')?.id;
      element.setAttribute(name, new URL(value === '#' ? (cardId ? '#' + cardId : '#work') : value, homepage));
    }
  });
  // The menu uses the wider original; the animated homepage cover stays untouched.
  // The menu's three-column cards need a natural wrap, without the homepage's forced line breaks.
  const qvMenuTitle = projects.querySelector('.qv-title-extension')?.closest('.case__tl');
  if (qvMenuTitle) {
    qvMenuTitle.querySelectorAll('br').forEach(br => br.replaceWith(' '));
    qvMenuTitle.textContent = qvMenuTitle.textContent.replace(/ {2,}/g, ' ').replace(/\band\s+/i, 'and\u00a0');
  }
  const qvMenuCover = projects.querySelector('.qv__art > img:first-child');
  if (qvMenuCover) {
    qvMenuCover.src = new URL('img/qvocab-menu-laptop.webp?v=2', homepage);
    qvMenuCover.width = 1859;
    qvMenuCover.height = 846;
  }
  projects.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
  // Home cards carry the homepage reveal attribute; on case pages `.reveal-on [data-r]` keeps them at opacity 0.
  projects.querySelectorAll('[data-r]').forEach(element => element.removeAttribute('data-r'));
  // Mark the case the visitor is on (system status: you are here).
  const pageKey = location.pathname.includes('/qvocab') ? 'qvocab' : location.pathname.includes('/breeze') ? 'breeze' : '';
  projects.querySelectorAll('article').forEach(card => {
    const title = (card.querySelector('.case__tl, .case__t')?.textContent || '').trim().toLowerCase();
    if (pageKey && title.startsWith(pageKey)) {
      card.classList.add('is-current');
      card.insertAdjacentHTML('afterbegin', '<span class="cpm-here">Current case <span aria-hidden="true">&#8595;</span></span>');
    }
  });
  const foot = document.createElement('div');
  foot.className = 'cpm-foot';
  foot.innerHTML = '<span class="cpm-soon-note">More projects coming soon</span>';
  projectPanel.replaceChildren(closeButton, projects, foot);
}

// Close button, page scrim, outside click / Esc (big menu behaves like a modal dropdown).
const closeButton = document.createElement('button');
closeButton.type = 'button';
closeButton.className = 'cpm-close';
closeButton.setAttribute('aria-label', 'Close projects');
closeButton.innerHTML = '<i></i><i></i>';
closeButton.addEventListener('click', event => {
  event.preventDefault();
  closeMenu(true);
});
projectPanel.prepend(closeButton);
const scrim = document.createElement('div');
scrim.className = 'cpm-scrim';
scrim.setAttribute('aria-hidden', 'true');
document.body.appendChild(scrim);
scrim.addEventListener('click', () => closeMenu());

// One smooth motion: fade + small slide in on open, quicker fade out on close.
const summary = projectMenu.querySelector('summary');
if (!summary.querySelector('.case-tool-arrow')) summary.insertAdjacentHTML('beforeend', ' <span class="case-tool-arrow cpm-arrow" aria-hidden="true"><span class="case-nav-arrow-glyph">&#8595;</span></span>');
let closeTimer;
function closeMenu(returnFocus) {
  if (!projectMenu.open || document.documentElement.classList.contains('cpm-closing')) return;
  const done = () => {
    document.documentElement.classList.remove('cpm-closing');
    projectMenu.open = false;
    if (returnFocus) summary.focus();
  };
  if (reducedMotion.matches) { done(); return; }
  document.documentElement.classList.add('cpm-closing');
  clearTimeout(closeTimer);
  closeTimer = setTimeout(done, 160);
}
summary.addEventListener('click', event => {
  if (projectMenu.open) { event.preventDefault(); closeMenu(); }
});
function measureProjectMenu() {
  // The body width excludes any reserved scrollbar gutter, even with scroll locked.
  document.documentElement.style.setProperty('--cpm-page-width', document.body.getBoundingClientRect().width + 'px');
  document.documentElement.style.setProperty('--cpm-screen-width', window.innerWidth + 'px');
}
window.addEventListener('resize', () => { if (projectMenu.open) measureProjectMenu(); });
projectMenu.addEventListener('toggle', () => {
  if (projectMenu.open) measureProjectMenu();
  document.documentElement.classList.toggle('cpm-open', projectMenu.open);
  // Variant B: the panel fills the screen below the menu bar.
  if (projectMenu.open) requestAnimationFrame(() => {
    projectPanel.style.setProperty('--cpm-top', Math.max(0, Math.round(projectPanel.getBoundingClientRect().top)) + 'px');
  });
});

function syncVideos() {
  projectPanel.querySelectorAll('video').forEach(video => {
    if (projectMenu.open && !reducedMotion.matches) {
      video.muted = true;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  });
}

projectMenu.addEventListener('toggle', () => {
  if (projectMenu.open && !loadingProjects) {
    loadingProjects = loadProjects().then(syncVideos).catch(() => { loadingProjects = null; });
  }
  syncVideos();
});

document.addEventListener('click', event => {
  if (!projectMenu.contains(event.target)) closeMenu();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && projectMenu.open) {
    closeMenu(true);
  }
});

contactLink.addEventListener('click', event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  projectMenu.open = false;
  cancelAnimationFrame(scrollFrame);
  if (location.hash !== '#contact') history.pushState(null, '', '#contact');
  const start = scrollY;
  const target = start + contactSection.getBoundingClientRect().top;
  if (reducedMotion.matches) {
    scrollTo({top: target, behavior: 'instant'});
    return;
  }
  const started = performance.now();
  function glide(now) {
    const t = Math.min(1, (now - started) / 700);
    const progress = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    scrollTo({top: start + (target - start) * progress, behavior: 'instant'});
    if (t < 1) scrollFrame = requestAnimationFrame(glide);
  }
  scrollFrame = requestAnimationFrame(glide);
});

for (const event of ['wheel', 'touchstart', 'keydown']) {
  addEventListener(event, () => cancelAnimationFrame(scrollFrame), {passive: true});
}
