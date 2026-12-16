/**
 * I. WORLD, NEWS, DAN MEDIA
 * RESPONSIBILITY: controller halaman detail dan filter/paginasi daftar.
 * DOES NOT: menyalin isi data ke script atau mengubah susunan desain dasar.
 * INBOUND: repository dan settings. OUTBOUND: kartu, filter, dan jumlah item terlihat.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC;

  class WorldPage extends BTC.Carousel {
    constructor(root, repository, settings) {
      const items = repository.worlds();
      const requested = new URLSearchParams(global.location.search).get('world');
      super(root, items, { previous:'[data-world-page-prev]', next:'[data-world-page-next]', dots:'[data-world-page-dots]', initialIndex:Math.max(0,items.findIndex(item => item.id === requested)), motion:settings.motion.world });
      this.stage = root.querySelector('[data-world-page-stage]');
      this.copy = root.querySelector('[data-world-page-copy]');
      this.transitionTargets = [this.stage, this.copy];
    }
    mount() {
      this.listen(global,'popstate',()=>{
        const id = new URLSearchParams(global.location.search).get('world');
        const index = this.model.items.findIndex(item => item.id === id);
        this.select(Math.max(0,index),false);
      });
      return super.mount();
    }
    select(index, animate = true) {
      super.select(index,animate);
      if (!this.model.current) return;
      const url = new URL(global.location.href);
      url.searchParams.set('world',this.model.current.id);
      try { global.history.replaceState(null,'',url.href); } catch (_) {}
    }
    render() {
      const items = this.model.items, current = this.model.current;
      if (!current) { this.stage.hidden = true; this.copy.replaceChildren(BTC.element('p','',BTC.t('ui.emptyWorld','No world entries are available yet.'))); return; }
      this.stage.hidden = false;
      const at = offset => items[(this.model.index + offset + items.length) % items.length];
      [[-1,'prev','Previous'],[0,'active','Current'],[1,'next','Next']].forEach(([offset,key,label]) => {
        const item = at(offset), card = this.root.querySelector('[data-world-page-' + key + '-card]');
        const image = BTC.element('img'); image.src = item.image; image.alt = item.title;
        card.replaceChildren(image, BTC.element('h2', '', item.title), BTC.element('span', '', BTC.t('ui.'+key, label)));
      });
      const heading = BTC.element('h1', '', current.title); heading.id = 'world-title';
      const nodes = [BTC.element('p', 'eyebrow', 'Blue Tower Chronicle'), heading];
      if (current.quote) nodes.push(BTC.element('blockquote', '', '"' + current.quote + '"'));
      nodes.push(BTC.element('p', '', current.body || ''));
      this.copy.replaceChildren(...nodes);
    }
  }

  /** Filter/paginasi umum; subclass bertanggung jawab membuat satu kartu. */
  class CollectionPage extends BTC.Component {
    constructor(root, items, options) {
      super(root); this.items = items; this.options = options;
      this.activeFilter = options.initialFilter; this.limit = options.pageSize;
      this.grid = root.querySelector(options.grid);
      this.moreButton = root.querySelector('.more-button');
      this.filterButtons = [...root.querySelectorAll(options.filter)];
    }
    mount() {
      this.filterButtons.forEach(button => this.listen(button, 'click', () => {
        this.activeFilter = button.dataset[this.options.filterKey];
        this.limit = this.options.pageSize; this.render();
      }));
      this.listen(this.moreButton, 'click', () => { this.limit += this.options.pageSize; this.render(); });
      this.render(); return this;
    }
    render() {
      const matches = this.items.filter(item => this.activeFilter === 'all' || this.category(item) === this.activeFilter);
      this.grid.replaceChildren(...matches.slice(0, this.limit).map(item => this.card(item)));
      this.filterButtons.forEach(button => {
        const active = button.dataset[this.options.filterKey] === this.activeFilter;
        button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
      });
      if (this.moreButton) {
        this.moreButton.disabled = this.limit >= matches.length;
        this.moreButton.setAttribute('aria-disabled', String(this.moreButton.disabled));
        this.moreButton.title = this.moreButton.disabled ? BTC.t('ui.allShown','All available items are shown.') : BTC.t('ui.showMore','Show more items');
      }
    }
    category(item) { return item.category; }
    /** Deep link memilih filter dan halaman kartu yang benar sebelum dialog dibuka. */
    revealItem(id) {
      const item = this.items.find(record => record.id === id);
      if (!item) return null;
      this.activeFilter = this.category(item);
      const matches = this.items.filter(record => this.category(record) === this.activeFilter);
      this.limit = Math.ceil((matches.indexOf(item) + 1) / this.options.pageSize) * this.options.pageSize;
      this.render(); return item;
    }
    card() { throw new Error('Subclass CollectionPage harus menyediakan card().'); }
  }

  class NewsPage extends CollectionPage {
    constructor(root, repository, settings, dialog) {
      super(root, repository.newsEntries(), { grid:'.news-grid', filter:'[data-news-filter]', filterKey:'newsFilter', initialFilter:'all', pageSize:settings.pageSize.news });
      this.dialog = dialog;
    }
    mount() {
      super.mount();
      const item = this.revealItem(new URLSearchParams(global.location.search).get('news'));
      if (item) this.dialog?.news(item);
      return this;
    }
    card(item) {
      const li = BTC.element('li'); li.dataset.newsItem = ''; li.dataset.newsKind = item.category;
      const link = BTC.element('a', 'news-card'); link.href = '#'; link.dataset.action = 'article'; link.dataset.itemId = item.id;
      const image = BTC.element('img'); image.src = item.image; image.alt = item.title;
      const thumb = BTC.element('span', 'news-thumb'); thumb.append(image);
      const meta = BTC.element('span', 'news-meta'), row = BTC.element('span', 'news-meta-row');
      row.append(BTC.element('span', 'badge', item.category === 'news' ? BTC.t('ui.news','News') : BTC.t('ui.notices','Notices')), BTC.element('strong', 'news-title', item.title));
      meta.append(row, BTC.element('span', 'news-date', item.date)); link.append(thumb, meta); li.append(link); return li;
    }
  }

  class MediaPage extends CollectionPage {
    constructor(root, repository, settings, dialog) {
      const items = repository.mediaEntries();
      super(root, items, { grid:'.media-grid', filter:'[data-media-filter]', filterKey:'mediaFilter', initialFilter:'videos', pageSize:settings.pageSize.media });
      this.dialog = dialog;
    }
    mount() {
      super.mount();
      const item = this.revealItem(new URLSearchParams(global.location.search).get('media'));
      if (item) {
        if (item.mediaKind === 'videos') this.dialog?.video(item);
        else this.dialog?.image(item);
      }
      return this;
    }
    category(item) { return item.mediaKind === 'videos' ? 'videos' : item.category; }
    card(item) {
      const li = BTC.element('li'); li.dataset.mediaItem = ''; li.dataset.mediaKind = this.category(item);
      const link = BTC.element('a', 'media-card'); link.href = '#';
      link.dataset.action = item.mediaKind === 'videos' ? 'video' : 'image'; link.dataset.itemId = item.id;
      const thumb = BTC.element('span', 'media-thumb'), image = BTC.element('img');
      image.src = item.image; image.alt = item.title; thumb.append(image);
      if (item.mediaKind === 'videos') { const play = BTC.element('span', 'play-button'); play.setAttribute('aria-hidden', 'true'); thumb.append(play); }
      link.append(thumb, BTC.element('strong', 'media-title', item.title)); li.append(link); return li;
    }
  }

  Object.assign(BTC, { WorldPage, CollectionPage, NewsPage, MediaPage });
})(window);
