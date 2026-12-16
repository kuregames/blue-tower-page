/**
 * O. PENGUKURAN HALAMAN DAN PERSETUJUAN
 * RESPONSIBILITY: satu pageview per pembukaan, interaksi, section terlihat, scroll, dan waktu tab terlihat.
 * DOES NOT: menangkap isi form, menganggap browser lokal sebagai seluruh pengunjung, atau menghitung unduhan selesai.
 * INBOUND: service AnalyticsService dan DOM modular. OUTBOUND: event bernama dengan parameter terbatas.
 * Pencatatan tidak mencegah klik, mengubah susunan section, atau mengganti fungsi tombol.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC;

  class AnalyticsController extends BTC.Component {
    constructor(root, analytics, repository, options) {
      super(root); Object.assign(this, { analytics, repository, options });
      this.seenSections = new Set(); this.scrollSeen = new Set(); this.sectionTimers = new Map();
      this.activeSince = null; this.sampleTimer = null; this.stopped = false;
    }
    mount() {
      this.analytics.beginPage(this.root.dataset.btcPage);
      if (document.visibilityState === 'visible' && this.analytics.collecting) this.activeSince = Date.now();
      this.listen(this.root, 'click', event => this.click(event), true);
      this.listen(global, 'scroll', () => this.scheduleSample(), { passive:true });
      this.listen(global, 'resize', () => this.scheduleSample());
      this.listen(global, 'pagehide', () => { this.flushEngagement(); this.cancelTimers(); });
      this.listen(document, 'visibilitychange', () => {
        if (document.visibilityState === 'hidden') { this.flushEngagement(); this.cancelTimers(); }
        else { if (this.analytics.collecting) this.activeSince = Date.now(); this.scheduleSample(); }
      });
      this.cleanups.push(this.analytics.onReady(() => {
        if (!this.analytics.collecting) { this.activeSince = null; this.cancelTimers(); }
        else { this.activeSince = Date.now(); this.scheduleSample(); }
      }));
      if (global.MutationObserver) {
        this.observer = new MutationObserver(() => this.scheduleSample());
        this.observer.observe(this.root.querySelector('main'), { childList:true, subtree:true, attributes:true, attributeFilter:['data-feature-id','hidden','class'] });
      }
      this.scheduleSample(); return this;
    }
    feature(node) { return node.closest('[data-feature-id]')?.dataset.featureId || (node.closest('.btc-dialog') ? 'dialog' : 'header'); }
    click(event) {
      const node = event.target.closest('button,a,[role="button"]');
      if (!node || node.disabled || node.getAttribute('aria-disabled') === 'true') return;
      const common = { feature_id:this.feature(node) };
      if (node.dataset.worldId) this.analytics.track('btc_world_detail_open', { ...common, world_id:node.dataset.worldId });
      if (node.matches('.btc-download-link[href]')) {
        this.analytics.track('btc_demo_download_click', { ...common, platform:node.dataset.platform || 'unknown' }); return;
      }
      if (node.matches('[data-faction-id]')) this.analytics.track('btc_faction_select', { ...common, faction_id:node.dataset.factionId });
      if (node.matches('[data-prev-character],[data-next-character],[data-character-prev],[data-character-next]')) {
        this.analytics.track('btc_character_arrow', { ...common, direction:node.matches('[data-prev-character],[data-character-prev]') ? 'previous' : 'next' });
      }
      if (node.matches('[data-news-filter],[data-media-filter]')) this.analytics.track('btc_filter_select', { ...common, category:node.dataset.newsFilter || node.dataset.mediaFilter });
      if (node.matches('.more-button')) this.analytics.track('btc_more_click', common);
      if (node.matches('.nav a,.brand')) this.analytics.track('btc_navigation_click', { ...common, action:'navigate' });
      const action = node.dataset.action;
      if (action === 'news-detail') this.analytics.track('btc_news_detail_open', { ...common, news_id:node.dataset.itemId });
      if (action === 'media-detail') this.analytics.track('btc_media_detail_open', { ...common, media_id:node.dataset.itemId });
      if (action === 'downloads') this.analytics.track('btc_download_options_open', common);
      else if (action === 'view-character') this.analytics.track('btc_character_profile_open', { ...common, character_id:node.dataset.characterId });
      else if (action === 'character-play-style') this.analytics.track('btc_character_play_style_open', { ...common, character_id:node.dataset.characterId, media_id:'character-' + node.dataset.characterId + '-play-style' });
      else if (action === 'video' || action === 'image') this.analytics.track('btc_media_open', { ...common, media_id:node.dataset.itemId, category:action });
      else if (action === 'article') this.analytics.track('btc_news_open', { ...common, news_id:node.dataset.itemId });
      else if (action === 'share') this.analytics.track('btc_share_click', common);
    }
    scheduleSample() {
      if (this.stopped || this.sampleTimer !== null) return;
      this.sampleTimer = global.setTimeout(() => { this.sampleTimer = null; this.sample(); }, 150);
    }
    visible(node) {
      if (!node.isConnected || node.closest('[hidden]')) return false;
      const style = getComputedStyle(node), box = node.getBoundingClientRect();
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0 || box.height <= 0) return false;
      const vertical = Math.min(box.bottom, global.innerHeight) - Math.max(box.top, 0);
      const horizontal = Math.min(box.right, global.innerWidth) - Math.max(box.left, 0);
      return vertical >= Math.min(box.height, global.innerHeight) * .5 && horizontal > 0;
    }
    sample() {
      if (!this.analytics.collecting || document.visibilityState !== 'visible') return;
      const maxScroll = document.documentElement.scrollHeight - global.innerHeight;
      const percent = maxScroll > 0 ? Math.min(100,Math.round(global.scrollY / maxScroll * 100)) : 0;
      (this.options.scrollMilestones || []).forEach(progress => {
        if (percent >= progress && !this.scrollSeen.has(progress)) {
          if (this.analytics.track('btc_scroll_depth', { progress_percent:progress })) this.scrollSeen.add(progress);
        }
      });
      this.root.querySelectorAll('main [data-feature-id]').forEach(module => {
        const id = module.dataset.featureId;
        const target = getComputedStyle(module).display === 'contents' ? module.closest('[data-character-page]') : module;
        if (!target || this.seenSections.has(id)) return;
        if (!this.visible(target)) { global.clearTimeout(this.sectionTimers.get(id)); this.sectionTimers.delete(id); return; }
        if (this.sectionTimers.has(id)) return;
        this.sectionTimers.set(id, global.setTimeout(() => {
          this.sectionTimers.delete(id);
          if (!this.stopped && document.visibilityState === 'visible' && this.visible(target)) {
            if (this.analytics.track('btc_section_view', { feature_id:id })) this.seenSections.add(id);
          }
        }, Math.max(0,this.options.sectionMinimumMs || 1000)));
      });
    }
    flushEngagement() {
      if (this.activeSince === null) return;
      const duration = Date.now() - this.activeSince; this.activeSince = null;
      if (duration >= 1000) this.analytics.track('btc_engagement', { engagement_ms:duration });
    }
    cancelTimers() { this.sectionTimers.forEach(timer => global.clearTimeout(timer)); this.sectionTimers.clear(); }
    destroy() {
      this.stopped = true; this.flushEngagement(); this.cancelTimers();
      global.clearTimeout(this.sampleTimer); this.observer?.disconnect(); super.destroy();
    }
  }

  /** Hanya muncul pada domain produksi; tidak mengubah layout Main saat preview. */
  class AnalyticsConsent extends BTC.Component {
    constructor(root, analytics) { super(root); this.analytics = analytics; }
    mount() {
      if (!this.analytics.production || !this.analytics.enabled || !this.analytics.validId) return this;
      this.panel = BTC.element('div','btc-analytics-consent');
      this.panel.setAttribute('role','region'); this.panel.setAttribute('aria-label',BTC.t('ui.analyticsPreferences','Analytics preferences'));
      this.panel.append(BTC.element('p','', BTC.t('ui.analyticsQuestion','Allow usage analytics to help improve this website?')));
      const accept=BTC.element('button','',BTC.t('ui.allowAnalytics','Allow analytics')), decline=BTC.element('button','',BTC.t('ui.decline','Decline'));
      accept.type=decline.type='button'; this.panel.append(accept,decline);
      this.listen(accept,'click',()=>{this.analytics.grantConsent();this.panel.hidden=true;});
      this.listen(decline,'click',()=>{this.analytics.denyConsent();this.panel.hidden=true;});
      this.panel.hidden = this.analytics.consent !== 'unknown'; this.root.append(this.panel);
      this.preferences = BTC.element('button','btc-analytics-preferences',BTC.t('ui.analyticsPreferences','Analytics preferences')); this.preferences.type='button';
      (this.root.querySelector('.footer-links') || this.root.querySelector('footer') || this.root).append(this.preferences);
      this.listen(this.preferences,'click',()=>{this.panel.hidden=false;accept.focus();});
      return this;
    }
    destroy() { this.panel?.remove(); this.preferences?.remove(); super.destroy(); }
  }
  Object.assign(BTC,{AnalyticsController,AnalyticsConsent});
})(window);
