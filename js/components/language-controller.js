/**
 * R. PEMILIH BAHASA DAN TEKS TAMPILAN
 * RESPONSIBILITY: menu globe, akses keyboard, dan label halaman bersama.
 * DOES NOT: menerjemahkan otomatis atau menggandakan isi World/Characters/News/Media.
 * INBOUND: LocaleService dan root DOM. OUTBOUND: label lokal dan navigasi lang yang dipilih.
 */
(function(global){
  'use strict';
  const BTC=global.BTC;
  class LanguageController extends BTC.Component {
    constructor(root,locale){super(root);this.locale=locale;this.opened=false;}
    mount(){
      this.renderChrome();
      this.toggle=this.root.querySelector('.header-actions [aria-label="Language"]');
      if(!this.toggle)this.toggle=this.root.querySelector('[data-language-toggle]');
      if(!this.toggle)return this;
      delete this.toggle.dataset.action;this.toggle.dataset.languageToggle='';
      if(!this.locale.enabled){this.toggle.hidden=true;return this;}
      this.wrapper=BTC.element('div','btc-language-control');this.toggle.before(this.wrapper);
      this.menu=BTC.element('div','btc-language-menu');this.menu.id='btc-language-menu';
      this.menu.setAttribute('role','menu');this.menu.setAttribute('aria-label',BTC.t('ui.language','Language'));
      this.menu.hidden=true;
      this.toggle.type='button';this.toggle.setAttribute('aria-haspopup','menu');this.toggle.setAttribute('aria-controls',this.menu.id);
      this.toggle.setAttribute('aria-expanded','false');this.toggle.setAttribute('aria-label',BTC.t('ui.language','Language'));
      this.toggle.title=BTC.t('ui.language','Language')+' — '+this.locale.available.find(item=>item.code===this.locale.code)?.label;
      this.toggle.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M2.5 12h19M4 6.5h16M4 17.5h16"/></svg>';
      this.buttons=this.locale.available.map(item=>{
        const button=BTC.element('button','',item.label);button.type='button';button.lang=item.code;button.dataset.language=item.code;
        button.setAttribute('role','menuitemradio');button.setAttribute('aria-checked',String(item.code===this.locale.code));button.tabIndex=item.code===this.locale.code?0:-1;
        this.listen(button,'click',()=>{
          if(item.code===this.locale.code){this.setOpen(false,true);return;}
          const url=this.locale.choose(item.code,global.location.href);
          if(url)global.location.assign(url);
        });return button;
      });
      this.menu.append(...this.buttons);this.wrapper.append(this.toggle,this.menu);
      this.listen(this.toggle,'click',()=>this.setOpen(!this.opened));
      this.listen(this.toggle,'keydown',event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();this.setOpen(true);}});
      this.listen(this.menu,'keydown',event=>{
        const index=this.buttons.indexOf(document.activeElement);
        let next=index;
        if(event.key==='ArrowDown')next=(index+1)%this.buttons.length;
        else if(event.key==='ArrowUp')next=(index-1+this.buttons.length)%this.buttons.length;
        else if(event.key==='Home')next=0;else if(event.key==='End')next=this.buttons.length-1;
        else if(event.key==='Escape'){event.preventDefault();this.setOpen(false,true);return;}else return;
        event.preventDefault();this.focusItem(next);
      });
      this.listen(document,'click',event=>{if(!this.wrapper.contains(event.target))this.setOpen(false);});
      this.listen(this.wrapper,'focusout',event=>{if(!this.wrapper.contains(event.relatedTarget))this.setOpen(false);});
      return this;
    }
    focusItem(index){this.buttons.forEach((button,i)=>button.tabIndex=i===index?0:-1);this.buttons[index]?.focus();}
    setOpen(open,restore=false){
      if(!this.menu)return;this.opened=open;this.menu.hidden=!open;this.toggle.setAttribute('aria-expanded',String(open));
      if(open)this.focusItem(Math.max(0,this.locale.available.findIndex(item=>item.code===this.locale.code)));
      else if(restore)this.toggle.focus();
    }
    renderChrome(){
      const set=(selector,key,fallback)=>this.root.querySelectorAll(selector).forEach(node=>node.textContent=BTC.t(key,fallback));
      const nav={home:['home','Main'],world:['world','World'],characters:['characters','Characters'],news:['news','News'],media:['media','Media']};
      const files={'index.html':'home','index2.html':'home','world.html':'world','character.html':'characters','news.html':'news','media.html':'media'};
      this.root.querySelectorAll('.nav a').forEach(link=>{
        const filename=new URL(link.href,global.location.href).pathname.split('/').pop();
        // Rute Characters yang diarahkan ke profil Main tetap memakai label Characters.
        const name=link.dataset.navPage||({Main:'home',World:'world',Characters:'characters',News:'news',Media:'media'}[link.textContent.trim()])||files[filename];
        if(nav[name]){link.dataset.navPage=name;link.textContent=BTC.t('ui.'+nav[name][0],nav[name][1]);}
      });
      for(const [key,value]of Object.entries(nav))set('#'+key+' > .title','ui.'+value[0],value[1]);
      // Label header dimiliki HeaderPanel; komponen ini melokalkan tombol pada isi halaman.
      set('[data-action="downloads"]:not([data-header-cta])','ui.download','Download Demo');set('[data-action="playtest"]:not([data-header-cta])','ui.playtest','Apply for CBT');
      set('[data-action="view-character"]','ui.viewMore','View More');set('[data-action="news-page"]','ui.viewAll','View All');
      this.root.querySelectorAll('.share-character').forEach(button=>button.replaceChildren(BTC.element('span','','X'),document.createTextNode(BTC.t('ui.shareCharacter','Share this character'))));
      const filters={all:'All',news:'News',notices:'Notices',videos:'Videos',visuals:'Visuals',comics:'Comics',stamps:'Stamps'};
      for(const [key,value]of Object.entries(filters))set('[data-news-filter="'+key+'"] span,[data-media-filter="'+key+'"] span','ui.'+key,value);
      set('.more-button span','ui.more','More +');
      set('.index-featured-card > .badge','ui.featured','Featured');
      this.root.querySelectorAll('footer > p').forEach(node=>node.textContent=node.textContent.replace('All Rights Reserved.',BTC.t('ui.rights','All Rights Reserved.')));
      const assistive={'.nav':['primaryNavigation','Primary navigation'],'.brand':['home','Main'],'[data-news-filter]':['newsFilter','News filter'],'[data-media-filter]':['mediaFilter','Media filter'],'.faction-rail':['factionFilter','Faction filter']};
      for(const [selector,[key,value]]of Object.entries(assistive)){
        const target=selector.startsWith('[data-')?this.root.querySelector(selector)?.closest('.page-tabs'):this.root.querySelector(selector);
        target?.setAttribute('aria-label',BTC.t('ui.'+key,value));
      }
      const extraArrows={'[data-news-prev]':['previousNews','Previous featured news'],'[data-news-next]':['nextNews','Next featured news'],'[data-video-prev]':['previousVideos','Previous videos'],'[data-video-next]':['nextVideos','Next videos'],'[data-asset-prev]':['previousAssets','Previous media assets'],'[data-asset-next]':['nextAssets','Next media assets']};
      for(const [selector,[key,value]]of Object.entries(extraArrows))this.root.querySelectorAll(selector).forEach(node=>node.setAttribute('aria-label',BTC.t('ui.'+key,value)));
      for(const [key,label]of Object.entries({notifications:'Notifications',share:'Share',music:'Music'}))this.root.querySelectorAll('.header-actions [data-action="'+key+'"]').forEach(button=>button.setAttribute('aria-label',BTC.t('ui.'+key,label)));
      const footer={'Privacy Policy':'privacy','Terms of Service':'terms','Cookie Policy':'cookies','Fan Content Guidelines':'fanGuidelines','Service Agreement':'agreement'};
      this.root.querySelectorAll('.footer-links a').forEach(link=>{const key=footer[link.textContent.trim()];if(key)link.textContent=BTC.t('ui.'+key,link.textContent.trim());});
      const labels={'[data-world-prev],[data-world-page-prev]':['previousWorld','Previous world'],'[data-world-next],[data-world-page-next]':['nextWorld','Next world'],'[data-character-prev],[data-prev-character]':['previousCharacter','Previous character'],'[data-character-next],[data-next-character]':['nextCharacter','Next character'],'[data-hero-prev]':['previousHero','Previous hero wallpaper'],'[data-hero-next]':['nextHero','Next hero wallpaper'],'.hero-play':['playVideo','Play video']};
      for(const [selector,[key,value]]of Object.entries(labels))this.root.querySelectorAll(selector).forEach(node=>node.setAttribute('aria-label',BTC.t('ui.'+key,value)));
      const page=this.root.dataset.btcPage;const pageKey=page==='character'?'characters':page;
      if(nav[pageKey])document.title=BTC.t('ui.'+nav[pageKey][0],nav[pageKey][1])+' | Blue Tower Chronicle';
    }
    destroy(){if(this.wrapper){this.wrapper.before(this.toggle);this.wrapper.remove();}super.destroy();}
  }
  BTC.LanguageController=LanguageController;
})(window);
