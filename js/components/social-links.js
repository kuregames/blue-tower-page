/**
 * U. TAUTAN SOSIAL BERSAMA
 * RESPONSIBILITY: ikon dan URL resmi header/footer dari satu pengaturan.
 * DOES NOT: membuka dialog berbagi, bergabung Discord, atau mengubah halaman sementara.
 * INBOUND: settings.socialLinks dan footerSocials. OUTBOUND: tautan native yang dapat dibuka di tab baru.
 */
(function(global){
  'use strict';
  const BTC=global.BTC;
  // SVG tetap untuk ikon; nama dan URL tidak disisipkan sebagai HTML.
  const ICONS={
    YouTube:'<path fill-rule="evenodd" d="M7 5h10c4 0 5 1 5 7s-1 7-5 7H7c-4 0-5-1-5-7s1-7 5-7ZM10 8v8l6-4-6-4Z"/>',
    X:'<path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.2-8.3L1 2h6.3l4.5 5.9L18.9 2ZM17.9 20h1.7L6.4 4H4.6l13.3 16Z"/>',
    'itch.io':'<path d="m4 3-2 5v2c0 1 .6 2 2 2V21h16v-9c1.4 0 2-1 2-2V8l-2-5H4Zm1 2h14l1 3H4l1-3Zm1 8h12v6H6v-6Z"/><path d="M9 14h6l1 3h-2l-1-1h-2l-1 1H8l1-3Z"/>',
    Discord:'<path fill-rule="evenodd" d="M6 5c2-1 3-1 4-1l.5 1h3L14 4c1 0 2 0 4 1 2 3 3 6 3 10-2 2-4 3-5 3l-1-2c1 0 2-1 2-1-3 1-7 1-10 0 0 0 1 1 2 1l-1 2c-1 0-3-1-5-3 0-4 1-7 3-10Zm2 5a1.5 2 0 1 0 0 4 1.5 2 0 0 0 0-4Zm8 0a1.5 2 0 1 0 0 4 1.5 2 0 0 0 0-4Z"/>',
    Email:'<path fill-rule="evenodd" d="M2 4h20v16H2V4Zm2 2 8 6 8-6H4Zm0 3v9h16V9l-8 6-8-6Z"/>'
  };
  class SocialLinks extends BTC.Component {
    constructor(root,settings){super(root);this.settings=settings;}
    mount(){
      this.root.querySelectorAll('[data-social-key]').forEach(link=>this.configure(link,link.dataset.socialKey));
      this.root.querySelectorAll('.socials,.footer-socials').forEach(container=>{
        const keys=[...(this.settings.footerSocials||['YouTube','X','itch.io','Discord'])];
        if(this.settings.socialLinks?.Email&&!keys.includes('Email'))keys.push('Email');
        const links=keys.filter(key=>this.settings.socialLinks?.[key]).map(key=>this.configure(BTC.element('a'),key));
        container.replaceChildren(...links);
      });
      return this;
    }
    configure(link,key){
      link.dataset.socialKey=key;link.classList.add('btc-social-link');
      link.setAttribute('aria-label',key==='X'?'X / Twitter':key);link.title=key==='X'?'X / Twitter':key;
      const href=BTC.safeUrl(this.settings.socialLinks?.[key]);
      if(href){link.href=href;link.target='_blank';link.rel='noopener noreferrer';link.removeAttribute('aria-disabled');}
      else{link.removeAttribute('href');link.setAttribute('aria-disabled','true');}
      // Tidak ada data-action: klik tengah, keyboard, dan open-in-new-tab tetap bekerja native.
      delete link.dataset.action;
      if(ICONS[key])link.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="currentColor">'+ICONS[key]+'</svg>';
      else link.textContent=key;
      return link;
    }
  }
  BTC.SocialLinks=SocialLinks;
})(window);
