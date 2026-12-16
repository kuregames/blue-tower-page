/**
 * N. ANALYTICS SERVICE DAN ADAPTER
 * RESPONSIBILITY: event terpusat, atribusi, sesi uji, consent, dan pengiriman GA4.
 * DOES NOT: menganggap klik sebagai unduhan selesai atau menyimpan data form/URL mentah.
 * INBOUND: settings.analytics dan event dengan parameter yang diizinkan.
 * OUTBOUND: GA4 pada domain produksi; preview lokal pada domain pengembangan.
 * Strategy adapter menjaga komponen website tidak bergantung langsung pada gtag.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC = global.BTC || {};
  const PARAMS = new Set(['page_id','page_path','feature_id','world_id','character_id','faction_id','media_id','news_id','platform','action','direction','category','status','source','medium','campaign','content','referrer_host','viewport_category','progress_percent','engagement_ms','item_count']);
  const token = value => typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,100}$/.test(value) ? value : '';

  /** Tidak membuat kegagalan storage menghentikan fungsi website. */
  class AnalyticsStorage {
    constructor(storage, key) { this.storage = storage; this.key = key; this.memory = null; }
    read(fallback = null) {
      try { const value = this.storage?.getItem(this.key); if (value) return JSON.parse(value); } catch (_) {}
      return this.memory || fallback;
    }
    write(value) { this.memory = value; try { this.storage?.setItem(this.key, JSON.stringify(value)); } catch (_) {} }
    clear() { this.memory = null; try { this.storage?.removeItem(this.key); } catch (_) {} }
  }

  /** Buffer uji per browser/tab; tidak mengumpulkan statistik semua pengunjung. */
  class LocalAnalyticsAdapter {
    constructor(storage, limit) { this.storage = storage; this.limit = Math.max(1, Number(limit) || 1000); }
    send(event) {
      const stored = this.storage.read({ events:[] }) || {};
      const events = Array.isArray(stored.events) ? stored.events : [];
      events.push(event);
      this.storage.write({ events:events.slice(-this.limit) });
    }
    events() { const stored = this.storage.read({ events:[] }) || {}; return Array.isArray(stored.events) ? stored.events : []; }
    clear() { this.storage.clear(); }
  }

  /** Google tag tidak dimuat sebelum consent dan tidak dimuat pada preview. */
  class GA4AnalyticsAdapter {
    constructor(id, environment) { this.id = id; this.env = environment; this.initialized = false; this.state = 'not_loaded'; }
    initialize() {
      if (this.initialized || !/^G-[A-Z0-9]+$/.test(this.id)) return false;
      const { window:win, document:doc, location } = this.env;
      win.dataLayer = win.dataLayer || [];
      win.gtag = win.gtag || function () { win.dataLayer.push(arguments); };
      win['ga-disable-' + this.id] = false;
      win.gtag('consent', 'default', { analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' });
      win.gtag('consent', 'update', { analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' });
      win.gtag('js', new Date());
      win.gtag('config', this.id, {
        send_page_view:false,
        page_location:location.origin + location.pathname,
        page_referrer:this.env.referrerOrigin(),
        allow_google_signals:false, allow_ad_personalization_signals:false
      });
      this.initialized = true; this.state = 'loading';
      const script = doc.createElement('script');
      script.async = true; script.dataset.btcGa4 = this.id;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + this.id;
      script.onload = () => this.state = 'loaded';
      script.onerror = () => this.state = 'blocked_or_failed';
      doc.head.append(script);
      return true;
    }
    send(event) {
      if (!this.initialized) return;
      const parameters = { ...event.params, send_to:this.id };
      // UTM bersih juga diteruskan sebagai field campaign GA4 yang resmi.
      if (event.params.source && event.params.source !== 'direct') parameters.campaign_source = event.params.source;
      if (event.params.medium) parameters.campaign_medium = event.params.medium;
      if (event.params.campaign) parameters.campaign_name = event.params.campaign;
      if (event.params.content) parameters.campaign_content = event.params.content;
      parameters.page_location = this.env.location.origin + this.env.location.pathname;
      parameters.page_referrer = this.env.referrerOrigin();
      if (event.name === 'page_view') parameters.page_title = event.params.page_id;
      this.env.window.gtag('event', event.name, parameters);
    }
    disable() {
      if (!this.initialized) return;
      this.env.window['ga-disable-' + this.id] = true;
      this.env.window.gtag('consent', 'update', { analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' });
    }
    enable() { if (!this.initialized) return this.initialize(); this.env.window['ga-disable-' + this.id] = false; this.env.window.gtag('consent','update',{analytics_storage:'granted'}); return true; }
  }

  function browserEnvironment() {
    let storage = null;
    try { storage = global.sessionStorage; } catch (_) {}
    return {
      window:global, document:global.document, location:global.location, storage,
      now:() => Date.now(), width:() => global.innerWidth,
      randomId:() => global.crypto?.randomUUID?.() || 's-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2),
      optedOut:() => global.navigator?.globalPrivacyControl === true || global.navigator?.doNotTrack === '1' || global.doNotTrack === '1',
      referrerOrigin:() => { try { return new URL(global.document.referrer).origin; } catch (_) { return ''; } }
    };
  }

  /** Seluruh komponen memanggil service ini, bukan gtag secara langsung. */
  class AnalyticsService {
    constructor(options = {}, environment = browserEnvironment()) {
      this.options = options; this.env = environment; this.pageId = ''; this.pageViewSent = false;
      this.readyListeners = new Set();
      this.enabled = options.enabled !== false && !(options.respectDoNotTrack && environment.optedOut());
      this.production = options.provider === 'ga4' && environment.location.protocol === 'https:' && (options.productionHosts || []).includes(environment.location.hostname);
      this.validId = /^G-[A-Z0-9]+$/.test(options.measurementId || '');
      this.local = new LocalAnalyticsAdapter(new AnalyticsStorage(environment.storage, options.storageKey || 'btc.analytics.preview.v1'), options.maxLocalEvents || 1000);
      this.sessionStore = new AnalyticsStorage(environment.storage, (options.storageKey || 'btc.analytics.preview.v1') + '.session');
      this.consentStore = new AnalyticsStorage(environment.storage, options.consentKey || 'btc.analytics.consent.v1');
      this.consent = this.consentStore.read('unknown');
      this.ga4 = new GA4AnalyticsAdapter(options.measurementId, environment);
      if (this.enabled && this.production && this.validId && this.consent === 'granted') this.ga4.enable();
    }
    get collecting() { return this.enabled && (!this.production || (this.validId && this.consent === 'granted')); }
    get status() {
      return { mode:this.production ? 'ga4' : 'local_preview', enabled:this.enabled, collecting:this.collecting, consent:this.consent, measurementId:this.options.measurementId || '', sdk:this.ga4.state };
    }
    beginPage(id) {
      const pageId = token(id) || 'unknown';
      if (this.pageId !== pageId) this.pageViewSent = false;
      this.pageId = pageId;
      if (!this.pageViewSent && this.track('page_view')) this.pageViewSent = true;
    }
    grantConsent() {
      this.consent = 'granted'; this.consentStore.write(this.consent);
      if (this.enabled && this.production && this.validId) this.ga4.enable();
      this.beginPage(this.pageId);
      this.readyListeners.forEach(listener => listener());
    }
    denyConsent() {
      this.consent = 'denied'; this.consentStore.write(this.consent); this.ga4.disable();
      this.readyListeners.forEach(listener => listener());
    }
    onReady(listener) { this.readyListeners.add(listener); return () => this.readyListeners.delete(listener); }
    session() {
      const now = this.env.now();
      let session = this.sessionStore.read();
      if (!session || !session.id || now - session.lastActivity > (this.options.sessionTimeoutMs || 1800000)) {
        const query = new URLSearchParams(this.env.location.search || '');
        let referrerHost = ''; try { referrerHost = new URL(this.env.referrerOrigin()).hostname; } catch (_) {}
        session = { id:this.env.randomId(), lastActivity:now, attribution:{
          source:token(query.get('utm_source')) || (referrerHost && referrerHost !== this.env.location.hostname ? referrerHost : 'direct'),
          medium:token(query.get('utm_medium')), campaign:token(query.get('utm_campaign')),
          content:token(query.get('utm_content')), referrer_host:referrerHost
        } };
      }
      session.lastActivity = now; this.sessionStore.write(session); return session;
    }
    /** Whitelist field; pesan form, teks profil, query mentah, email tidak diterima. */
    static cleanParams(parameters) {
      const result = {};
      for (const [key,value] of Object.entries(parameters || {})) {
        if (!PARAMS.has(key)) continue;
        if (typeof value === 'number' && Number.isFinite(value)) result[key] = Math.max(0, Math.round(value));
        else if (key === 'page_path' && typeof value === 'string' && /^\/[A-Za-z0-9_./-]*$/.test(value)) result[key] = value.slice(0,200);
        else if (token(value)) result[key] = value;
      }
      return result;
    }
    track(name, parameters = {}) {
      if (!this.collecting || !/^(page_view|btc_[a-z0-9_]{1,35})$/.test(name)) return null;
      const session = this.session();
      const width = this.env.width();
      const event = {
        name, timestamp:new Date(this.env.now()).toISOString(), session_id:session.id,
        params:AnalyticsService.cleanParams({
          ...session.attribution, page_id:this.pageId,
          page_path:this.env.location.pathname,
          viewport_category:width <= (this.options.breakpoints?.mobileMax ?? 700) ? 'mobile' : width <= (this.options.breakpoints?.tabletMax ?? 1100) ? 'tablet' : 'desktop',
          ...parameters
        })
      };
      if (!this.production || this.options.debugProduction) this.local.send(event);
      if (this.production) this.ga4.send(event);
      return event;
    }
    events() { return this.local.events(); }
    clearPreview() { this.local.clear(); this.sessionStore.clear(); }
  }

  /** Ringkasan lokal dan CSV; tidak mewakili keseluruhan pengguna produksi. */
  class AnalyticsReport {
    static summary(events) {
      const count = name => events.filter(event => event.name === name).length;
      const sessions = new Set(events.filter(event => event.name === 'page_view').map(event => event.session_id));
      const downloadSessions = new Set(events.filter(event => event.name === 'btc_demo_download_click').map(event => event.session_id));
      return { pageViews:count('page_view'), sessions:sessions.size, downloadClicks:count('btc_demo_download_click'), downloadClickSessionRate:sessions.size ? Math.round([...sessions].filter(id => downloadSessions.has(id)).length / sessions.size * 1000) / 10 : 0, totalEvents:events.length };
    }
    static csv(events) {
      const columns = ['timestamp','name','session_id',...PARAMS];
      const cell = value => { let text = String(value ?? ''); if (/^[=+\-@]/.test(text)) text = "'" + text; return '"' + text.replace(/"/g,'""') + '"'; };
      return [columns, ...events.map(event => columns.map(key => event[key] ?? event.params?.[key] ?? ''))].map(row => row.map(cell).join(',')).join('\r\n');
    }
  }
  Object.assign(BTC, { AnalyticsStorage, LocalAnalyticsAdapter, GA4AnalyticsAdapter, AnalyticsService, AnalyticsReport });
})(window);
