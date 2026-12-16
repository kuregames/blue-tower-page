/**
 * L. MODUL FEATURE — REGISTRY DAN PAGE COMPOSER
 * RESPONSIBILITY: memilih, menata, mengganti, dan menghentikan modul per halaman.
 * DOES NOT: membuat fitur interaktif baru hanya dari nama type yang belum terdaftar.
 * INBOUND: settings.features, registry factory, dan dependency aplikasi.
 * OUTBOUND: hanya komponen aktif yang di-mount; layout asal dapat dipulihkan saat destroy.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC;

  /** Daftar type yang dikenali beserta factory dan tempat markup bawaannya. */
  class FeatureRegistry {
    constructor() { this.types = new Map(); }
    register(type, definition) {
      if (this.types.has(type)) throw new Error('Type modul sudah terdaftar: ' + type);
      if (typeof definition.factory !== 'function') throw new Error('Factory modul tidak valid: ' + type);
      this.types.set(type, definition); return this;
    }
    get(type) { return this.types.get(type) || null; }
    forPage(page) { return [...this.types.values()].filter(item => item.pages?.includes(page)); }
  }

  /** Validasi konfigurasi tanpa mengakses DOM; dapat diuji tanpa browser. */
  class FeaturePlan {
    constructor(entries, registry) {
      if (!Array.isArray(entries)) throw new Error('Konfigurasi feature harus berupa daftar.');
      const ids = new Set();
      entries.forEach(item => {
        if (!item.id || ids.has(item.id)) throw new Error('ID modul kosong atau ganda: ' + item.id);
        if (!registry.get(item.type)) throw new Error('Type modul belum terdaftar: ' + item.type);
        ids.add(item.id);
      });
      this.entries = entries;
    }
    get enabled() { return this.entries.filter(item => item.enabled !== false); }
  }

  /** Instance feature aktif, untuk komunikasi tanpa selector DOM global. */
  class FeatureDirectory {
    constructor() { this.instances = new Map(); }
    register(id, type, component) { this.instances.set(id, { type, component }); }
    first(type) { return [...this.instances.values()].find(item => item.type === type)?.component || null; }
    remove(id) { this.instances.delete(id); }
  }

  /** Mengelompokkan komponen tanpa membuat subclass baru untuk setiap kombinasi. */
  class CompositeFeature extends BTC.Component {
    constructor(root, components, initialize = () => {}) { super(root); this.components = components; this.initialize = initialize; }
    mount() { this.components.forEach(component => component.mount()); this.initialize(); return this; }
    destroy() { this.components.slice().reverse().forEach(component => component.destroy()); super.destroy(); }
  }

  /** Feature presentasi umum yang bisa ditambahkan melalui data tanpa menulis class. */
  class ContentFeature extends BTC.Component {
    constructor(root, content, router) { super(root); this.content = content || {}; this.router = router; }
    mount() {
      const content = this.content;
      this.root.classList.add('btc-content-module');
      const copy = BTC.element('div', 'btc-content-copy');
      if (content.title) copy.append(BTC.element('h2', 'title', content.title));
      if (content.text) copy.append(BTC.element('p', 'btc-content-text', content.text));
      (content.actions || []).forEach(action => {
        const link = BTC.element('a', 'btc-content-link', action.label || 'Read more');
        const allowed = !action.page || this.router.isEnabled(action.page);
        const href = action.page ? this.router.href(action.page) : BTC.safeUrl(action.href);
        if (allowed && href) link.href = href;
        else link.setAttribute('aria-disabled', 'true');
        copy.append(link);
      });
      this.root.replaceChildren(copy);
      if (content.image) {
        const image = BTC.element('img', 'btc-content-image');
        image.src = content.image; image.alt = content.imageAlt || content.title || '';
        this.root.append(image);
      }
      return this;
    }
  }

  /**
   * Menghubungkan konfigurasi dengan factory. Section yang tidak ada atau nonaktif
   * tidak menginisialisasi controller, sehingga section lain tetap dapat berjalan.
   */
  class PageComposer extends BTC.Component {
    constructor(context, page, registry) {
      super(context.main); this.context = context; this.page = page; this.registry = registry;
      this.components = []; this.snapshots = new Map(); this.generated = [];
    }
    remember(node) {
      if (!node || this.snapshots.has(node)) return;
      this.snapshots.set(node, {
        html:node.innerHTML,
        attributes:[...node.attributes].map(attribute => [attribute.name, attribute.value])
      });
    }
    mount() {
      const { settings, router } = this.context;
      const plan = new FeaturePlan(settings.features[this.page] || [], this.registry);
      this.originalChildren = [...this.root.childNodes];
      this.originalProfileState = this.root.getAttribute('data-btc-profile-active');
      const query = selector => selector ? this.root.querySelector(selector) : null;
      this.registry.forPage(this.page).forEach(definition => this.remember(query(definition.selector)));
      plan.entries.forEach(entry => { if (entry.target) this.remember(query(entry.target)); });
      this.snapshots.forEach((_, node) => node.hidden = true);
      this.root.dataset.btcProfileActive = 'false';
      const routeName = this.page === 'character' ? 'characters' : this.page;
      if (!router.isPageEnabled(routeName)) {
        const message = BTC.element('section', 'btc-custom-section');
        message.append(BTC.element('h1', '', 'This page is not available.'));
        this.root.append(message); this.generated.push(message);
        return this;
      }
      const mountedTargets = new Set();
      plan.enabled.forEach(entry => {
        const definition = this.registry.get(entry.type);
        // Selector bawaan hanya milik halaman asal. Pada halaman lain,
        // feature yang dapat membuat markup memakai root baru yang mandiri.
        const defaultSelector = definition.pages?.includes(this.page) ? definition.selector : null;
        let node = query(entry.target || defaultSelector);
        if (!node && definition.create) {
          node = BTC.element('section', 'section btc-custom-section');
          node.id = entry.id; this.root.append(node); this.generated.push(node);
        }
        if (!node) {
          console.warn('Feature dilewati karena section HTML tidak ditemukan:', entry.id);
          return;
        }
        if (mountedTargets.has(node)) throw new Error('Dua modul memakai target yang sama: ' + entry.id);
        mountedTargets.add(node);
        node.hidden = false; node.dataset.featureId = entry.id;
        if (!node.id) node.id = entry.id;
        if (node.parentElement === this.root) this.root.append(node);
        Object.entries(entry.parts || {}).forEach(([part, enabled]) => {
          node.setAttribute('data-btc-hide-' + part, String(enabled === false));
        });
        const component = definition.factory(node, this.context, entry);
        component.mount(); this.components.push(component);
        this.context.directory?.register(entry.id, entry.type, component);
        if (entry.type === 'character-profile') this.root.dataset.btcProfileActive = 'true';
      });
      return this;
    }
    destroy() {
      (this.context.settings.features[this.page] || []).forEach(entry => this.context.directory?.remove(entry.id));
      this.components.splice(0).reverse().forEach(component => component.destroy());
      this.generated.splice(0).forEach(node => node.remove());
      this.snapshots.forEach((snapshot, node) => {
        [...node.attributes].forEach(attribute => node.removeAttribute(attribute.name));
        snapshot.attributes.forEach(([name, value]) => node.setAttribute(name, value));
        node.innerHTML = snapshot.html;
      });
      this.originalChildren?.forEach(node => this.root.append(node));
      if (this.originalProfileState === null) this.root.removeAttribute('data-btc-profile-active');
      else this.root.setAttribute('data-btc-profile-active', this.originalProfileState);
      super.destroy();
    }
  }

  /** Factory registration: penambahan type khusus hanya dilakukan di sini. */
  function createFeatureRegistry() {
    return new FeatureRegistry()
      .register('hero', { pages:['home'], selector:'#main', factory:(root, context) => new CompositeFeature(root,
        [new BTC.HeroCarousel(root, context.repository.list('hero'), context.settings.motion.hero)], () => {
          const button = root.querySelector('.hero-play');
          if (button) {
            button.dataset.action = 'video'; button.dataset.itemId = context.repository.mediaEntries('videos')[0]?.id || '';
            button.disabled = !context.repository.mediaEntries('videos').length;
          }
        }) })
      .register('world-preview', { pages:['home'], selector:'#world', factory:(root, context) => new BTC.WorldCarousel(root, context.repository.worlds(), context.settings.motion.world, context.router) })
      .register('character-preview', { pages:['home'], selector:'#characters', factory:(root, context) => new BTC.CharacterPreview(root, context.repository, context.settings.motion.character, context.analytics, context.settings.responsive) })
      .register('news-preview', { pages:['home'], selector:'#news', factory:(root, context) => new BTC.HomeNewsFeature(root, context.repository, context.router) })
      .register('media-preview', { pages:['home'], selector:'#media', factory:(root, context) => new CompositeFeature(root, [
        new BTC.MediaCarousel(root, context.repository.mediaEntries('videos'), 'videos'),
        new BTC.MediaCarousel(root, context.repository.mediaEntries('assets'), 'assets')
      ]) })
      .register('character-profile', { pages:['character'], selector:'[data-profile-module]', create:true, factory:(root, context) => new BTC.CharacterFeature(root, context) })
      .register('world-detail', { pages:['world'], selector:'.world-hero', factory:(_, context) => new BTC.WorldPage(context.main, context.repository, context.settings) })
      .register('news-list', { pages:['news'], selector:'.news-inner', factory:(_, context) => new BTC.NewsPage(context.main, context.repository, context.settings, context.dialog) })
      .register('media-list', { pages:['media'], selector:'.media-inner', factory:(_, context) => new BTC.MediaPage(context.main, context.repository, context.settings, context.dialog) })
      .register('content', { create:true, factory:(root, context, entry) => new ContentFeature(root, entry.content, context.router) });
  }

  Object.assign(BTC, { FeatureRegistry, FeaturePlan, FeatureDirectory, CompositeFeature, ContentFeature, PageComposer, createFeatureRegistry });
})(window);
