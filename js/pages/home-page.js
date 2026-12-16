/**
 * H. MAIN PAGE — KOMPOSISI KOMPONEN
 * RESPONSIBILITY: merangkai modul Main dan menyediakan feature ringkasan berita.
 * DOES NOT: mengimplementasikan ulang carousel atau menyimpan data karakter.
 * INBOUND: repository, router, dan settings. OUTBOUND: instance komponen Main.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC;
  class HomePage extends BTC.PageComposer {
    constructor(context, registry) { super(context, 'home', registry); }
  }

  class HomeNewsFeature extends BTC.Component {
    constructor(root, repository, router) { super(root); this.repository = repository; this.router = router; }
    mount() {
      this.carousel = new BTC.NewsCarousel(this.root, this.repository.mainNews(), () => this.renderNewsList());
      this.carousel.mount();
      return this;
    }
    renderNewsList() {
      const container = this.root.querySelector('.index-news-list');
      container.replaceChildren(...this.carousel.model.visibleItems(3).map(item => {
        const row = BTC.element('a', 'index-news-row');
        row.dataset.action = 'news-detail'; row.dataset.itemId = item.id;
        row.href = this.router.href('news', { news:item.id });
        row.append(BTC.element('span', 'badge', item.category === 'news' ? BTC.t('ui.news','News') : BTC.t('ui.notices','Notice')), BTC.element('span', '', item.title), BTC.element('time', '', item.date));
        return row;
      }));
    }
    destroy() { this.carousel?.destroy(); super.destroy(); }
  }
  Object.assign(BTC, { HomePage, HomeNewsFeature });
})(window);
