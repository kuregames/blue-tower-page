/**
 * V. PANEL HEADER BERSAMA
 * RESPONSIBILITY: mengatur label, aksi, dan visibilitas tombol utama header semua halaman.
 * DOES NOT: mengunduh file, membuka dialog, mengatur menu bahasa, atau mengubah tata letak.
 * INBOUND: root header, settings.header.cta, dan kamus melalui BTC.t().
 * OUTBOUND: label terjemahan, data-action, dan status tombol untuk SiteActions.
 */
(function (global) {
  'use strict';
  const BTC = global.BTC;
  // Mode menyatukan label dan aksi agar tombol Download tidak membuka pendaftaran CBT.
  const MODES = Object.freeze({
    downloads: { action:'downloads', key:'ui.download', label:'Download Demo' },
    playtest: { action:'playtest', key:'ui.playtest', label:'Apply for CBT' }
  });

  class HeaderPanel extends BTC.Component {
    constructor(root, settings) {
      super(root);
      this.settings = settings;
    }
    mount() { this.render(); return this; }
    /** Panggil render() lagi jika konfigurasi header diperbarui saat aplikasi berjalan. */
    render() {
      const button = this.root?.querySelector('[data-header-cta], .header-actions .cta');
      if (!button) return;
      const options = this.settings.header?.cta || {};
      const mode = Object.prototype.hasOwnProperty.call(MODES, options.mode) ? options.mode : 'downloads';
      const preset = MODES[mode];
      const enabled = options.enabled !== false;
      button.type = 'button';
      button.dataset.headerCta = '';
      button.dataset.headerMode = mode;
      button.hidden = !enabled;
      button.disabled = !enabled;
      button.setAttribute('aria-disabled', String(!enabled));
      button.textContent = BTC.t(preset.key, preset.label);
      button.setAttribute('aria-label', button.textContent);
      if (enabled) button.dataset.action = preset.action;
      else delete button.dataset.action;
    }
  }
  BTC.HeaderPanel = HeaderPanel;
})(window);
