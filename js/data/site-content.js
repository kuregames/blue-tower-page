/**
 * A. DATA KONTEN — FILE UTAMA UNTUK EDITOR PEMULA
 * RESPONSIBILITY: menyimpan isi; tidak mencari elemen HTML atau menjalankan animasi.
 * INBOUND: tulisan/lokasi file yang diisi editor. OUTBOUND: data untuk ContentRepository.
 *
 * Cari nama daftar: hero, factions, characters, worldDetails, news,
 * videos, atau assets. Tambah satu object untuk menambah satu item.
 * id harus unik dan tidak berubah setelah tautan profil digunakan.
 * factionId pada karakter harus sama dengan id faction yang tersedia.
 * Semua record characters otomatis tersedia di Main dan halaman Characters.
 * Urutan characters juga menjadi urutan carousel Main; tidak memakai flag featured.
 * source pada video masih kosong karena sumber video belum tersedia.
 * A1. playStyle pada setiap karakter: enabled, label tombol, title dialog, source video.
 * Isi source dengan file MP4/WebM atau URL langsung video; jangan isi URL halaman YouTube.
 *
 * Konten kerja mengikuti halaman detail; label ringkasan tidak disimpan sebagai salinan kedua.
 * Tiga karakter contoh Main dan empat profil lama berbeda, sehingga tidak digabung
 * sebagai orang yang sama. Ketujuh record kini tersedia pada kedua tampilan.
 * Profil contoh Main belum memiliki quote/description.
 * World, News, Media: published:false menyembunyikan item pada Main DAN halaman detail.
 * Main merangkum record yang sama; judul/gambar/kategori mengikuti halaman detail lama.
 * Ini bukan pembaruan database lore atau pengumuman baru.
 */
