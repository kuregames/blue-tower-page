/**
 * M. CHARACTER FEATURE — PROFIL LENGKAP YANG BISA DIPASANG DI HALAMAN MANA PUN
 * RESPONSIBILITY: menyediakan markup profil lokal dan memakai CharacterPage sebagai controller.
 * DOES NOT: menyimpan data karakter kedua atau memaksa navigasi ke file character.html.
 * INBOUND: root modul, repository, router, settings. OUTBOUND: profil interaktif dalam root tersebut.
 * Template mempertahankan struktur/desain profil lama; isi datang dari repository yang sama.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC;
  const PROFILE_TEMPLATE = "<section class=\"character-page\" data-character-page>\n    <div class=\"character-bg-art\" data-character-bg></div>\n    <div class=\"character-map\" aria-hidden=\"true\"></div>\n\n    <figure class=\"character-portrait\">\n      <img data-character-art src=\"assets/image/character-01.png\" alt=\"Rei character portrait\">\n    </figure>\n\n    <article class=\"character-copy\" data-character-copy>\n      <p class=\"character-faction\" data-character-faction>Blue Door</p>\n      <h1 class=\"character-name\" data-character-name>Rei</h1>\n      <p class=\"character-quote\" data-character-quote>“The weakest door is still a way forward.”</p>\n      <p class=\"character-desc\" data-character-desc>Rei is an ordinary boy who enters the Blue Tower after a mysterious door appears during a desperate escape. With no inherited power, he survives by reading the battlefield and choosing the right cards at the right time.</p>\n      <button class=\"share-character\"><span>X</span>Share this character</button>\n    </article>\n\n    <div class=\"character-thumbs\">\n      <button class=\"thumb-arrow\" data-prev-character aria-label=\"Previous character\">‹</button>\n      <div class=\"thumb-list\" data-character-thumbs></div>\n      <button class=\"thumb-arrow\" data-next-character aria-label=\"Next character\">›</button>\n    </div>\n\n    <aside class=\"faction-rail\" aria-label=\"Faction filter\">\n      <button class=\"faction-card active\" data-faction-button=\"Blue Door\">\n        <img src=\"assets/image/faction-symbol-01.png\" alt=\"\">\n        <small>Blue Door</small>\n      </button>\n      <button class=\"faction-card\" data-faction-button=\"White Door\">\n        <img src=\"assets/image/faction-symbol-02.png\" alt=\"\">\n        <small>White Door</small>\n      </button>\n      <button class=\"faction-card\" data-faction-button=\"Black Door\">\n        <img src=\"assets/image/faction-symbol-03.png\" alt=\"\">\n        <small>Black Door</small>\n      </button>\n      <button class=\"faction-card\" data-faction-button=\"Others\">\n        <img src=\"assets/image/faction-symbol-01.png\" alt=\"\">\n        <small>Others</small>\n      </button>\n    </aside>\n  </section>";

  class CharacterFeature extends BTC.Component {
    constructor(root, context) { super(root); this.context = context; }
    mount() {
      if (this.root.matches('[data-profile-module]')) {
        this.profileRoot = this.root.closest('[data-character-page]');
      } else {
        this.root.classList.add('btc-character-host');
        this.root.innerHTML = PROFILE_TEMPLATE;
        this.profileRoot = this.root.querySelector('[data-character-page]');
      }
      const options = this.root.matches('[data-profile-module]') ? {} : { fragment:this.root.id };
      options.analytics = this.context.analytics;
      options.featureId = this.root.dataset.featureId;
      this.controller = new BTC.CharacterPage(this.profileRoot, this.context.repository, this.context.router, this.context.settings, options).mount();
      const share = this.profileRoot.querySelector('.share-character');
      if (share) share.dataset.action = 'share';
      return this;
    }
    /** View More memilih profil di tempat jika modul lengkap tersedia pada halaman. */
    selectCharacter(id) {
      if (!this.controller.selection.selectCharacter(id)) return false;
      this.controller.render(true);
      const target = this.root.matches('[data-profile-module]') ? this.profileRoot : this.root;
      target.scrollIntoView({ block:'start', behavior:global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return true;
    }
    destroy() { this.controller?.destroy(); super.destroy(); }
  }
  BTC.CharacterFeature = CharacterFeature;
})(window);
