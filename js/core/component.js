/**
 * D. DASAR KOMPONEN DAN ANIMASI
 * RESPONSIBILITY: lifecycle, event cleanup, transisi, dan teknik muncul section.
 * DOES NOT: menyimpan konten karakter atau menentukan susunan halaman.
 * INBOUND: elemen root dan BTC_SETTINGS.motion. OUTBOUND: class/atribut tampilan.
 * Semua komponen mempunyai mount() untuk mulai dan destroy() untuk berhenti.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC;
  /** Fallback Inggris tetap tersedia bila kamus bahasa belum dimuat. */
  function t(key, fallback, values = {}) {
    const text = BTC.locale ? BTC.locale.text(key, fallback) : fallback;
    return String(text || '').replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }

  function element(tag, className = '', text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /** Menampung listener agar dapat dilepas ketika komponen dihentikan. */
  class Component {
    constructor(root) { this.root = root; this.cleanups = []; }
    mount() { return this; }
    listen(target, type, handler, options) {
      if (!target) return;
      target.addEventListener(type, handler, options);
      this.cleanups.push(() => target.removeEventListener(type, handler, options));
    }
    destroy() { this.cleanups.splice(0).reverse().forEach(cleanup => cleanup()); }
  }

  /** Menjamin hanya transisi terakhir yang boleh memperbarui tampilan. */
  class MotionController {
    constructor(options = {}) {
      this.options = options;
      this.timer = null;
      this.generation = 0;
      this.targets = [];
      this.className = '';
    }
    get enabled() {
      return this.options.effect !== 'none' && !global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    run(targets, className, render, animate = true) {
      this.cancel();
      const generation = this.generation;
      this.targets = targets.filter(Boolean);
      this.className = className;
      this.targets.forEach(node => {
        node.dataset.btcEffect = this.options.effect || 'slide';
        node.style.setProperty('--btc-transition-duration', Math.max(0, this.options.duration || 0) + 'ms');
      });
      if (!animate || !this.enabled || !this.options.duration) {
        render();
        return;
      }
      this.targets.forEach(node => node.classList.add(className));
      this.timer = global.setTimeout(() => {
        if (generation !== this.generation) return;
        render();
        global.requestAnimationFrame(() => {
          if (generation === this.generation) this.targets.forEach(node => node.classList.remove(className));
        });
      }, Math.max(0, this.options.duration));
    }
    cancel() {
      global.clearTimeout(this.timer);
      this.targets.forEach(node => node.classList.remove(this.className));
      this.generation += 1;
    }
    destroy() { this.cancel(); }
  }

  /** Efek masuk section dapat diubah menjadi slide, fade, atau none di settings. */
  class RevealController extends Component {
    constructor(root, settings) { super(root); this.settings = settings; this.observer = null; }
    mount() {
      const reduced = global.matchMedia('(prefers-reduced-motion: reduce)');
      const showAll = () => {
        this.observer?.disconnect();
        this.root.classList.remove('js-reveal');
        this.root.querySelectorAll('.section-reveal').forEach(node => node.classList.add('is-visible'));
      };
      if (!this.settings.enabled || this.settings.effect === 'none' || reduced.matches || !global.IntersectionObserver) {
        showAll();
        return this;
      }
      this.root.dataset.btcReveal = this.settings.effect;
      this.root.style.setProperty('--btc-reveal-duration', this.settings.duration + 'ms');
      this.root.classList.add('js-reveal');
      this.observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (!this.settings.repeat) this.observer.unobserve(entry.target);
          } else if (this.settings.repeat) entry.target.classList.remove('is-visible');
        });
      }, { threshold: this.settings.threshold, rootMargin: '0px 0px -8% 0px' });
      this.root.querySelectorAll('.section-reveal').forEach(node => this.observer.observe(node));
      this.listen(reduced, 'change', event => { if (event.matches) showAll(); });
      return this;
    }
    destroy() { this.observer?.disconnect(); this.root.classList.remove('js-reveal'); super.destroy(); }
  }

  /** Satu sumber breakpoint; CSS membaca data-btc-size pada body. */
  class ResponsiveController extends Component {
    constructor(root, settings) { super(root); this.settings = settings; }
    mount() {
      const update = () => {
        this.root.dataset.btcSize = global.innerWidth <= this.settings.mobileMax ? 'mobile'
          : global.innerWidth <= this.settings.tabletMax ? 'tablet' : 'desktop';
      };
      update(); this.listen(global, 'resize', update); return this;
    }
  }

  Object.assign(BTC, { Component, MotionController, RevealController, ResponsiveController, element, t });
})(window);