window.BTC_CONTENT = {
  "hero": [
    {
      "id": "wallpaper-1",
      "image": "assets/image/main-wallpaper-01.jpg",
      "alt": "Main wallpaper 1"
    }/*,
    {
      "id": "wallpaper-2",
      "image": "assets/image/main-wallpaper-02.jpg",
      "alt": "Main wallpaper 2"
    },
    {
      "id": "wallpaper-3",
      "image": "assets/image/main-wallpaper-03.jpg",
      "alt": "Main wallpaper 3"
    }*/
  ],
  "factions": [
    {
      "id": "white-door",
      "name": "White Door",
      "symbol": "assets/image/faction-symbol-White.png"
    },
    {
      "id": "violet-door",
      "name": "Violet Door",
      "symbol": "assets/image/faction-symbol-Violet.png"
    },
    {
      "id": "red-door",
      "name": "Red Door",
      "symbol": "assets/image/faction-symbol-Red.png"
    },
    {
      "id": "others",
      "name": "Others",
      "symbol": "assets/image/faction-symbol-traveler.png"
    }
  ],
  "characters": [
    {
      "id": "traveler",
      "name": "Traveler",
      "factionId": "others",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Combination Cards",
        "source": ""
      },
      "art": "assets/image/character-traveler.png",
      "thumbnail": "assets/image/character-thumb-traveler.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“A soul without a banner, wandering through a world of forgotten destinies.”",
      "description": "An unknown traveler enters the Blue Tower, where countless mysteries and dangers await. With no name, origin, or allegiance, their story remains unwritten. Every battle, every choice, and every step forward shapes the journey—and reveals a story that belongs to the Traveler alone.",
      "mapColorStart": "rgba(109, 190, 209, 0.94)",
      "mapColorEnd": "rgba(167, 219, 230, 0.98)",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },

    {
      "id": "black-cat",
      "name": "Black Cat",
      "factionId": "others",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": false,
        "label": "Unique Play Style",
        "title": "Combination Cards",
        "source": ""
      },
      "art": "assets/image/character-blackcat.png",
      "thumbnail": "assets/image/character-thumb-blackcat.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“Every door leads somewhere. The question is whether you should open it.”",
      "description": "A mysterious mythical animal with dominion over space and doors. The Black Cat serves as a guide through the strange world of the Blue Tower, navigating paths and boundaries that ordinary beings cannot comprehend. Its true nature and intentions remain unknown.",
      "mapColorStart": "rgba(92, 100, 110, 0.94)",
      "mapColorEnd": "rgba(154, 160, 176, 0.98)",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },
    /*
    {
      "id": "lyra_weissheart",
      "name": "Lyra Weissheart",
      "factionId": "others",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Combination Cards",
        "source": ""
      },
      "art": "assets/image/character-Lyra.png",
      "thumbnail": "assets/image/character-thumb-lyra.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“If pain is the price of victory, then don't hold back.”",
      "description": "A descendant of the powerful Weissheart noble family, whose influence threatened the political balance of the kingdom. Through a conspiracy orchestrated by rival noble factions, her entire family was exiled to the Blue Tower. Cool and serious by nature, Lyra possesses a peculiar masochistic side. She fights through carefully chained card combinations, determined to reunite with her family at the Blue Door.",
      "mapColorStart": "rgba(228, 236, 249, 0.94)",
      "mapColorEnd": "rgba(250, 250, 255, 0.98)",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },
    */
    {
      "id": "cordelia_ashbourne",
      "name": "Cordelia Ashbourne",
      "factionId": "others",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Chain Attacks",
        "source": ""
      },
      "art": "assets/image/character-cordelia.png",
      "thumbnail": "assets/image/character-thumb-cordelia.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“A lady must always remain elegant, even when everything goes terribly wrong.”",
      "description": "Born into a financially struggling noble family, Cordelia dreamed of escaping poverty through marriage to a wealthier noble. Unfortunately, her own clumsiness led to the accidental death of her prospective partner, resulting in her exile to the Blue Tower. Despite her elegant appearance and noble manners, she is remarkably accident-prone. Her greatest wish is to escape the tower and finally experience a proper hot bath.",
      "mapColorStart": "rgba(90, 109, 140, 0.94)",
      "mapColorEnd": "rgba(196, 202, 214, 0.98)",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },

    {
      "id": "selva_marrionet",
      "name": "Selva Marrionet",
      "factionId": "violet-door",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Buff Attack and Control",
        "source": ""
      },
      "art": "assets/image/character-selva.png",
      "thumbnail": "assets/image/character-thumb-selva.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“A beautiful song can still be poison.”",
      "description": "A former opera performer and seductive entertainer who eventually rose to become the Queen of the Violet Door. With her experience on stage, Selva knows how to command attention and influence those around her. Her combat style revolves around enhancing attacks, manipulating battlefield conditions, and controlling the flow of battle.",
      "mapColorStart": "rgba(116, 64, 190, 0.94)",
      "mapColorEnd": "rgba(195, 172, 227, 0.98)",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },

    {
      "id": "noelle_everhart",
      "name": "Noelle Everhart",
      "factionId": "white-door",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Sync Attack",
        "source": ""
      },
      "art": "assets/image/character-noelle.png",
      "thumbnail": "assets/image/character-thumb-noelle.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“The answer is obvious. I simply don't understand why everyone else finds it complicated.”",
      "description": "A member of the White Door whose parents originated from the City of Blue, a safe zone where magical energy and life force exist in harmony. Noelle is a natural genius with exceptional logical reasoning. Her ability to synchronize attacks makes her a formidable combatant, although ordinary common sense is something she often struggles to understand.",
      "mapColorStart": "#BFE8E8F0",
      "mapColorEnd": "#4FB9BBF0",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },

    {
      "id": "kaela_emberlyn",
      "name": "Kaela Emberlyn",
      "factionId": "red-door",
      "fontColor":"#c8e4ff",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Flame Elemental",
        "source": ""
      },
      "art": "assets/image/character-kael.png",
      "thumbnail": "assets/image/character-thumb-kael.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“Even in a peaceful world, a flame must never be forgotten.”",
      "description": "A member of the Red Door who lives her everyday life in the City of Blue. Kaela commands flame-based combat abilities, bringing the destructive power of fire into battle. Despite living among the peaceful inhabitants of the city, her allegiance remains with the Red Door.",
      "mapColorStart": "#FF7428F0",
      "mapColorEnd": "#FFB619F0",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },

    {
      "id": "giarna_solvayne",
      "name": "Giarna Solvayne",
      "factionId": "red-door",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Flame Elemental",
        "source": ""
      },
      "art": "assets/image/character-giarna.png",
      "thumbnail": "assets/image/character-thumb-giarna.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“Let the flames speak where words cannot.”",
      "description": "A member of the Red Door who has established her everyday life in the City of Blue. Giarna specializes in flame-based combat, wielding the destructive potential of fire as her primary fighting style. Her connection to the Red Door remains an important part of her identity.",
      "mapColorStart": "#FF7428F0",
      "mapColorEnd": "#FFB619F0",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },

    {
      "id": "alya-seraphine",
      "name": "Alya Seraphine",
      "factionId": "white-door",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Buff Attack",
        "source": ""
      },
      "art": "assets/image/character-alya.png",
      "thumbnail": "assets/image/character-thumb-alya.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“Don't worry, I'll heal you. Although... are you absolutely sure you're not a criminal?”",
      "description": "A member of the White Door who works as a healer in the City of Blue. Kind-hearted and always eager to help others, Alya balances offensive and defensive abilities in combat. However, despite her helpful nature, she constantly finds herself wondering whether the people she treats might secretly be criminals. Her suspicious thoughts rarely stop her from offering assistance.",
      "mapColorStart": "#BFE8E8F0",
      "mapColorEnd": "#4FB9BBF0",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },

    {
      "id": "senna_ironbell",
      "name": "Senna Ironbell",
      "factionId": "others",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Power Attack",
        "source": ""
      },
      "art": "assets/image/character-senna.png",
      "thumbnail": "assets/image/character-thumb-senna.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“If it can be hit, it can be smashed! Now, where's my next target?”",
      "description": "The child of a blacksmith or armory shop owner in the City of Blue. Senna is a brave and childish girl with an extraordinary obsession with hitting and smashing things. To her, destruction is more than a fighting technique; it is practically a way of life. She specializes in overwhelming power attacks, believing that almost any problem can be solved with a sufficiently powerful strike.",
      "mapColorStart": "rgba(255, 166, 188, 0.94)",
      "mapColorEnd": "rgba(254, 233, 236, 0.98)",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    },

    {
      "id": "danny_goldsacks",
      "name": "Danny GoldSacks",
      "factionId": "others",
      "fontColor":"#1f2933",
      "playStyle": {
        "enabled": true,
        "label": "Unique Play Style",
        "title": "Gold Manipulation",
        "source": ""
      },
      "art": "assets/image/character-danny.png",
      "thumbnail": "assets/image/character-thumb-danny.jpg",
      "background": "assets/image/character-bg-white.png",
      "quote": "“Everything has a price. The trick is knowing when to raise the stakes.”",
      "description": "Once a highly successful merchant, Danny built a reputation through exceptional business instincts and remarkable trading strategies. His success threatened rival merchants, who eventually conspired with the kingdom to have him sent to the Blue Tower. Loyal and courageous, Danny nevertheless sees almost everything through the lens of money. A skilled gambler and businessman, he knows exactly when to take risks and when to cash in.",
      "mapColorStart": "rgba(189, 144, 41, 0.94)",
      "mapColorEnd": "rgba(227, 197, 127, 0.98)",
      "mainArt": {
        "scale": 2,
        "offsetX": "-10%",
        "offsetY": "15%"
      },
      "profileArt": {
        "scale": 1,
        "position": "bottom center"
      }
    }

  ],
  "worldDetails": [
    {
      "id": "world-1",
      "title": "Blue Doors",
      "image": "assets/image/world-01.jpg",
      "quote": "An ordinary door that opens to an extraordinary fate.",
      "body": "Blue Doors appear without warning, offering a passage beyond the known world. Those chosen as explorers step through alone—leaving behind everything familiar for a place from which few have ever returned.",
      "published": true
    },
    {
      "id": "world-2",
      "title": "Blue Tower",
      "image": "assets/image/world-02.jpg",
      "quote": "A realm of endless corridors, floating paths, and unseen danger.",
      "body": "Beyond every Blue Door stands the Blue Tower. Time, distance, and reality no longer follow the rules of the outside world. Each floor conceals monsters, mysteries, and fragments of a forgotten history.",
      "published": true
    },
    {
      "id": "world-3",
      "title": "Tower Walker",
      "image": "assets/image/world-03.jpg",
      "quote": "Every path forward is a choice you must survive.",
      "body": "Those who enter the Blue Tower are known as Towerwalkers. Wield your sword, build your deck, and fight through each floor as you uncover new routes, powerful card combinations, and the truth waiting beyond the next door.",
      "published": true
    }
  ],
  "news": [/*
    {
      "id": "tgs-2026",
      "title": "TGS 2026 Announcement",
      "date": "2026.08.20",
      "image": "assets/image/news-featured-01.jpg",
      "category": "news",
      "body": "",
      "published": true
    },
    {
      "id": "cbt-faq",
      "title": "[CBT] Frequently Asked Questions (FAQ)",
      "date": "2026.08.19",
      "image": "assets/image/news-featured-02.jpg",
      "category": "notices",
      "body": "",
      "published": true
    },
    {
      "id": "cbt-recruitment",
      "title": "[CBT] Tester Recruitment Announcement",
      "date": "2026.08.19",
      "image": "assets/image/news-featured-03.jpg",
      "category": "notices",
      "body": "",
      "published": true
    },
    {
      "id": "welcome",
      "title": "Welcome to Blue Tower Chronicle",
      "date": "2026.05.07",
      "image": "assets/image/media-asset-01.jpg",
      "category": "notices",
      "body": "",
      "published": true
    }*/
  ],
  "videos": [
    {
      "id": "video-1",
      "title": "Trailer 1",
      "image": "assets/video/C-V-TrailerEn_2_tumb.jpg",
      "source": "assets/video/C-V-TrailerEn_2.mp4",
      "published": true
    }/*,
    {
      "id": "video-2",
      "title": "Teaser PV",
      "image": "assets/image/media-video-02.jpg",
      "source": "",
      "published": true
    },
    {
      "id": "video-3",
      "title": "Super Teaser PV",
      "image": "assets/image/media-video-03.jpg",
      "source": "",
      "published": true
    },
    {
      "id": "video-4",
      "title": "Story PV",
      "image": "assets/image/media-video-04.jpg",
      "source": "",
      "published": true
    },
    {
      "id": "video-5",
      "title": "Gameplay PV",
      "image": "assets/image/media-video-05.jpg",
      "source": "",
      "published": true
    }*/
  ],
  "assets": [
    {
      "id": "asset-1",
      "title": "(AI) Lyra Prologue En",
      "tag": "Comics",
      "image": "assets/image/comic_1En.png",
      "category": "comics",
      "published": true
    },
    {
      "id": "asset-2",
      "title": "(AI) Lyra Prologue Jp",
      "tag": "Comics",
      "image": "assets/image/comic_1Jp.png",
      "category": "comics",
      "published": true
    }
    
    /*,
    {
      "id": "asset-2",
      "title": "Character Visual Collection",
      "tag": "Visuals",
      "image": "assets/image/media-asset-02.jpg",
      "category": "visuals",
      "published": true
    },
    {
      "id": "asset-3",
      "title": "Blue Tower Mini Comic #01",
      "tag": "Comics",
      "image": "assets/image/media-asset-03.jpg",
      "category": "comics",
      "published": true
    },
    {
      "id": "asset-4",
      "title": "Blue Tower Stamp Set",
      "tag": "Stamps",
      "image": "assets/image/media-asset-04.jpg",
      "category": "stamps",
      "published": true
    },
    {
      "id": "asset-5",
      "title": "Official Stamp",
      "tag": "Stamps",
      "image": "assets/image/media-asset-05.jpg",
      "category": "stamps",
      "published": true
    },
    {
      "id": "asset-6",
      "title": "Special Wallpaper",
      "tag": "Visuals",
      "image": "assets/image/media-asset-06.jpg",
      "category": "visuals",
      "published": true
    }*/
  ]
};
