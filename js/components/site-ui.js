/**
 * E. UI BERSAMA: DIALOG, NAVIGASI, DAN TOMBOL
 * RESPONSIBILITY: hasil klik yang jelas, menu mobile, dan dialog yang dapat ditutup.
 * DOES NOT: memilih karakter atau mengubah data konten.
 * INBOUND: repository/router/settings dari SiteApplication.
 * OUTBOUND: navigasi, dialog media, unduhan, dan pesan keadaan belum tersedia.
 */
(function (global) {
  'use strict';
  const { Component, element, t } = global.BTC;

  function safeUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(value, global.location.href);
      return ['https:', 'http:', 'file:', 'mailto:'].includes(url.protocol) ? url.href : null;
    } catch (_) { return null; }
  }

  /** Satu dialog dipakai ulang untuk video, gambar, berita, dan daftar unduhan. */
  class ContentDialog extends Component {
    constructor(root, settings, analytics = null) {
      super(root);
      this.settings = settings;
      this.analytics = analytics;
      this.previousFocus = null;
      this.previousOverflow = '';
      this.previousPadding = '';
      this.media = null;
      this.isOpen = false;
    }
    mount() {
      this.dialog = this.root.querySelector('[data-video-modal]');
      if (!this.dialog) {
        this.dialog = element('div', 'modal');
        this.dialog.dataset.videoModal = '';
        this.dialog.innerHTML = '<div class="modal-box"><button type="button" class="close" aria-label="Close dialog">×</button></div>';
        this.root.append(this.dialog);
      }
      this.dialog.classList.add('btc-dialog');
      this.dialog.setAttribute('role', 'dialog');
      this.dialog.setAttribute('aria-modal', 'true');
      this.dialog.setAttribute('aria-hidden', 'true');
      this.dialog.setAttribute('aria-labelledby', 'btc-dialog-title');
      this.dialog.tabIndex = -1;
      this.box = this.dialog.querySelector('.modal-box');
      this.closeButton = this.box.querySelector('button');
      this.closeButton.setAttribute('aria-label', t('ui.closeDialog','Close dialog'));
      this.closeButton.type = 'button';
      this.content = element('div', 'btc-dialog-content');
      this.box.replaceChildren(this.closeButton, this.content);
      this.listen(this.closeButton, 'click', () => this.close());
      this.listen(this.dialog, 'click', event => { if (event.target === this.dialog) this.close(); });
      this.listen(document, 'keydown', event => this.handleKeyboard(event));
      return this;
    }
    open(title) {
      if (!this.isOpen) {
        this.previousFocus = document.activeElement;
        this.previousOverflow = document.body.style.overflow;
        this.previousPadding = document.body.style.paddingRight;
        const gap = global.innerWidth - document.documentElement.clientWidth;
        if (gap > 0) document.body.style.paddingRight = gap + 'px';
        document.body.style.overflow = 'hidden';
      }
      this.stopMedia();
      this.content.replaceChildren();
      const heading = element('h2', 'btc-dialog-title', title);
      heading.id = 'btc-dialog-title';
      this.content.append(heading);
      this.dialog.classList.add('open');
      this.dialog.setAttribute('aria-hidden', 'false');
      this.isOpen = true;
      this.closeButton.focus();
    }
    message(title, message) { this.open(title); this.content.append(element('p', '', message)); }
    video(item) {
      // ID karakter ikut pada metrik video play style, tanpa menyalin URL video ke analytics.
      const measurement = { media_id:item.id };
      if (item.characterId) measurement.character_id = item.characterId;
      if (!safeUrl(item.source)) {
        this.analytics?.track('btc_video_unavailable', measurement);
        this.message(item.title, this.settings.labels.unavailableVideo);
        return;
      }
      this.open(item.title);
      const video = element('video');
      video.controls = true;
      video.playsInline = true;
      video.src = safeUrl(item.source);
      const milestones = new Set();
      video.addEventListener('play', () => this.analytics?.track('btc_video_start', measurement), { once:true });
      video.addEventListener('timeupdate', () => {
        if (!video.duration || !Number.isFinite(video.duration)) return;
        const progress = video.currentTime / video.duration * 100;
        [25,50,75].forEach(value => { if (progress >= value && !milestones.has(value)) { milestones.add(value); this.analytics?.track('btc_video_progress', { ...measurement, progress_percent:value }); } });
      });
      video.addEventListener('ended', () => this.analytics?.track('btc_video_complete', measurement));
      video.addEventListener('error', () => {
        this.analytics?.track('btc_video_error', measurement);
        if (this.media === video) {
          video.hidden = true;
          this.content.append(element('p', '', this.settings.labels.unavailableVideo));
        }
      }, { once: true });
      this.media = video;
      this.content.append(video);
      video.play().catch(() => {});
    }
    image(item) {
      this.open(item.title);
      const image = element('img', 'btc-dialog-image');
      image.src = item.image;
      image.alt = item.title;
      this.content.append(image);
    }
    news(item) {
      this.open(item.title);
      this.content.append(element('p', 'btc-dialog-date', item.date));
      // TextContent treats article text as text, not executable HTML.
      this.content.append(element('p', 'btc-article-body', item.body || this.settings.labels.unavailableArticle));
    }
    downloads() {
      this.open(t('ui.download','Download Demo'));
      this.settings.downloads.forEach(platform => {
        const link = element('a', 'btc-download-link', platform.label);
        link.dataset.platform = platform.id || platform.label.toLowerCase().replace(/[^a-z0-9_-]/g,'-');
        const url = safeUrl(platform.url);
        if (url) {
          link.href = url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        } else {
          link.removeAttribute('href');
          link.setAttribute('aria-disabled', 'true');
          link.textContent += ' — '+t('ui.linkPending','Link pending');
        }
        this.content.append(link);
      });
    }
    handleKeyboard(event) {
      if (!this.isOpen) return;
      if (event.key === 'Escape') { event.preventDefault(); this.close(); }
      if (event.key !== 'Tab') return;
      const focusable = [...this.dialog.querySelectorAll('button:not([disabled]),a[href],video[controls],[tabindex="0"]')].filter(node => !node.hidden);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    stopMedia() { if (this.media) { this.media.pause(); this.media.removeAttribute('src'); this.media.load(); this.media = null; } }
    close() {
      if (!this.isOpen) return;
      this.stopMedia();
      this.dialog.classList.remove('open');
      this.dialog.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = this.previousOverflow;
      document.body.style.paddingRight = this.previousPadding;
      this.isOpen = false;
      if (this.previousFocus?.isConnected) this.previousFocus.focus();
    }
    destroy() { this.close(); super.destroy(); }
  }

  /** Menjaga nama rute konsisten dan menyediakan menu pada layar kecil. */
  class SiteNavigation extends Component {
    constructor(root, router, settings) { super(root); this.router = router; this.settings = settings; }
    mount() {
      this.nav = this.root.querySelector('.nav');
      if (!this.nav) return this;
      const routesByFile = { 'index.html':'home', 'index2.html':'home', 'world.html':'world', 'character.html':'characters', 'news.html':'news', 'media.html':'media' };
      this.nav.querySelectorAll('a').forEach(link => {
        const file = link.getAttribute('href').split('#')[0];
        if (routesByFile[file]) {
          link.href = this.router.href(routesByFile[file]);
          link.hidden = !this.router.isEnabled(routesByFile[file]);
        }
      });
      const brand = this.root.querySelector('.brand');
      if (brand) {
        if (this.router.isEnabled('home')) brand.href = this.router.href('home');
        else { brand.removeAttribute('href'); brand.setAttribute('aria-disabled', 'true'); }
      }
      this.nav.id = 'btc-primary-navigation';
      this.toggle = element('button', 'btc-menu-toggle', '☰');
      this.toggle.type = 'button';
      this.toggle.setAttribute('aria-label', t('ui.openNavigation','Open navigation'));
      this.toggle.setAttribute('aria-controls', this.nav.id);
      this.toggle.setAttribute('aria-expanded', 'false');
      this.nav.after(this.toggle);
      this.listen(this.toggle, 'click', () => this.setOpen(!this.root.classList.contains('btc-menu-open')));
      this.listen(this.nav, 'click', () => this.setOpen(false));
      this.listen(document, 'keydown', event => { if (event.key === 'Escape') this.setOpen(false); });
      this.listen(global, 'resize', () => { if (global.innerWidth > this.settings.responsive.tabletMax) this.setOpen(false); });
      return this;
    }
    setOpen(open) {
      this.root.classList.toggle('btc-menu-open', open);
      this.toggle.setAttribute('aria-expanded', String(open));
      this.toggle.setAttribute('aria-label', open ? t('ui.closeNavigation','Close navigation') : t('ui.openNavigation','Open navigation'));
    }
    destroy() { this.root.classList.remove('btc-menu-open'); this.toggle?.remove(); super.destroy(); }
  }

  /** Event delegation: satu penghubung untuk tombol umum dan kartu Media. */
  class SiteActions extends Component {
    constructor(root, repository, router, settings, dialog, directory = null) {
      super(root); Object.assign(this, { repository, router, settings, dialog, directory });
      this.audio = null;
    }
    mount() {
      // HeaderPanel menentukan label/aksi header dari settings, tanpa aturan berbeda per halaman.
      this.root.querySelectorAll('.hero-cta').forEach(button => button.dataset.action = 'downloads');
      this.root.querySelectorAll('.index-view-all').forEach(button => button.dataset.action = 'news-page');
      this.root.querySelectorAll('.header-actions .icon-btn:not([data-social-key])').forEach(button => {
        button.dataset.action ||= (button.getAttribute('aria-label') || '').toLowerCase();
      });
      this.root.querySelectorAll('.share-character').forEach(button => button.dataset.action = 'share');
      this.root.querySelectorAll('.footer-links a, .footer-socials a, .socials a').forEach(link => {
        const label = link.getAttribute('aria-label') || link.textContent.trim();
        const value = this.settings.socialLinks[label] || this.settings.footerLinks[label];
        if (safeUrl(value)) link.href = safeUrl(value);
        else if (link.getAttribute('href') === '#') link.dataset.action = 'unavailable';
      });
      this.listen(this.root, 'click', event => {
        const action = event.target.closest('[data-action]');
        if (!action || action.disabled) return;
        event.preventDefault();
        this.execute(action);
      });
      return this;
    }
    execute(node) {
      const action = node.dataset.action;
      if (action === 'downloads') this.dialog.downloads();
      else if (action === 'news-detail') this.navigate('news', { news:node.dataset.itemId });
      else if (action === 'media-detail') this.navigate('media', { media:node.dataset.itemId });
      else if (action === 'news-page') this.navigate('news');
      else if (action === 'view-character') {
        const feature = this.directory?.first('character-profile');
        if (!feature?.selectCharacter(node.dataset.characterId)) this.navigate('characters', { character: node.dataset.characterId });
      }
      else if (action === 'character-play-style') {
        const item = this.repository.characterPlayStyle(node.dataset.characterId);
        if (item) this.dialog.video(item);
      }
      else if (action === 'video') {
        const item = this.repository.list('videos').find(item => item.id === node.dataset.itemId);
        if (item) this.dialog.video(item);
      } else if (action === 'image') {
        const item = this.repository.list('assets').find(item => item.id === node.dataset.itemId);
        if (item) this.dialog.image(item);
      } else if (action === 'article') {
        const item = this.repository.list('news').find(item => item.id === node.dataset.itemId);
        if (item) this.dialog.news(item);
      } else if (action === 'playtest') {
        const url = safeUrl(this.settings.playtestUrl);
        if (url) global.location.assign(url);
        else this.dialog.message(node.textContent.trim(), this.settings.labels.unavailablePlaytest);
      } else if (action === 'share') this.share();
      else if (action === 'music' && safeUrl(this.settings.musicSource)) {
        this.audio ||= new Audio(safeUrl(this.settings.musicSource));
        if (this.audio.paused) this.audio.play().catch(() => this.dialog.message(t('ui.music','Music'),t('ui.musicError','Music could not be played.')));
        else this.audio.pause();
      } else this.dialog.message(node.getAttribute('aria-label') || node.textContent.trim(), this.settings.labels.unavailableLink);
    }
    navigate(page, parameters = {}) {
      if (!this.router.go(page, parameters)) this.dialog.message(t('ui.pageUnavailable','Page unavailable'), this.settings.labels.unavailableLink);
    }
    async share() {
      const url = global.location.href;
      try {
        if (global.navigator.share) await global.navigator.share({ title: document.title, url });
        else if (global.navigator.clipboard?.writeText) {
          await global.navigator.clipboard.writeText(url);
          this.dialog.message(t('ui.share','Share'), this.settings.labels.copied);
        } else this.dialog.message(t('ui.share','Share'), url);
      } catch (error) { if (error.name !== 'AbortError') this.dialog.message(t('ui.share','Share'), url); }
    }
    destroy() { this.audio?.pause(); super.destroy(); }
  }
  Object.assign(global.BTC, { ContentDialog, SiteNavigation, SiteActions, safeUrl });
})(window);
