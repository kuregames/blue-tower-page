/**
 * J. TITIK MASUK / COMPOSITION ROOT
 * RESPONSIBILITY: membuat dependency sekali dan memilih controller halaman.
 * DOES NOT: mengisi konten, merender kartu, atau menulis logika arrow.
 * INBOUND: BTC_CONTENT, BTC_SETTINGS, dan body[data-btc-page].
 * OUTBOUND: instance halaman dan komponen bersama; destroy() melepas semuanya.
 * Script klasik berurutan dipakai agar tetap bisa dibuka tanpa bundler/framework.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC;
  class SiteApplication extends BTC.Component {
    constructor(root, content, settings) {
      super(root);
      this.locale = new BTC.LocaleService(settings.language, global.BTC_TRANSLATION_TABLE || []);
      BTC.locale = this.locale;
      document.documentElement.lang = this.locale.code;
      this.settings = this.locale.settings(settings);
      this.repository = new BTC.ContentRepository(this.locale.content(content));
      this.router = new BTC.SiteRouter(settings.routes, settings.pages, BTC.SiteRouter.navigationFor(settings), this.locale);
      this.directory = new BTC.FeatureDirectory();
      this.analytics = new BTC.AnalyticsService({ ...settings.analytics, breakpoints:settings.responsive });
      this.components = [];
    }
    mount() {
      this.root.classList.add('btc-site');
      const register = component => { component.mount(); this.components.push(component); return component; };
      register(new BTC.ResponsiveController(this.root, this.settings.responsive));
      register(new BTC.SocialLinks(this.root, this.settings));
      register(new BTC.AnalyticsController(this.root, this.analytics, this.repository, this.settings.analytics));
      register(new BTC.AnalyticsConsent(this.root, this.analytics));
      const dialog = register(new BTC.ContentDialog(this.root, this.settings, this.analytics));
      register(new BTC.SiteNavigation(this.root.querySelector('.site-header'), this.router, this.settings));
      register(new BTC.HeaderPanel(this.root.querySelector('.site-header'), this.settings));
      register(new BTC.SiteActions(this.root, this.repository, this.router, this.settings, dialog, this.directory));
      const name = this.root.dataset.btcPage;
      const main = this.root.querySelector('main');
      const context = { main, repository:this.repository, router:this.router, settings:this.settings, dialog, directory:this.directory, analytics:this.analytics };
      this.registry = BTC.createFeatureRegistry();
      this.page = register(name === 'home' ? new BTC.HomePage(context, this.registry) : new BTC.PageComposer(context, name, this.registry));
      register(new BTC.RevealController(this.root, this.settings.motion.reveal));
      register(new BTC.LanguageController(this.root, this.locale));
      this.listen(this.root, 'keydown', event => {
        const node = event.target.closest('[data-action][role="button"]');
        if (node && ['Enter', ' '].includes(event.key)) { event.preventDefault(); node.click(); }
      });
      this.root.dataset.btcReady = 'true';
      return this;
    }
    destroy() { this.components.splice(0).reverse().forEach(component => component.destroy()); delete this.root.dataset.btcReady; super.destroy(); }
  }
  BTC.SiteApplication = SiteApplication;
  BTC.app = new SiteApplication(document.body, global.BTC_CONTENT, global.BTC_SETTINGS).mount();
  BTC.analytics = BTC.app.analytics;
})(window);
