import { initHeroChat } from './assets/hero-chat.mjs';
import { createVideoController, getParallaxOffset, smoothParallaxOffset } from './media.mjs';
import { initOcrPreview } from './ocr.mjs';
import { initAudienceShowcase } from './assets/showcase.mjs';
import { initInstallPreview } from './install.mjs';
import { initDesignOne } from './assets/design-one.mjs';
import { initCardStack } from './assets/card-stack.mjs';
import { initTypingHints } from './assets/typing-hints.mjs';

const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
const closeMenu = () => {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mobileNav.hidden = true;
};
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileNav.hidden = !open;
});
mobileNav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;
  closeMenu();
  const target = document.querySelector(link.hash);
  if (target) {
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !mobileNav.hidden) {
    closeMenu();
    menuButton.focus();
  }
});
matchMedia('(min-width: 1101px)').addEventListener('change', ({ matches }) => {
  if (matches) closeMenu();
});

const heroChat = initHeroChat();

const contactFab = document.querySelector('#chat-with-us');
if (contactFab && 'IntersectionObserver' in window) {
  const visibleSections = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleSections.add(entry.target);
      else visibleSections.delete(entry.target);
    }
    contactFab.hidden = visibleSections.size > 0;
  });
  for (const section of document.querySelectorAll('.hero-stage, #footer')) observer.observe(section);
}

const dialog = document.querySelector('#info-dialog');
const dialogContent = {
  support: {
    title: 'Get help with the app.',
    copy: 'Email admin@anchorblock.vc for app support or privacy requests. To request deletion, use the subject "Onubot account/data deletion", identify your account, and specify the information you want deleted. Do not send passwords, OTPs, card PINs, or unnecessary medical attachments. Urgent platform support: +8801400655308. This number is not an emergency medical service. See the Privacy Policy for the full request process and retention limits.'
  }
};
document.querySelectorAll('[data-dialog]').forEach((button) => {
  button.addEventListener('click', () => {
    const content = dialogContent[button.dataset.dialog];
    document.querySelector('#dialog-title').textContent = content.title;
    document.querySelector('#dialog-copy').textContent = content.copy;
    dialog.showModal();
  });
});
document.querySelector('#dialog-done').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
document.querySelector('#year').textContent = new Date().getFullYear();
initOcrPreview();
initAudienceShowcase();
initInstallPreview();

// Keep the page useful without animation support or when motion is disabled.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const connection = navigator.connection;
const canAutoplay = () => !motionPreference.matches && !connection?.saveData && !/^(slow-2g|2g)$/.test(connection?.effectiveType || '');
const revealTargets = document.querySelectorAll('[data-reveal], .section-heading, .capability-card, .tool-card, .doctor-features article, .peace-panel');
if ('IntersectionObserver' in window && !motionPreference.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });
  for (const target of revealTargets) {
    target.classList.add('reveal-ready');
    revealObserver.observe(target);
  }
}

const films = [];
for (const video of document.querySelectorAll('[data-story-video]')) {
  const controller = createVideoController(video, { allowAutoplay: canAutoplay() });
  let inView = false;
  video.muted = true;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.3;
      controller.setVisible(inView && !document.hidden);
    }, { threshold: [0, 0.3] });
    // Observe the video itself; captions and buttons must not affect its visibility.
    observer.observe(video);
  }
  films.push({ controller, isInView: () => inView });
}
document.addEventListener('visibilitychange', () => {
  for (const film of films) film.controller.setVisible(film.isInView() && !document.hidden);
});
const updatePlaybackPreference = () => {
  for (const film of films) film.controller.setAutoplayAllowed(canAutoplay());
  if (motionPreference.matches) {
    for (const target of revealTargets) target.classList.add('is-revealed');
  }
};
motionPreference.addEventListener('change', updatePlaybackPreference);
connection?.addEventListener('change', updatePlaybackPreference);

// A short, frame-rate-independent ease softens wheel and touch scrolling.
const parallaxScenes = [...document.querySelectorAll('[data-parallax]')].map(scene => ({
  scene, current: 0, target: 0, visible: false,
  direction: scene.dataset.parallaxDirection === '-1' ? -1 : 1
}));
let parallaxFrame = 0;
let previousFrameTime = 0;
let measureParallax = true;
function renderParallax(timestamp) {
  parallaxFrame = 0;
  const elapsed = previousFrameTime ? Math.min(timestamp - previousFrameTime, 64) : 1000 / 60;
  previousFrameTime = timestamp;
  if (measureParallax) {
    const viewportHeight = window.innerHeight;
    // Read all geometry before writing transforms.
    for (const state of parallaxScenes) {
      const bounds = state.scene.getBoundingClientRect();
      state.visible = bounds.bottom >= 0 && bounds.top <= viewportHeight;
      const travel = motionPreference.matches ? 0 : parseFloat(getComputedStyle(state.scene).paddingTop) || 0;
      state.target = getParallaxOffset(bounds.top, bounds.height, viewportHeight, travel) * state.direction;
      // Initialize offscreen frames at their resting entry position.
      if (!state.visible || motionPreference.matches) state.current = state.target;
    }
    measureParallax = false;
  }
  let settling = false;
  for (const state of parallaxScenes) {
    state.current = motionPreference.matches ? 0 : smoothParallaxOffset(state.current, state.target, elapsed);
    state.scene.style.setProperty('--parallax-y', `${state.current.toFixed(2)}px`);
    state.scene.classList.toggle('parallax-active', state.visible && !motionPreference.matches);
    if (state.visible && Math.abs(state.target - state.current) > 0.025) settling = true;
  }
  if (settling) parallaxFrame = requestAnimationFrame(renderParallax);
  else previousFrameTime = 0;
}
function scheduleParallax() {
  measureParallax = true;
  if (!parallaxFrame) parallaxFrame = requestAnimationFrame(renderParallax);
}
window.addEventListener('scroll', scheduleParallax, { passive: true });
window.addEventListener('resize', scheduleParallax, { passive: true });
motionPreference.addEventListener('change', scheduleParallax);
scheduleParallax();

// Animate the care network only while it is on screen and the page is active.
const careNetwork = document.querySelector('[data-care-network]');
if (careNetwork) {
  let careInView = false;
  const updateCareMotion = () => {
    careNetwork.classList.toggle('network-is-active', careInView && !document.hidden && !motionPreference.matches);
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      careInView = entry.isIntersecting;
      updateCareMotion();
    }, { threshold: .15 });
    observer.observe(careNetwork);
  }
  document.addEventListener('visibilitychange', updateCareMotion);
  motionPreference.addEventListener('change', updateCareMotion);
}

initDesignOne(document, heroChat);
initCardStack();
initTypingHints();
