import './style.css';
import { gsap } from 'gsap';
import { ParticleScene } from './scene/ParticleScene.js';

const studies = [
  { name: 'Continuum', category: 'CONTINUOUS FORM' },
  { name: 'Fold', category: 'SOFT TOPOLOGY' },
  { name: 'Drift', category: 'SPATIAL CURRENT' },
];
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector('#motion-toggle');
const motionLabel = document.querySelector('#motion-label');
const message = document.querySelector('#scene-message');
const infoButton = document.querySelector('#info-toggle');
const information = document.querySelector('#information');
const studyButtons = [...document.querySelectorAll('[data-study]')];
const listeners = new AbortController();
const { signal } = listeners;
let scene;
let paused = motionPreference.matches;

function showMessage(text) {
  message.textContent = text;
  message.hidden = !text;
}

function syncMotionButton() {
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  motionLabel.textContent = paused ? 'Resume motion' : 'Pause motion';
}

try {
  scene = new ParticleScene(document.querySelector('#scene'), {
    reducedMotion: motionPreference.matches,
    onFailure: showMessage,
  });
  document.querySelector('#particle-count').textContent = `${scene.count.toLocaleString('en-US')} PARTICLES`;
} catch (error) {
  console.error('Unable to initialize the particle scene:', error);
  showMessage('This sculpture needs WebGL. Try a browser with hardware acceleration enabled.');
  motionButton.disabled = true;
  studyButtons.forEach((button) => { button.disabled = true; });
}

syncMotionButton();
motionButton.addEventListener('click', () => {
  paused = !paused;
  scene?.setPaused(paused);
  syncMotionButton();
}, { signal });
motionPreference.addEventListener('change', (event) => {
  paused = event.matches;
  scene?.setPaused(paused);
  syncMotionButton();
}, { signal });

studyButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const index = Number(button.dataset.study);
    studyButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    document.querySelector('#study-id').textContent = `STUDY — 00${index + 1}`;
    document.querySelector('#study-category').textContent = studies[index].category;
    document.querySelector('#study-announcement').textContent = `${studies[index].name} study selected`;
    scene?.setStudy(index, motionPreference.matches);
  }, { signal });
});

function setInformation(open) {
  infoButton.setAttribute('aria-expanded', String(open));
  information.hidden = !open;
  if (open && !motionPreference.matches) {
    gsap.fromTo(information, { opacity: 0, y: -5 }, {
      opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', overwrite: true,
    });
  }
}
infoButton.addEventListener('click', () => setInformation(information.hidden), { signal });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !information.hidden) {
    setInformation(false);
    infoButton.focus();
  }
}, { signal });
document.addEventListener('pointerdown', (event) => {
  if (!information.hidden && !information.contains(event.target) && !infoButton.contains(event.target)) setInformation(false);
}, { signal });

if (matchMedia('(pointer: coarse)').matches) {
  document.querySelector('#interaction-hint').textContent = 'Touch the form. Leave a little influence.';
}

const entrance = motionPreference.matches ? null : gsap.from('.caption', {
  opacity: 0, y: 12, duration: 1.4, ease: 'power3.out', clearProps: 'transform,opacity',
});

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    listeners.abort();
    scene?.dispose();
    entrance?.kill();
    gsap.killTweensOf(information);
  });
}
