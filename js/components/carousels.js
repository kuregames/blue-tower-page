/**
 * F. CAROUSEL — INHERITANCE SATU TINGKAT
 * RESPONSIBILITY: Carousel mengurus pilihan/kontrol; subclass mengisi tampilan; Hero mengurus timer banner.
 * DOES NOT: mengisi data contoh, memilih rute halaman, atau mengatur faction profil.
 * INBOUND: root, daftar record, selector kontrol, dan pengaturan motion.
 * OUTBOUND: item aktif, indikator, dan tampilan section yang sudah ada.
 * Tambah item melalui site-content.js; tidak perlu menambah subclass baru.
 */
(function (global) {
  'use strict';
  const { Component, SelectionModel, MotionController, element, t } = global.BTC;

  /** Base class: subclass wajib menyediakan render(). */
  class Carousel extends Component {
    constructor(root, items, options = {}) {
      super(root);
      this.model = new SelectionModel(items, options.initialIndex || 0);
      this.options = options;
      this.motion = new MotionController(options.motion || { effect: 'none', duration: 0 });
      this.previousButton = root.querySelector(options.previous || '[data-prev]');
      this.nextButton = root.querySelector(options.next || '[data-next]');
      this.dots = root.querySelector(options.dots || '[data-dots]');
      this.pager = root.querySelector(options.pager || '[data-pager]');
    }
    mount() {
      this.listen(this.previousButton, 'click', () => this.select(this.model.index - 1));
      this.listen(this.nextButton, 'click', () => this.select(this.model.index + 1));
      this.listen(this.dots, 'click', event => {
        const button = event.target.closest('[data-slide-index]');
        if (button) this.select(Number(button.dataset.slideIndex));
      });
      this.select(this.model.index, false);
      return this;
    }
    select(index, animate = true) {
      this.model.select(index);
      const render = () => { this.render(); this.updateControls(); };
      this.motion.run(this.transitionTargets || [], this.transitionClass || 'is-changing', render, animate);
    }
    updateControls() {
      [this.previousButton, this.nextButton].filter(Boolean).forEach(button => {
        button.disabled = !this.model.canMove;
        button.setAttribute('aria-disabled', String(button.disabled));
      });
      if (this.pager) this.pager.textContent = this.model.items.map((_, i) => i === this.model.index ? '✦' : '•').join(' ');
      if (!this.dots) return;
      if (this.dots.childElementCount !== this.model.items.length) {
        this.dots.replaceChildren(...this.model.items.map((_, index) => {
          const button = element('button', 'dot');
          button.type = 'button';
          button.dataset.slideIndex = index;
          button.setAttribute('aria-label', t('ui.goToSlide','Go to slide {number}',{number:index+1}));
          return button;
        }));
      }
      [...this.dots.children].forEach((button, i) => {
        button.classList.toggle('active', i === this.model.index);
        button.setAttribute('aria-current', String(i === this.model.index));
      });
    }
    render() { throw new Error('Subclass Carousel harus menyediakan render().'); }
    destroy() { this.motion.destroy(); super.destroy(); }
  }

  /** Hero memiliki timer sendiri; carousel lain tetap dikendalikan pengunjung. */
  class HeroCarousel extends Carousel {
    constructor(root, items, motion = {}) {
      super(root, items, { previous:'[data-hero-prev]', next:'[data-hero-next]', dots:'[data-hero-dots]' });
      this.heroMotion = { effect:'slide', duration:700, autoplay:true, interval:6000, ...motion };
      this.autoplayTimer = null;
      this.pauseReasons = new Set();
      this.mounted = false;
    }
    mount() {
      this.slides = [...this.root.querySelectorAll('.hero-slide')];
      const backgrounds = this.slides.map(slide => getComputedStyle(slide).backgroundImage);
      while (this.slides.length < this.model.items.length) {
        const slide = element('div', 'hero-slide');
        this.root.insertBefore(slide, this.root.firstChild);
        this.slides.push(slide);
      }
      this.slides.slice(this.model.items.length).forEach(slide => slide.remove());
      this.slides = this.slides.slice(0, this.model.items.length);
      this.slides.forEach((slide, index) => {
        const background = backgrounds[index] || backgrounds[0] || 'none';
        const image = 'url(' + JSON.stringify(this.model.items[index].image) + ')';
        slide.style.backgroundImage = /url\(/.test(background) ? background.replace(/url\([^)]*\)/g, image) : image;
        slide.dataset.btcEffect = this.heroMotion.effect;
        slide.style.setProperty('--btc-transition-duration', this.heroMotion.duration + 'ms');
        slide.setAttribute('aria-label', this.model.items[index].alt || '');
        slide.dataset.heroId = this.model.items[index].id;
      });
      this.mounted = true;
      this.reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)');
      this.setPaused('reduced-motion', this.reducedMotion.matches);
      this.setPaused('hidden', document.hidden);
      this.setPaused('focus', this.root.contains(document.activeElement));
      this.setPaused('pointer', this.root.matches(':hover'));
      // Hover/fokus tidak boleh saling membatalkan jeda satu sama lain.
      this.listen(this.root, 'pointerenter', event => { if (event.pointerType !== 'touch') this.setPaused('pointer', true); });
      this.listen(this.root, 'pointerleave', () => this.setPaused('pointer', false));
      this.listen(this.root, 'focusin', () => this.setPaused('focus', true));
      this.listen(this.root, 'focusout', event => this.setPaused('focus', this.root.contains(event.relatedTarget)));
      this.listen(document, 'visibilitychange', () => this.setPaused('hidden', document.hidden));
      this.listen(this.reducedMotion, 'change', event => this.setPaused('reduced-motion', event.matches));
      if (global.IntersectionObserver) {
        this.setPaused('offscreen', true);
        this.visibilityObserver = new global.IntersectionObserver(entries => {
          entries.forEach(entry => this.setPaused('offscreen', !entry.isIntersecting));
        });
        this.visibilityObserver.observe(this.root);
      }
      return super.mount();
    }
    /** Satu timeout diulang setelah pilihan manual/otomatis; tidak menumpuk interval. */
    select(index, animate = true) {
      super.select(index, animate);
      this.scheduleAutoplay();
    }
    setPaused(reason, paused) {
      if (paused) this.pauseReasons.add(reason);
      else this.pauseReasons.delete(reason);
      this.scheduleAutoplay();
    }
    scheduleAutoplay() {
      global.clearTimeout(this.autoplayTimer);
      this.autoplayTimer = null;
      const enabled = this.heroMotion.autoplay === true && this.model.canMove;
      const running = enabled && this.mounted && !this.pauseReasons.size;
      this.root.dataset.btcAutoplay = !enabled ? 'off' : running ? 'running' : 'paused';
      if (!running) return;
      const configured = Number(this.heroMotion.interval);
      const interval = Number.isFinite(configured) && configured > 0 ? configured : 6000;
      this.autoplayTimer = global.setTimeout(() => this.select(this.model.index + 1), Math.max(1000, interval));
    }
    render() {
      this.slides.forEach((slide, index) => {
        slide.classList.toggle('active', index === this.model.index);
        slide.setAttribute('aria-hidden', String(index !== this.model.index));
      });
    }
    destroy() {
      this.mounted = false;
      this.visibilityObserver?.disconnect();
      global.clearTimeout(this.autoplayTimer);
      this.autoplayTimer = null;
      this.root.dataset.btcAutoplay = 'off';
      super.destroy();
    }
  }

  class WorldCarousel extends Carousel {
    constructor(root, items, motion, router) {
      super(root, items, { previous:'[data-world-prev]', next:'[data-world-next]', dots:'[data-world-dots]', initialIndex:1, motion });
      this.router = router;
      this.stage = root.querySelector('[data-world-stage]');
      this.transitionTargets = [this.stage];
    }
    render() {
      const items = this.model.items;
      if (!items.length) { this.stage.replaceChildren(); return; }
      const indices = items.length === 1 ? [this.model.index] : [this.model.index - 1, this.model.index, this.model.index + 1];
      this.stage.replaceChildren(...indices.map(index => {
        const normalized = ((index % items.length) + items.length) % items.length;
        const item = items[normalized];
        const card = element('a', 'index-world-card' + (index === this.model.index ? ' active' : ''));
        card.dataset.worldId = item.id;
        if (this.router.isEnabled('world')) card.href = this.router.href('world', { world:item.id });
        else card.setAttribute('aria-disabled','true');
        card.setAttribute('aria-label', t('ui.readWorld','Read about {title}',{title:item.title}));
        const image = element('img'); image.src = item.image; image.alt = item.title;
        card.append(element('h3', '', item.title), image);
        return card;
      }));
    }
  }

  class CharacterPreview extends Carousel {
    constructor(root, repository, motion, analytics = null, responsive = {}) {
      super(root, repository.mainCharacters(), { previous:'[data-character-prev]', next:'[data-character-next]', dots:'[data-character-dots]', motion });
      this.repository = repository;
      this.analytics = analytics;
      this.responsive = responsive;
      this.art = root.querySelector('[data-character-art]');
      this.info = root.querySelector('[data-character-info]');
      this.thumbnails = root.querySelector('[data-character-thumbs]');
      this.link = this.info.querySelector('.cta');
      this.transitionTargets = [this.art, this.info];
      this.transitionClass = 'switching';
    }
    mount() {
      this.listen(this.thumbnails, 'click', event => {
        const button = event.target.closest('[data-preview-index]');
        if (button) this.select(Number(button.dataset.previewIndex));
      });
      this.listen(global, 'resize', () => this.renderThumbnails());
      return super.mount();
    }
    select(index, animate = true) {
      this.userSelection = animate;
      if (this.link) this.link.disabled = true;
      super.select(index, animate);
    }
    render() {
      const character = this.model.current;
      if (!character) { this.link.disabled = true; this.thumbnails.replaceChildren(); return; }
      const faction = this.repository.faction(character.factionId);
      const image = this.art.querySelector('img');
      image.src = character.art; image.alt = character.name + ' artwork';
      this.root.querySelector('[data-character-name]').textContent = character.name;
      this.root.querySelector('[data-character-group]').textContent = '✦ ' + faction.name;
      this.root.querySelector('[data-character-bg]').style.backgroundImage = 'url(' + JSON.stringify(character.background) + ')';
      this.root.querySelector('[data-character-symbol]').style.backgroundImage = 'url(' + JSON.stringify(faction.symbol) + ')';
      const position = character.mainArt || {};
      this.art.style.setProperty('--character-scale', position.scale ?? 2);
      this.art.style.setProperty('--character-offset-x', position.offsetX || '-10%');
      this.art.style.setProperty('--character-offset-y', position.offsetY || '15%');
      this.link.dataset.action = 'view-character';
      this.link.dataset.characterId = character.id;
      this.link.disabled = false;
      this.link.setAttribute('aria-label', t('ui.viewCharacter','View more about {name}',{name:character.name}));
      if (this.userSelection) this.analytics?.track('btc_character_select', { character_id:character.id, faction_id:character.factionId, feature_id:this.root.dataset.featureId });
      this.renderThumbnails();
    }
    /** Jumlah thumbnail sama dengan settings profil; semua karakter tetap dapat dipilih lewat arrow/titik. */
    renderThumbnails() {
      const sizes = this.responsive.thumbnails || { desktop:3, tablet:2, mobile:1 };
      const width = global.innerWidth;
      const size = width <= (this.responsive.mobileMax ?? 700) ? sizes.mobile : width <= (this.responsive.tabletMax ?? 1100) ? sizes.tablet : sizes.desktop;
      this.thumbnails.replaceChildren(...this.model.visibleItems(size).map(item => {
        const index = this.model.items.indexOf(item);
        const button = element('button', 'index-character-thumb' + (index === this.model.index ? ' active' : ''));
        button.type = 'button'; button.dataset.previewIndex = index;
        button.setAttribute('aria-label', t('ui.selectCharacter','Select {name}',{name:item.name}));
        button.setAttribute('aria-pressed', String(index === this.model.index));
        const thumb = element('img'); thumb.src = item.thumbnail; thumb.alt = item.name + ' thumbnail';
        button.append(thumb); return button;
      }));
    }
  }

  class NewsCarousel extends Carousel {
    constructor(root, items, onRender = () => {}) {
      super(root, items, { previous:'[data-news-prev]', next:'[data-news-next]', pager:'[data-news-pager]' });
      this.onRender = onRender;
    }
    render() {
      const item = this.model.current;
      this.root.querySelector('.index-featured-card').hidden = !item;
      if (!item) { this.onRender(); return; }
      const image = this.root.querySelector('[data-news-image]');
      image.src = item.image; image.alt = item.title;
      this.root.querySelector('[data-news-title]').textContent = item.title;
      this.root.querySelector('[data-news-date]').textContent = item.date;
      const card = this.root.querySelector('.index-featured-card');
      // Only the title/image are links; carousel arrows must keep their own action.
      [image, this.root.querySelector('[data-news-title]')].forEach(node => {
        node.dataset.action = 'news-detail'; node.dataset.itemId = item.id;
        node.tabIndex = 0; node.setAttribute('role', 'button');
      });
      card.dataset.currentNews = item.id;
      this.onRender();
    }
  }

  /** Menangani satu baris kartu; sumber video per kartu mengikuti record aktif. */
  class MediaCarousel extends Carousel {
    constructor(root, items, kind) {
      const video = kind === 'videos';
      super(root, items, {
        previous: video ? '[data-video-prev]' : '[data-asset-prev]',
        next: video ? '[data-video-next]' : '[data-asset-next]',
        pager: video ? '[data-video-pager]' : '[data-asset-pager]'
      });
      this.kind = kind;
      this.cards = [...root.querySelectorAll(video ? '.index-video-card' : '.index-asset-card')];
    }
    render() {
      const items = this.model.items;
      this.cards.forEach((card, slot) => {
        const item = items.length ? items[(this.model.index + slot) % items.length] : null;
        card.hidden = !item || slot >= items.length;
        if (!item) return;
        const image = card.querySelector('img'); image.src = item.image; image.alt = item.title;
        card.querySelector('h3').textContent = item.title;
        if (this.kind === 'videos') {
          const button = card.querySelector('[data-open-video]');
          button.dataset.action = 'media-detail'; button.dataset.itemId = item.id;
          button.setAttribute('aria-label', t('ui.viewMedia','View {title}',{title:item.title}));
        } else {
          card.querySelector('.tag').textContent = item.tag;
          card.dataset.action = 'media-detail'; card.dataset.itemId = item.id;
          card.tabIndex = 0; card.setAttribute('role', 'button');
        }
      });
    }
  }

  Object.assign(global.BTC, { Carousel, HeroCarousel, WorldCarousel, CharacterPreview, NewsCarousel, MediaCarousel });
})(window);
