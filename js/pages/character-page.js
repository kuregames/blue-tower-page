/**
 * G. HALAMAN CHARACTERS — CONTROLLER DAN VIEW
 * RESPONSIBILITY: CharacterPage menghubungkan model dengan CharacterProfileView.
 * DOES NOT: menyalin data karakter ke HTML atau menentukan lore baru.
 * INBOUND: ContentRepository, CharacterSelection, settings, dan query URL.
 * OUTBOUND: profil, filter faction, thumbnail, status arrow, dan URL profil.
 */
(function (global) {
  'use strict';
  const { Component, MotionController, CharacterSelection, element, t } = global.BTC;

  /** Mengurus DOM profil; keputusan karakter aktif tetap menjadi tugas model. */
  class CharacterProfileView {
    constructor(root, repository, labels) {
      this.root = root;
      this.repository = repository;
      this.labels = labels;
      this.art = root.querySelector('[data-character-art]');
      this.background = root.querySelector('[data-character-bg]');
      this.map = root.querySelector('.character-map');
      this.thumbnails = root.querySelector('[data-character-thumbs]');
      this.rail = root.querySelector('.faction-rail');
      this.previousButton = root.querySelector('[data-prev-character]');
      this.nextButton = root.querySelector('[data-next-character]');
    }
    mount() {
      // Tambahan lokal pada copy profil; juga berlaku saat profil dipasang di Main.
      this.playStyleButton = element('button', 'btc-character-play-style');
      this.playStyleButton.type = 'button';
      this.playStyleButton.dataset.action = 'character-play-style';
      this.playStyleButton.setAttribute('aria-haspopup', 'dialog');
      this.playStyleButton.hidden = true;
      const share = this.root.querySelector('.share-character');
      if (share) share.before(this.playStyleButton);
      else this.root.querySelector('[data-character-copy]').append(this.playStyleButton);
      this.rail.replaceChildren(...this.repository.list('factions').map(faction => {
        const button = element('button', 'faction-card');
        button.type = 'button'; button.dataset.factionId = faction.id;
        const image = element('img'); image.src = faction.symbol; image.alt = '';
        button.append(image, element('small', '', faction.name));
        return button;
      }));
      return this;
    }
    render(selection, thumbnailCount, animate) {
      const character = selection.current;
      const playStyle = this.repository.characterPlayStyle(character?.id);
      this.playStyleButton.hidden = !playStyle;
      this.playStyleButton.disabled = !playStyle;
      this.playStyleButton.textContent = playStyle ? '▶ ' + playStyle.label : '';
      this.playStyleButton.setAttribute('aria-label', playStyle ? playStyle.label + ' — ' + character.name : 'Unique Play Style');
      if (playStyle) this.playStyleButton.dataset.characterId = character.id;
      else delete this.playStyleButton.dataset.characterId;
      const faction = this.repository.faction(selection.factionId);
      this.root.querySelector('[data-character-name]').textContent = character?.name || faction?.name || '';
      this.root.querySelector('[data-character-faction]').textContent = faction?.name || '';
      const quote = this.root.querySelector('[data-character-quote]');
      quote.textContent = character?.quote || ''; quote.hidden = !character?.quote;
      this.root.querySelector('[data-character-desc]').textContent = character ? character.description : this.labels.emptyFaction;
      this.art.hidden = !character;
      this.root.classList.toggle('btc-empty-faction', !character);
      if (character) {
        this.art.src = character.art; this.art.alt = character.name + ' character portrait';
        this.art.style.scale = String(character.profileArt?.scale ?? 1);
        this.art.style.objectPosition = character.profileArt?.position || 'bottom center';
        this.background.style.backgroundImage = 'url(' + JSON.stringify(character.background) + ')';
        this.map.style.setProperty('--character-map-color-start', character.mapColorStart || 'rgba(219,239,255,.94)');
        this.map.style.setProperty('--character-map-color-end', character.mapColorEnd || 'rgba(247,251,255,.98)');
        this.art.classList.remove('is-entering'); this.background.classList.remove('is-entering');
        if (animate) {
          void this.art.offsetWidth;
          this.art.classList.add('is-entering'); this.background.classList.add('is-entering');
        }
      }
      this.rail.querySelectorAll('[data-faction-id]').forEach(button => {
        const active = button.dataset.factionId === selection.factionId;
        button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
      });
      [this.previousButton, this.nextButton].forEach(button => {
        button.disabled = !selection.canMove;
        button.setAttribute('aria-disabled', String(button.disabled));
      });
      const share = this.root.querySelector('.share-character');
      if (share) share.hidden = !character;
      this.renderThumbnails(selection, thumbnailCount);
    }
    renderThumbnails(selection, thumbnailCount) {
      this.thumbnails.replaceChildren(...selection.visibleMembers(thumbnailCount).map(character => {
        const active = character.id === selection.characterId;
        const button = element('button', 'thumb' + (active ? ' active' : ''));
        button.type = 'button'; button.dataset.characterId = character.id;
        button.setAttribute('aria-label', t('ui.selectCharacter','Select {name}',{name:character.name}));
        button.setAttribute('aria-pressed', String(active));
        // Template dekorasi tetap memakai class desain semula.
        button.innerHTML = '<span class="thumb-frame"></span><span class="thumb-artwork"></span><span class="thumb-line"></span><span class="thumb-ring"></span>';
        const image = element('img'); image.src = character.thumbnail; image.alt = character.name + ' thumbnail';
        button.querySelector('.thumb-artwork').append(image);
        return button;
      }));
    }
  }

  /** Mengurus alur pilihan dan lifecycle, tanpa menulis ulang markup profil. */
  class CharacterPage extends Component {
    constructor(root, repository, router, settings, options = {}) {
      super(root); Object.assign(this, { repository, router, settings, options });
      this.view = new CharacterProfileView(root, repository, settings.labels);
      this.motion = new MotionController(settings.motion.profile);
      const query = new URLSearchParams(global.location.search);
      const requested = repository.character(query.get('character'));
      const fallback = repository.character(settings.defaultCharacterId);
      const factionId = requested?.factionId || (repository.faction(query.get('faction')) ? query.get('faction') : settings.defaultFactionId);
      this.selection = new CharacterSelection(repository, factionId, requested?.id || (!query.has('faction') ? fallback?.id : null));
      if (!this.selection.factionId && repository.list('factions').length) this.selection.setFaction(repository.list('factions')[0].id);
    }
    mount() {
      this.view.mount();
      this.listen(this.view.rail, 'click', event => {
        const button = event.target.closest('[data-faction-id]');
        if (button && this.selection.setFaction(button.dataset.factionId)) this.render(true);
      });
      this.listen(this.view.thumbnails, 'click', event => {
        const button = event.target.closest('[data-character-id]');
        if (button && this.selection.selectCharacter(button.dataset.characterId)) this.render(true);
      });
      this.listen(this.view.previousButton, 'click', () => this.move(-1));
      this.listen(this.view.nextButton, 'click', () => this.move(1));
      this.listen(global, 'resize', () => this.view.renderThumbnails(this.selection, this.thumbnailCount()));
      this.listen(global, 'popstate', () => {
        const query = new URLSearchParams(global.location.search);
        if (query.get('character')) this.selection.selectCharacter(query.get('character'));
        else if (query.get('faction')) this.selection.setFaction(query.get('faction'));
        this.render(false);
      });
      this.render(false, false);
      return this;
    }
    thumbnailCount() {
      const responsive = this.settings.responsive;
      if (global.innerWidth <= responsive.mobileMax) return responsive.thumbnails.mobile;
      if (global.innerWidth <= responsive.tabletMax) return responsive.thumbnails.tablet;
      return responsive.thumbnails.desktop;
    }
    move(direction) {
      if (!this.selection.canMove) return;
      this.selection.move(direction);
      this.render(true);
    }
    render(animate, updateUrl = true) {
      // Cegah membuka video profil lama ketika transisi karakter sedang berjalan.
      this.view.playStyleButton.disabled = true;
      this.motion.run([this.root], 'is-changing', () => {
        this.view.render(this.selection, this.thumbnailCount(), animate && this.motion.enabled);
        if (animate && this.selection.current) this.options.analytics?.track('btc_character_select', {
          character_id:this.selection.characterId, faction_id:this.selection.factionId, feature_id:this.options.featureId
        });
      }, animate);
      if (updateUrl) {
        const url = new URL(global.location.href);
        url.searchParams.delete('character'); url.searchParams.delete('faction');
        if (this.selection.characterId) url.searchParams.set('character', this.selection.characterId);
        else if (this.selection.factionId) url.searchParams.set('faction', this.selection.factionId);
        if (this.options.fragment) url.hash = this.options.fragment;
        try { global.history.replaceState(null, '', url.href); } catch (_) { /* file:// dapat membatasi History API. */ }
      }
    }
    destroy() { this.motion.destroy(); this.view.playStyleButton?.remove(); super.destroy(); }
  }

  Object.assign(global.BTC, { CharacterProfileView, CharacterPage });
})(window);
