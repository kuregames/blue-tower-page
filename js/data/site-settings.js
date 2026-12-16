/**
 * B. PENGATURAN WEBSITE — EDIT DI SINI UNTUK MENGUBAH PERILAKU
 * RESPONSIBILITY: menyimpan rute, tombol, animasi, dan jumlah thumbnail.
 * DOES NOT: mengisi lore atau mengganti struktur HTML.
 * INBOUND: pilihan editor. OUTBOUND: konfigurasi yang dibaca class komponen.
 * Semua waktu memakai milidetik: 1000 = satu detik.
 */
window.BTC_SETTINGS = {
  // B1. Saat migrasi final: ubah home menjadi "index.html", lalu rename HTML.
  routes: {
    home: 'index.html', world: 'world.html', characters: 'character.html',
    news: 'news.html', media: 'media.html'
  },
  // B1a. Halaman dan section adalah dua pengaturan terpisah.
  // false pada pages menyembunyikan halaman dari menu dan mematikan navigasi ke sana.
  pages: { home:true, world:true, characters:true, news:true, media:true },
  // Opsional: override tujuan menu, misalnya characters:{page:'home',feature:'profil-main'}.
  // Jika profil lengkap dipasang di Main, tujuan Characters mengikuti section itu
  // secara otomatis. Isi characters:false di sini untuk mempertahankan halaman terpisah.
  navigation: {},

  // Q. BAHASA. Terjemahan manual: translation-editor.html; kolom mengikuti daftar bahasa.
  language: {
    enabled:true, default:'en', storageKey:'btc.language.v1',
    available:[
      {code:'en',label:'English'}, {code:'id',label:'Bahasa Indonesia'},
      {code:'ja',label:'日本語'}, {code:'zh',label:'简体中文'},
      {code:'ko',label:'한국어'}
    ]
  },

  // N. ANALYTICS. GA4 hanya aktif pada domain produksi dan setelah persetujuan.
  // localhost/file preview memakai meter lokal; event uji tidak dikirim ke GA4.
  analytics: {
    enabled:true, provider:'ga4', measurementId:'G-RLSX6VBMPZ',
    productionHosts:['kuregames.com','www.kuregames.com'],
    respectDoNotTrack:true, maxLocalEvents:1000,
    storageKey:'btc.analytics.preview.v1', consentKey:'btc.analytics.consent.v1',
    sessionTimeoutMs:1800000,
    scrollMilestones:[25,50,75,90], sectionMinimumMs:1000,
    debugProduction:false
  },

  // B1b. MODUL PER HALAMAN. Urutan daftar = urutan section pada halaman.
  // enabled:false menyembunyikan section tanpa menghapus data atau file aslinya.
  // Untuk mengganti section: ubah type menjadi 'content' dan isi content-nya.
  // Lihat docs/MODUL_DAN_FEATURE.md untuk contoh penambahan/penggantian.
  features: {
    home: [
      { id:'hero', type:'hero', enabled:true },
      { id:'world', type:'world-preview', enabled:true },
      { id:'characters', type:'character-preview', enabled:true },
      { id:'news', type:'news-preview', enabled:true },
      { id:'media', type:'media-preview', enabled:true }
    ],
    character: [
      { id:'profile', type:'character-profile', enabled:true, parts:{ factions:true, selector:true, share:true, playstyle:true } }
    ],
    world: [
      { id:'world-detail', type:'world-detail', enabled:true, parts:{ carousel:true, copy:true } }
    ],
    news: [
      { id:'news-list', type:'news-list', enabled:true, parts:{ filters:true, pagination:true } }
    ],
    media: [
      { id:'media-list', type:'media-list', enabled:true, parts:{ filters:true, pagination:true } }
    ]
  },
  defaultCharacterId: 'rei',
  defaultFactionId: 'blue-door',

  // V. PANEL HEADER — berlaku sama pada Main, World, Characters, News, dan Media.
  // mode:'downloads' = Download Demo + dialog platform. mode:'playtest' = Apply for CBT.
  // enabled:false menyembunyikan tombol. Label bahasa mengikuti tabel terjemahan.
  header: { cta: { enabled:false, mode:'downloads' } },

  // B2. Tombol. URL dipertahankan dari source halaman demo sementara.
  // Tautan ini belum diverifikasi ulang sebagai bagian dari refactor kode.
  downloads: [
    { label: 'Windows', url: 'https://github.com/kuregames/blue-tower-page/releases/download/v0.1.0-demo/v0.1.0-demo.rar' },
    { label: 'Android', url: 'https://github.com/kuregames/blue-tower-page/releases/download/v0.1.0-demo/v0.1.0-demo.apk' }
  ],
  playtestUrl: '',
  musicSource: '',
  // U. TAUTAN RESMI — dipakai bersama oleh header dan footer semua halaman.
  socialLinks: {
    YouTube:'https://www.youtube.com/channel/UCiXNGQKxpqbXFCQm15hzqwA',
    X:'https://x.com/BlueTowerGame',
    'itch.io':'https://kuregames.itch.io/blue-tower-chronicle',
    Discord:'https://discord.gg/Phj9YFnZm',
    Email:''
  },
  footerSocials:['YouTube','X','itch.io','Discord'],
  footerLinks: {},

  // B3. Pilihan efek: "slide", "fade", "none".
  // Ganti effect untuk teknik muncul; duration untuk kecepatan transisi.
  motion: {
    reveal: { enabled: true, effect: 'slide', duration: 850, repeat: true, threshold: 0.18 },
    // Hero: autoplay berganti sendiri; interval 6000 = jeda enam detik.
    // Arahkan kursor/fokus ke banner untuk jeda; autoplay:false untuk manual saja.
    hero: { effect: 'slide', duration: 700, autoplay: true, interval: 6000 },
    world: { effect: 'slide', duration: 220 },
    character: { effect: 'slide', duration: 260 },
    profile: { effect: 'slide', duration: 180 }
  },

  // B4. Jumlah thumbnail Main dan profil mengikuti lebar layar, bukan jumlah karakter total.
  // Nilai breakpoint juga dijelaskan pada bagian C dalam css/site-oop.css.
  responsive: {
    mobileMax: 700, tabletMax: 1100,
    thumbnails: { desktop: 3, tablet: 2, mobile: 1 }
  },
  pageSize: { news: 6, media: 12 },
  labels: {
    emptyFaction: 'No characters in this faction yet.',
    unavailableVideo: 'This video is not available yet.',
    unavailableArticle: 'The full article is not available yet.',
    unavailableLink: 'This destination is not available yet.',
    copied: 'Link copied.',
    unavailablePlaytest: 'Playtest registration is not available yet.'
  }
};
