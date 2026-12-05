import {
  WebGLRenderer, Scene, PerspectiveCamera, ShaderMaterial,
  Points, Vector2, NormalBlending,
} from 'three';
import { gsap } from 'gsap';
import { createParticleGeometry } from './geometry.js';
import { vertexShader, fragmentShader } from './shaders.js';

export class ParticleScene {
  constructor(container, { reducedMotion = false, onFailure = () => {} } = {}) {
    this.container = container;
    this.onFailure = onFailure;
    this.paused = reducedMotion;
    this.destroyed = false;
    this.elapsed = 0;
    this.frame = 0;
    this.lastTime = 0;
    this.activeStudy = 0;
    this.compact = matchMedia('(max-width: 760px)').matches;
    this.count = this.compact ? 28000 : 64000;
    this.listeners = new AbortController();
    this.pointer = { x: 4, y: 4, strength: 0 };

    this.renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.compact ? 1.5 : 1.75));
    container.appendChild(this.renderer.domElement);
    this.scene = new Scene();
    this.camera = new PerspectiveCamera(38, 1, 0.1, 50);
    this.camera.position.z = 8.4;
    this.uniforms = {
      uTime: { value: 0 }, uMorph: { value: 0 }, uReveal: { value: reducedMotion ? 1 : 0 },
      uPixelRatio: { value: this.renderer.getPixelRatio() },
      uPointer: { value: new Vector2(4, 4) }, uInfluence: { value: 0 }, uAspect: { value: 1 },
    };
    this.geometry = createParticleGeometry(this.count);
    this.material = new ShaderMaterial({
      vertexShader, fragmentShader, uniforms: this.uniforms,
      transparent: true, depthWrite: false, blending: NormalBlending,
    });
    this.points = new Points(this.geometry, this.material);
    this.points.frustumCulled = false; // Position attributes are parameters, not world-space bounds.
    this.scene.add(this.points);
    this.toX = gsap.quickTo(this.pointer, 'x', { duration: 0.65, ease: 'power2.out' });
    this.toY = gsap.quickTo(this.pointer, 'y', { duration: 0.65, ease: 'power2.out' });
    this.toStrength = gsap.quickTo(this.pointer, 'strength', { duration: 0.8, ease: 'power2.out' });
    this.tick = this.tick.bind(this);
    this.resize = this.resize.bind(this);
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(container);
    this.bindEvents();
    this.resize();
    this.reveal = gsap.to(this.uniforms.uReveal, {
      value: 1, duration: reducedMotion ? 0 : 2.4, ease: 'power2.out',
    });
    this.start();
  }

  bindEvents() {
    const signal = this.listeners.signal;
    const on = (target, name, handler, options = {}) => target.addEventListener(name, handler, { ...options, signal });
    const move = (event) => {
      if (this.paused) return;
      const rect = this.container.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      // Set the initial position immediately so entry doesn't sweep across the object.
      if (this.pointer.strength < 0.01) {
        this.pointer.x = x;
        this.pointer.y = y;
        this.toX.tween.invalidate();
        this.toY.tween.invalidate();
      }
      this.toX(x);
      this.toY(y);
      this.toStrength(1);
    };
    on(this.container, 'pointermove', move, { passive: true });
    on(this.container, 'pointerdown', move, { passive: true });
    on(this.container, 'pointerleave', () => this.toStrength(0));
    on(this.container, 'pointerup', (event) => { if (event.pointerType !== 'mouse') this.toStrength(0); });
    on(this.container, 'pointercancel', () => this.toStrength(0));
    on(document, 'visibilitychange', () => {
      if (document.hidden) this.stop();
      else this.start();
    });
    on(this.renderer.domElement, 'webglcontextlost', (event) => {
      event.preventDefault();
      this.stop();
      this.onFailure('The graphics context was interrupted. Reload to restore the sculpture.');
    });
    on(this.renderer.domElement, 'webglcontextrestored', () => {
      this.onFailure('');
      this.render();
      this.start();
    });
  }

  resize() {
    const { width, height } = this.container.getBoundingClientRect();
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    // Keep the entire work inside the shorter screen dimension.
    this.camera.position.z = this.camera.aspect < 0.8 ? 8.4 / this.camera.aspect * 0.98 : 8.4;
    this.camera.updateProjectionMatrix();
    this.uniforms.uAspect.value = this.camera.aspect;
    this.points.position.set(this.camera.aspect > 1.2 ? 0.28 : 0, this.camera.aspect < 0.8 ? 0.65 : 0.25, 0);
    this.render();
  }

  render() {
    this.uniforms.uTime.value = this.elapsed;
    this.uniforms.uPointer.value.set(this.pointer.x, this.pointer.y);
    this.uniforms.uInfluence.value = this.pointer.strength;
    this.points.rotation.set(
      0.56 + Math.sin(this.elapsed * 0.09) * 0.17,
      -0.25 + this.elapsed * 0.032,
      -0.34 + Math.sin(this.elapsed * 0.075) * 0.12,
    );
    this.renderer.render(this.scene, this.camera);
  }

  tick(now) {
    this.frame = 0;
    if (this.destroyed || document.hidden || this.paused) return;
    const delta = this.lastTime ? Math.min((now - this.lastTime) / 1000, 0.05) : 0;
    this.lastTime = now;
    this.elapsed += delta;
    this.render();
    this.frame = requestAnimationFrame(this.tick);
  }

  start() {
    if (this.destroyed || document.hidden || this.paused || this.frame) return;
    this.lastTime = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.lastTime = 0;
  }

  setPaused(paused) {
    this.paused = paused;
    if (paused) {
      this.stop();
      this.morph?.pause();
      this.reveal.progress(1);
      this.pointer.strength = 0;
      this.toStrength.tween.pause();
      this.render();
    } else {
      this.morph?.resume();
      this.start();
    }
  }

  setStudy(index, reducedMotion = false) {
    this.activeStudy = index;
    this.morph?.kill();
    this.morph = gsap.to(this.uniforms.uMorph, {
      value: index, duration: reducedMotion || this.paused ? 0 : 2.5,
      ease: 'power2.inOut', overwrite: true,
      onUpdate: () => { if (this.paused) this.render(); },
    });
  }

  dispose() {
    this.destroyed = true;
    this.stop();
    this.listeners.abort();
    this.resizeObserver.disconnect();
    this.reveal.kill();
    this.toX.tween.kill();
    this.toY.tween.kill();
    this.toStrength.tween.kill();
    gsap.killTweensOf(this.uniforms.uMorph);
    this.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
