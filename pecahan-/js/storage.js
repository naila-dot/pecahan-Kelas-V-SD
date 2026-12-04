(function (global) {
  'use strict';

  var STORAGE_KEY = 'pulau_pecahan_v1';

  var SHOP_ITEMS = [
    {
      id: 'hint',
      icon: '💡',
      name: 'Kartu Petunjuk',
      desc: 'Menampilkan petunjuk langkah awal saat mengerjakan soal sulit.',
      price: 15
    },
    {
      id: 'heal',
      icon: '💖',
      name: 'Ramuan Nyawa',
      desc: 'Memulihkan 1 hati yang hilang di tengah misi.',
      price: 25
    },
    {
      id: 'double',
      icon: '✨',
      name: 'Magnet Koin 2x',
      desc: 'Menggandakan semua koin yang didapat selama 1 misi!',
      price: 35
    }
  ];

  var BADGES = [
    { id: 'first_win', icon: '🌟', title: 'Penjelajah Pemula', desc: 'Menyelesaikan misi pertamamu.' },
    { id: 'perfect_star', icon: '🏅', title: 'Bintang Sempurna', desc: 'Meraih 3 bintang pada salah satu misi.' },
    { id: 'combo_5', icon: '🔥', title: 'Kombo Kilat 5x', desc: 'Menjawab 5 soal benar berturut-turut.' },
    { id: 'world1_clear', icon: '🍕', title: 'Jagoan Senilai', desc: 'Menyelesaikan seluruh misi Pulau 1.' },
    { id: 'world2_clear', icon: '🗼', title: 'Ahli Konversi', desc: 'Menyelesaikan seluruh misi Pulau 2.' },
    { id: 'world3_clear', icon: '🌉', title: 'Master Tambah Kurang', desc: 'Menyelesaikan seluruh misi Pulau 3.' },
    { id: 'king_slayer', icon: '👑', title: 'Penakluk Raja Pecahan', desc: 'Mengalahkan Bos Akhir di Pulau 4.' },
    { id: 'time_hero', icon: '⚡', title: 'Kilat Matematika', desc: 'Menyelesaikan Mode Tantangan Kilat.' }
  ];

  function defaultState() {
    return {
      activePlayerId: null,
      players: {}
    };
  }

  function createPlayer(name, avatar) {
    var cleanName = (name || 'Penjelajah').trim().slice(0, 20) || 'Penjelajah';
    var id = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now().toString(36);
    return {
      id: id,
      name: cleanName,
      avatar: avatar || '🧑‍🍳',
      xp: 0,
      coins: 30,
      highScore: 0,
      stages: {},
      badges: [],
      inventory: {
        hint: 2,
        heal: 1,
        double: 1
      },
      topicStats: {
        senilai: { correct: 0, total: 0 },
        konversi: { correct: 0, total: 0 },
        tambah_kurang: { correct: 0, total: 0 },
        kali_bagi: { correct: 0, total: 0 }
      }
    };
  }

  function loadState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.players) {
        return defaultState();
      }
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function getLevelInfo(xp) {
    var level = Math.floor(xp / 100) + 1;
    var titles = [
      'Pemula Pecahan',
      'Penjelajah Kue',
      'Ksatria Penyebut',
      'Ahli KPK',
      'Komandan Desimal',
      'Master Pecahan'
    ];
    var title = titles[Math.min(level - 1, titles.length - 1)];
    var currentInLevel = xp % 100;
    return {
      level: level,
      title: title,
      currentInLevel: currentInLevel,
      needed: 100
    };
  }

  global.GameStorage = {
    SHOP_ITEMS: SHOP_ITEMS,
    BADGES: BADGES,
    loadState: loadState,
    saveState: saveState,
    createPlayer: createPlayer,
    getLevelInfo: getLevelInfo
  };
})(window);
