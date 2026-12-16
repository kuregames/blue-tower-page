/**
 * C. MODEL DAN REPOSITORY — LOGIKA TANPA TAMPILAN
 * RESPONSIBILITY: validasi data, pemilihan item, dan pemilihan faction/karakter.
 * DOES NOT: menyentuh HTML, CSS, animasi, atau navigasi browser.
 * INBOUND: BTC_CONTENT dan id pilihan. OUTBOUND: record atau pilihan berikutnya.
 * Class di file ini dapat diuji tanpa browser.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC = global.BTC || {};

  /** Menyediakan satu sumber data untuk Main dan halaman detail. */
  class ContentRepository {
    constructor(content) {
      this.content = content;
      this.validate();
    }

    /** Gagal dengan pesan yang jelas jika id ganda atau factionId salah ketik. */
    validate() {
      for (const name of ['hero', 'characters', 'factions', 'worldDetails', 'news', 'videos', 'assets']) {
        const list = this.content[name];
        if (!Array.isArray(list)) throw new Error('Data harus berupa daftar: ' + name);
        const ids = new Set();
        list.forEach(item => {
          if (!item.id || ids.has(item.id)) throw new Error('id kosong atau ganda di ' + name + ': ' + item.id);
          ids.add(item.id);
        });
      }
      this.content.characters.forEach(character => {
        if (!this.faction(character.factionId)) throw new Error('Faction tidak ditemukan untuk ' + character.id + ': ' + character.factionId);
      });
      const mediaIds = [...this.list('videos'), ...this.list('assets')].map(item => item.id);
      if (new Set(mediaIds).size !== mediaIds.length) throw new Error('ID Media harus unik lintas videos dan assets.');
    }

    list(name) { return this.content[name] || []; }
    character(id) { return this.list('characters').find(item => item.id === id) || null; }
    /** Satu video play style milik karakter; tidak memakai video karakter lain sebagai pengganti. */
    characterPlayStyle(id) {
      const character = this.character(id);
      const style = character?.playStyle;
      if (!style || style.enabled === false) return null;
      return {
        id:'character-' + character.id + '-play-style',
        characterId:character.id,
        label:style.label || 'Unique Play Style',
        title:style.title || character.name + ' — ' + (style.label || 'Unique Play Style'),
        source:style.source || ''
      };
    }
    faction(id) { return this.list('factions').find(item => item.id === id) || null; }
    members(factionId) { return this.list('characters').filter(item => item.factionId === factionId); }
    /** Main dan profil memakai roster yang sama; karakter baru langsung tersedia pada keduanya. */
    mainCharacters() { return this.list('characters'); }
    /** Satu aturan publikasi untuk ringkasan dan halaman detail. */
    published(name) { return this.list(name).filter(item => item.published !== false); }
    worlds() { return this.published('worldDetails'); }
    world(id) { return this.worlds().find(item => item.id === id) || null; }
    newsEntries() { return this.published('news'); }
    mainNews() { return this.newsEntries(); }
    /** Projection hanya menambahkan jenis pemutar; data editor tetap satu record. */
    mediaEntries(kind) {
      if (kind === 'videos' || kind === 'assets') return this.published(kind);
      return [
        ...this.published('videos').map(item => ({ ...item, mediaKind:'videos' })),
        ...this.published('assets').map(item => ({ ...item, mediaKind:'image' }))
      ];
    }
  }

  /** Menyimpan pilihan carousel. index=-1 berarti daftar kosong. */
  class SelectionModel {
    #index = -1;
    constructor(items, initialIndex = 0) {
      this.items = items.slice();
      this.select(initialIndex);
    }
    get index() { return this.#index; }
    get current() { return this.items[this.#index] || null; }
    get canMove() { return this.items.length > 1; }
    /** Jendela thumbnail mengikuti pilihan aktif tanpa membuat baris melebar. */
    visibleItems(count = 3) {
      if (!this.items.length) return [];
      const size = Math.max(1, Math.min(this.items.length, Math.floor(Number(count)) || 1));
      const start = Math.max(0, Math.min(this.index - Math.floor(size / 2), this.items.length - size));
      return this.items.slice(start, start + size);
    }
    select(index) {
      const length = this.items.length;
      this.#index = length ? ((index % length) + length) % length : -1;
      return this.current;
    }
    next() { return this.select(this.#index + 1); }
    previous() { return this.select(this.#index - 1); }
  }

  /**
   * Menjaga karakter aktif selalu menjadi anggota faction aktif.
   * Arrow memilih anggota berikutnya; tidak menggeser nomor awal thumbnail.
   */
  class CharacterSelection {
    constructor(repository, factionId, characterId) {
      this.repository = repository;
      this.factionId = null;
      this.characterId = null;
      this.setFaction(factionId);
      if (characterId) this.selectCharacter(characterId);
    }
    get members() { return this.repository.members(this.factionId); }
    get current() { return this.repository.character(this.characterId); }
    get canMove() { return this.members.length > 1; }

    setFaction(id) {
      if (!this.repository.faction(id)) return false;
      this.factionId = id;
      this.characterId = this.members[0]?.id || null;
      return true;
    }

    selectCharacter(id) {
      const character = this.repository.character(id);
      if (!character) return false;
      this.factionId = character.factionId;
      this.characterId = character.id;
      return true;
    }

    move(direction) {
      const members = this.members;
      if (!members.length) return null;
      const index = members.findIndex(item => item.id === this.characterId);
      this.characterId = members[((index + direction) % members.length + members.length) % members.length].id;
      return this.current;
    }

    /** Ambil jendela thumbnail yang selalu menyertakan pilihan aktif. */
    visibleMembers(count) {
      const members = this.members;
      const size = Math.max(1, Math.floor(count));
      const index = Math.max(0, members.findIndex(item => item.id === this.characterId));
      const start = Math.min(Math.max(0, index - Math.floor(size / 2)), Math.max(0, members.length - size));
      return members.slice(start, start + size);
    }
  }

  /** Membentuk URL dari konfigurasi; satu tempat untuk migrasi index2 ke index. */
  class SiteRouter {
    constructor(routes, pages = {}, navigation = {}, locale = null) { this.routes = routes; this.pages = pages; this.navigation = navigation; this.locale = locale; }
    /** Profil lengkap di Main dapat menjadi tujuan menu Characters secara otomatis. */
    static navigationFor(settings) {
      const navigation = { ...(settings.navigation || {}) };
      const profile = settings.features?.home?.find(item => item.type === 'character-profile' && item.enabled !== false);
      if (profile && settings.pages?.home !== false && !Object.prototype.hasOwnProperty.call(navigation, 'characters')) {
        const existingAnchor = /^#[A-Za-z][\w:.-]*$/.test(profile.target || '') ? profile.target.slice(1) : null;
        navigation.characters = { page:'home', feature:existingAnchor || profile.id };
      }
      return navigation;
    }
    destination(page) {
      const override = this.navigation[page];
      return override && typeof override === 'object' ? override : { page };
    }
    isPageEnabled(page) { return this.pages[page] !== false; }
    isEnabled(page) { return this.isPageEnabled(this.destination(page).page); }
    href(page, parameters = {}) {
      const destination = this.destination(page);
      const path = this.routes[destination.page];
      if (!path) throw new Error('Rute tidak ditemukan: ' + page);
      const values = { ...parameters };
      if (this.locale?.enabled) values.lang = this.locale.code;
      const query = new URLSearchParams(values).toString();
      const fragment = destination.feature ? '#' + encodeURIComponent(destination.feature) : '';
      return path + (query ? '?' + query : '') + fragment;
    }
    characterHref(id) { return this.href('characters', { character: id }); }
    go(page, parameters = {}) {
      if (!this.isEnabled(page)) return false;
      global.location.assign(this.href(page, parameters));
      return true;
    }
  }

  Object.assign(BTC, { ContentRepository, SelectionModel, CharacterSelection, SiteRouter });
})(window);
