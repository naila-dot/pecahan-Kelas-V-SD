(function (global) {
  'use strict';

  function f(n, d, w) {
    return global.FractionVisuals.fracHtml(n, d, w);
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  var WORLDS = [
    {
      id: 'w1',
      topic: 'senilai',
      title: 'Pulau 1: Lembah Pecahan Senilai',
      desc: 'Mengenal pembilang & penyebut, pecahan senilai, dan membandingkan pecahan.',
      icon: '🍕',
      color: '#ffedd5',
      stages: [
        { id: '1-1', title: 'Misi 1.1: Mengenal & Mewarnai Pecahan', subtitle: 'Visual pizza dan batang cokelat' },
        { id: '1-2', title: 'Misi 1.2: Pecahan Senilai & Sederhana', subtitle: 'Menyamakan nilai & menyederhanakan' },
        { id: '1-3', title: 'Misi 1.3: Duel Perbandingan (<, =, >)', subtitle: 'Mana pecahan yang lebih besar?' }
      ]
    },
    {
      id: 'w2',
      topic: 'konversi',
      title: 'Pulau 2: Menara Konversi Bentuk',
      desc: 'Mengubah pecahan biasa, campuran, desimal, dan persen (%).',
      icon: '🗼',
      color: '#e0e7ff',
      stages: [
        { id: '2-1', title: 'Misi 2.1: Pecahan Biasa ↔ Campuran', subtitle: 'Ubah bentuk pecahan lebih dari 1' },
        { id: '2-2', title: 'Misi 2.2: Pecahan ↔ Desimal', subtitle: 'Persepuluh, perseratus, & koma' },
        { id: '2-3', title: 'Misi 2.3: Pecahan & Desimal ↔ Persen', subtitle: 'Mengubah menjadi perseratus (%)' }
      ]
    },
    {
      id: 'w3',
      topic: 'tambah_kurang',
      title: 'Pulau 3: Jembatan Tambah & Kurang',
      desc: 'Penjumlahan dan pengurangan pecahan penyebut sama, beda (KPK), dan campuran.',
      icon: '🌉',
      color: '#d1fae5',
      stages: [
        { id: '3-1', title: 'Misi 3.1: Penyebut Sama', subtitle: 'Tambah dan kurang pecahan senama' },
        { id: '3-2', title: 'Misi 3.2: Penjumlahan Penyebut Beda', subtitle: 'Samakan penyebut dengan KPK' },
        { id: '3-3', title: 'Misi 3.3: Pengurangan & Campuran', subtitle: 'Kurangi pecahan beda penyebut' }
      ]
    },
    {
      id: 'w4',
      topic: 'kali_bagi',
      title: 'Pulau 4: Benteng Kali, Bagi & Bos',
      desc: 'Perkalian, pembagian pecahan, dan tantangan soal cerita Raja Pecahan.',
      icon: '🏰',
      color: '#fce7f3',
      stages: [
        { id: '4-1', title: 'Misi 4.1: Perkalian Pecahan', subtitle: 'Kalikan pembilang & penyebut' },
        { id: '4-2', title: 'Misi 4.2: Pembagian Pecahan', subtitle: 'Ubah bagi jadi kali kebalikan' },
        { id: '4-3', title: 'Bos Akhir: Tantangan Raja Pecahan', subtitle: 'Soal cerita & operasi campuran' }
      ]
    }
  ];

  var TOPIC_LABELS = {
    senilai: 'Pecahan Senilai & Perbandingan',
    konversi: 'Konversi Pecahan, Desimal & Persen',
    tambah_kurang: 'Penjumlahan & Pengurangan Pecahan',
    kali_bagi: 'Perkalian, Pembagian & Soal Cerita'
  };

  function getStageQuestions(stageId) {
    var bank = {
      '1-1': [
        {
          topic: 'senilai',
          kind: 'builder',
          shape: 'circle',
          targetNum: 3,
          targetDen: 4,
          promptHtml: 'Warnai bagian pizza hingga menunjukkan pecahan ' + f(3, 4) + '!',
          hint: 'Penyebutnya 4 artinya pizza dipotong 4. Warnai 3 potong sesuai pembilangnya!',
          explainHtml: 'Pecahan ' + f(3, 4) + ' berarti 3 bagian yang diwarnai dari 4 potong yang sama besar.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Perhatikan gambar batang cokelat di bawah. Bagian yang berwarna menunjukkan pecahan...',
          visual: { type: 'bar', num: 2, den: 5 },
          options: [
            { html: f(2, 5), value: '2/5' },
            { html: f(3, 5), value: '3/5' },
            { html: f(2, 3), value: '2/3' },
            { html: f(1, 5), value: '1/5' }
          ],
          answer: '2/5',
          hint: 'Hitung kotak yang berwarna biru sebagai pembilang, lalu total semua kotak sebagai penyebut.',
          explainHtml: 'Ada 2 kotak berwarna dari total 5 kotak sama besar, sehingga pecahannya adalah ' + f(2, 5) + '.'
        },
        {
          topic: 'senilai',
          kind: 'builder',
          shape: 'bar',
          targetNum: 5,
          targetDen: 8,
          promptHtml: 'Warnai batang cokelat berikut sehingga bernilai ' + f(5, 8) + '!',
          hint: 'Ada 8 kotak cokelat. Klik 5 kotak untuk mewarnainya.',
          explainHtml: 'Dengan mewarnai 5 dari 8 kotak sama besar, kita membentuk pecahan ' + f(5, 8) + '.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Pada pecahan ' + f(4, 9) + ', angka <strong>9</strong> disebut...',
          visual: { type: 'circle', num: 4, den: 9 },
          options: [
            { html: 'Penyebut', value: 'penyebut' },
            { html: 'Pembilang', value: 'pembilang' },
            { html: 'Bilangan bulat', value: 'bulat' },
            { html: 'Hasil bagi', value: 'hasil' }
          ],
          answer: 'penyebut',
          hint: 'Angka di atas = pembilang, angka di bawah = penyebut.',
          explainHtml: 'Angka 4 di atas adalah pembilang, sedangkan angka 9 di bawah adalah <strong>penyebut</strong> (jumlah seluruh bagian).'
        },
        {
          topic: 'senilai',
          kind: 'builder',
          shape: 'circle',
          targetNum: 2,
          targetDen: 6,
          promptHtml: 'Sari memotong kue menjadi 6 bagian dan memakan ' + f(2, 6) + ' bagian. Warnai bagian yang dimakan Sari!',
          hint: 'Klik 2 potong dari 6 potong kue.',
          explainHtml: '2 potong dari 6 potong keseluruhan melambangkan pecahan ' + f(2, 6) + '.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Lampu merah menyala selama 3 bagian dari 10 bagian waktu. Pecahan yang tepat adalah...',
          visual: { type: 'bar', num: 3, den: 10 },
          options: [
            { html: f(3, 10), value: '3/10' },
            { html: f(7, 10), value: '7/10' },
            { html: f(10, 3), value: '10/3' },
            { html: f(3, 7), value: '3/7' }
          ],
          answer: '3/10',
          hint: 'Bagian yang ditanyakan (3) menjadi pembilang, keseluruhan bagian (10) menjadi penyebut.',
          explainHtml: '3 bagian dari 10 bagian keseluruhan ditulis sebagai ' + f(3, 10) + '.'
        }
      ],
      '1-2': [
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Pecahan yang senilai dengan ' + f(1, 2) + ' adalah...',
          visual: { type: 'circle', num: 1, den: 2 },
          options: [
            { html: f(3, 6), value: '3/6' },
            { html: f(2, 5), value: '2/5' },
            { html: f(3, 4), value: '3/4' },
            { html: f(1, 3), value: '1/3' }
          ],
          answer: '3/6',
          hint: 'Kalikan pembilang dan penyebut ' + f(1, 2) + ' dengan bilangan yang sama, misalnya 3.',
          explainHtml: f(1, 2) + ' = ' + f('1×3', '2×3') + ' = ' + f(3, 6) + '. Keduanya bernilai setengah.'
        },
        {
          topic: 'senilai',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 4 },
          promptHtml: 'Bentuk paling sederhana dari pecahan ' + f(12, 16) + ' adalah...',
          hint: 'Bagi pembilang (12) dan penyebut (16) dengan FPB-nya, yaitu 4.',
          explainHtml: 'FPB dari 12 dan 16 adalah 4. Jadi ' + f('12÷4', '16÷4') + ' = ' + f(3, 4) + '.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Jika ' + f(2, 3) + ' = ' + f('?', 12) + ', bilangan yang tepat menggantikan tanda tanya adalah...',
          options: [
            { html: '8', value: '8' },
            { html: '6', value: '6' },
            { html: '9', value: '9' },
            { html: '4', value: '4' }
          ],
          answer: '8',
          hint: 'Penyebut 3 menjadi 12 karena dikali 4. Kalikan juga pembilangnya (2) dengan 4.',
          explainHtml: 'Karena 3 × 4 = 12, maka pembilangnya adalah 2 × 4 = <strong>8</strong>.'
        },
        {
          topic: 'senilai',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 2, den: 3 },
          promptHtml: 'Sederhanakan pecahan ' + f(10, 15) + ' menjadi bentuk paling sederhana!',
          hint: 'Baik 10 maupun 15 sama-sama bisa dibagi 5.',
          explainHtml: f('10÷5', '15÷5') + ' = ' + f(2, 3) + '.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Manakah yang <strong>TIDAK</strong> senilai dengan ' + f(2, 4) + '?',
          options: [
            { html: f(3, 5), value: '3/5' },
            { html: f(1, 2), value: '1/2' },
            { html: f(4, 8), value: '4/8' },
            { html: f(5, 10), value: '5/10' }
          ],
          answer: '3/5',
          hint: 'Sederhanakan tiap pilihan. Pecahan yang senilai dengan ' + f(2, 4) + ' semuanya bernilai ' + f(1, 2) + '.',
          explainHtml: f(1, 2) + ', ' + f(4, 8) + ', dan ' + f(5, 10) + ' semuanya bernilai setengah. Sedangkan ' + f(3, 5) + ' lebih dari setengah.'
        },
        {
          topic: 'senilai',
          kind: 'builder',
          shape: 'bar',
          targetNum: 4,
          targetDen: 8,
          promptHtml: 'Warnai batang cokelat berpetak 8 ini agar nilainya senilai dengan ' + f(1, 2) + '!',
          hint: 'Setengah dari 8 kotak adalah 4 kotak.',
          explainHtml: f(4, 8) + ' senilai dengan ' + f(1, 2) + ' karena 4 adalah setengah dari 8.'
        }
      ],
      '1-3': [
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Tanda perbandingan yang tepat untuk ' + f(3, 5) + ' ... ' + f(2, 5) + ' adalah...',
          visual: { type: 'compare', left: [3, 5], right: [2, 5] },
          options: [
            { html: '&gt; (lebih besar)', value: '>' },
            { html: '&lt; (lebih kecil)', value: '<' },
            { html: '= (sama dengan)', value: '=' }
          ],
          answer: '>',
          hint: 'Penyebut sudah sama (5). Bandingkan pembilangnya: 3 dan 2.',
          explainHtml: 'Karena penyebut sama, 3 lebih besar dari 2, maka ' + f(3, 5) + ' &gt; ' + f(2, 5) + '.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Bandingkan pecahan berikut: ' + f(2, 3) + ' ... ' + f(3, 4),
          visual: { type: 'compare', left: [2, 3], right: [3, 4] },
          options: [
            { html: '&lt; (lebih kecil)', value: '<' },
            { html: '&gt; (lebih besar)', value: '>' },
            { html: '= (sama dengan)', value: '=' }
          ],
          answer: '<',
          hint: 'Samakan penyebut ke 12, atau kali silang: 2×4 dibanding 3×3.',
          explainHtml: f(2, 3) + ' = ' + f(8, 12) + ' dan ' + f(3, 4) + ' = ' + f(9, 12) + '. Karena 8 &lt; 9, maka ' + f(2, 3) + ' &lt; ' + f(3, 4) + '.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Tanda yang tepat untuk ' + f(4, 6) + ' ... ' + f(2, 3) + ' adalah...',
          visual: { type: 'compare', left: [4, 6], right: [2, 3] },
          options: [
            { html: '= (sama dengan)', value: '=' },
            { html: '&gt; (lebih besar)', value: '>' },
            { html: '&lt; (lebih kecil)', value: '<' }
          ],
          answer: '=',
          hint: 'Coba sederhanakan ' + f(4, 6) + ' dengan membagi atas dan bawah dengan 2.',
          explainHtml: f(4, 6) + ' disederhanakan menjadi ' + f(2, 3) + ', sehingga nilainya sama (=).'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Manakah pecahan yang paling besar?',
          options: [
            { html: f(5, 6), value: '5/6' },
            { html: f(1, 2), value: '1/2' },
            { html: f(2, 3), value: '2/3' },
            { html: f(3, 6), value: '3/6' }
          ],
          answer: '5/6',
          hint: 'Ubah semua pecahan agar berpenyebut 6!',
          explainHtml: f(1, 2) + ' = ' + f(3, 6) + ', ' + f(2, 3) + ' = ' + f(4, 6) + '. Yang paling besar adalah ' + f(5, 6) + '.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Urutan pecahan dari yang <strong>terkecil</strong> ke terbesar adalah...',
          options: [
            { html: f(1, 4) + ', ' + f(1, 2) + ', ' + f(3, 4), value: 'ok' },
            { html: f(3, 4) + ', ' + f(1, 2) + ', ' + f(1, 4), value: 'rev' },
            { html: f(1, 2) + ', ' + f(1, 4) + ', ' + f(3, 4), value: 'mix1' },
            { html: f(1, 4) + ', ' + f(3, 4) + ', ' + f(1, 2), value: 'mix2' }
          ],
          answer: 'ok',
          hint: f(1, 2) + ' sama dengan ' + f(2, 4) + '.',
          explainHtml: 'Jika penyebut disamakan menjadi 4: ' + f(1, 4) + ', ' + f(2, 4) + ', ' + f(3, 4) + '.'
        },
        {
          topic: 'senilai',
          kind: 'mcq',
          promptHtml: 'Bimo minum ' + f(3, 8) + ' liter air, sedangkan Lala minum ' + f(1, 2) + ' liter. Siapa yang minum lebih banyak?',
          visual: { type: 'compare', left: [3, 8], right: [1, 2] },
          options: [
            { html: 'Lala (' + f(1, 2) + ' liter)', value: 'lala' },
            { html: 'Bimo (' + f(3, 8) + ' liter)', value: 'bimo' },
            { html: 'Sama banyak', value: 'sama' }
          ],
          answer: 'lala',
          hint: f(1, 2) + ' senilai dengan ' + f(4, 8) + '.',
          explainHtml: f(1, 2) + ' = ' + f(4, 8) + ' yang lebih besar dari ' + f(3, 8) + ', jadi Lala minum lebih banyak.'
        }
      ],
      '2-1': [
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Bentuk pecahan campuran dari ' + f(7, 3) + ' adalah...',
          options: [
            { html: f(1, 3, 2), value: '2 1/3' },
            { html: f(2, 3, 1), value: '1 2/3' },
            { html: f(1, 3, 3), value: '3 1/3' },
            { html: f(2, 3, 2), value: '2 2/3' }
          ],
          answer: '2 1/3',
          hint: '7 dibagi 3 menghasilkan 2 dan bersisa 1.',
          explainHtml: '7 ÷ 3 = 2 sisa 1. Jadi ' + f(7, 3) + ' = ' + f(1, 3, 2) + '.'
        },
        {
          topic: 'konversi',
          kind: 'frac_input',
          requireSimplified: false,
          answer: { num: 11, den: 4 },
          promptHtml: 'Ubahlah pecahan campuran ' + f(3, 4, 2) + ' menjadi pecahan biasa!',
          hint: 'Rumus: (bilangan bulat × penyebut + pembilang) per penyebut = (2 × 4 + 3) per 4.',
          explainHtml: '(2 × 4 + 3) = 11, dengan penyebut tetap 4. Jadi hasilnya ' + f(11, 4) + '.'
        },
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Bentuk pecahan campuran dari ' + f(13, 5) + ' adalah...',
          options: [
            { html: f(3, 5, 2), value: '2 3/5' },
            { html: f(2, 5, 3), value: '3 2/5' },
            { html: f(3, 5, 1), value: '1 3/5' },
            { html: f(4, 5, 2), value: '2 4/5' }
          ],
          answer: '2 3/5',
          hint: '13 ÷ 5 = 2 sisa berapa?',
          explainHtml: '5 × 2 = 10, sisa 13 - 10 = 3. Jadi bentuk campurannya ' + f(3, 5, 2) + '.'
        },
        {
          topic: 'konversi',
          kind: 'frac_input',
          requireSimplified: false,
          answer: { num: 17, den: 5 },
          promptHtml: 'Ubahlah ' + f(2, 5, 3) + ' menjadi pecahan biasa!',
          hint: 'Hitung (3 × 5) + 2 untuk pembilangnya.',
          explainHtml: '3 × 5 + 2 = 17. Penyebutnya tetap 5, sehingga menjadi ' + f(17, 5) + '.'
        },
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Ibu punya ' + f(9, 2) + ' loyang kue. Jika ditulis dalam pecahan campuran adalah...',
          options: [
            { html: f(1, 2, 4), value: '4 1/2' },
            { html: f(1, 2, 3), value: '3 1/2' },
            { html: f(1, 2, 5), value: '5 1/2' },
            { html: f(2, 4, 4), value: '4 2/4' }
          ],
          answer: '4 1/2',
          hint: '9 dibagi 2 sama dengan 4 sisa 1.',
          explainHtml: '9 ÷ 2 = 4 sisa 1, ditulis ' + f(1, 2, 4) + ' loyang.'
        },
        {
          topic: 'konversi',
          kind: 'frac_input',
          requireSimplified: false,
          answer: { num: 13, den: 6 },
          promptHtml: 'Ubahlah ' + f(1, 6, 2) + ' ke bentuk pecahan biasa!',
          hint: '2 × 6 + 1 = ...',
          explainHtml: '(2 × 6 + 1) = 13, penyebut tetap 6 → ' + f(13, 6) + '.'
        }
      ],
      '2-2': [
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Bentuk desimal dari ' + f(3, 10) + ' adalah...',
          visual: { type: 'bar', num: 3, den: 10 },
          options: [
            { html: '0,3', value: '0.3' },
            { html: '0,03', value: '0.03' },
            { html: '3,0', value: '3.0' },
            { html: '0,13', value: '0.13' }
          ],
          answer: '0.3',
          hint: 'Persepuluh memiliki 1 angka di belakang koma.',
          explainHtml: f(3, 10) + ' berarti 3 persepuluh, ditulis <strong>0,3</strong>.'
        },
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Bentuk desimal dari ' + f(1, 4) + ' adalah...',
          visual: { type: 'circle', num: 1, den: 4 },
          options: [
            { html: '0,25', value: '0.25' },
            { html: '0,4', value: '0.4' },
            { html: '0,5', value: '0.5' },
            { html: '0,75', value: '0.75' }
          ],
          answer: '0.25',
          hint: 'Kalikan atas dan bawah dengan 25 agar penyebutnya menjadi 100!',
          explainHtml: f(1, 4) + ' = ' + f('1×25', '4×25') + ' = ' + f(25, 100) + ' = <strong>0,25</strong>.'
        },
        {
          topic: 'konversi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 5 },
          promptHtml: 'Ubahlah desimal <strong>0,6</strong> menjadi pecahan biasa paling sederhana!',
          hint: '0,6 = ' + f(6, 10) + '. Lalu sederhanakan dengan membagi 2.',
          explainHtml: '0,6 = ' + f(6, 10) + ' = ' + f('6÷2', '10÷2') + ' = ' + f(3, 5) + '.'
        },
        {
          topic: 'konversi',
          kind: 'text_input',
          answer: ['0.75', '0,75'],
          placeholder: 'Contoh: 0,5',
          promptHtml: 'Tuliskan bentuk desimal dari pecahan ' + f(3, 4) + '!',
          hint: f(3, 4) + ' = ' + f(75, 100) + '. Perseratus memiliki 2 angka di belakang koma.',
          explainHtml: f(3, 4) + ' = ' + f('3×25', '4×25') + ' = ' + f(75, 100) + ' = <strong>0,75</strong>.'
        },
        {
          topic: 'konversi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 1, den: 2 },
          promptHtml: 'Bentuk pecahan paling sederhana dari <strong>0,5</strong> adalah...',
          hint: '0,5 = ' + f(5, 10) + ', bagi pembilang dan penyebut dengan 5.',
          explainHtml: '0,5 = ' + f(5, 10) + ' = ' + f(1, 2) + '.'
        },
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Bentuk desimal dari ' + f(2, 5) + ' adalah...',
          options: [
            { html: '0,4', value: '0.4' },
            { html: '0,2', value: '0.2' },
            { html: '0,25', value: '0.25' },
            { html: '0,5', value: '0.5' }
          ],
          answer: '0.4',
          hint: 'Ubah penyebut 5 menjadi 10 dengan mengalikan 2.',
          explainHtml: f(2, 5) + ' = ' + f('2×2', '5×2') + ' = ' + f(4, 10) + ' = <strong>0,4</strong>.'
        }
      ],
      '2-3': [
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Bentuk persen (%) dari ' + f(3, 10) + ' adalah...',
          options: [
            { html: '30%', value: '30%' },
            { html: '3%', value: '3%' },
            { html: '300%', value: '300%' },
            { html: '13%', value: '13%' }
          ],
          answer: '30%',
          hint: 'Persen artinya perseratus. Ubah penyebut 10 menjadi 100 (kali 10).',
          explainHtml: f(3, 10) + ' = ' + f(30, 100) + ' = <strong>30%</strong>.'
        },
        {
          topic: 'konversi',
          kind: 'text_input',
          answer: ['25', '25%'],
          placeholder: 'Contoh: 50%',
          promptHtml: 'Ubahlah pecahan ' + f(1, 4) + ' menjadi bentuk persen (%)!',
          hint: 'Kalikan ' + f(1, 4) + ' dengan 100%, atau ubah ke ' + f(25, 100) + '.',
          explainHtml: f(1, 4) + ' × 100% = <strong>25%</strong>.'
        },
        {
          topic: 'konversi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 5 },
          promptHtml: 'Bentuk pecahan paling sederhana dari <strong>60%</strong> adalah...',
          hint: '60% = ' + f(60, 100) + '. Bagi pembilang dan penyebut dengan 20.',
          explainHtml: '60% = ' + f(60, 100) + ' = ' + f(6, 10) + ' = ' + f(3, 5) + '.'
        },
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Bentuk persen dari desimal <strong>0,45</strong> adalah...',
          options: [
            { html: '45%', value: '45%' },
            { html: '4,5%', value: '4.5%' },
            { html: '450%', value: '450%' },
            { html: '54%', value: '54%' }
          ],
          answer: '45%',
          hint: '0,45 = ' + f(45, 100) + '.',
          explainHtml: '0,45 artinya 45 perseratus = ' + f(45, 100) + ' = <strong>45%</strong>.'
        },
        {
          topic: 'konversi',
          kind: 'mcq',
          promptHtml: 'Di toko ada diskon <strong>50%</strong>. Pecahan yang nilainya sama dengan diskon tersebut adalah...',
          options: [
            { html: f(1, 2), value: '1/2' },
            { html: f(1, 5), value: '1/5' },
            { html: f(1, 4), value: '1/4' },
            { html: f(2, 5), value: '2/5' }
          ],
          answer: '1/2',
          hint: '50% = ' + f(50, 100) + '.',
          explainHtml: '50% = ' + f(50, 100) + ' = ' + f(1, 2) + ' (setengah harga).'
        },
        {
          topic: 'konversi',
          kind: 'text_input',
          answer: ['0.7', '0,7', '0.70', '0,70'],
          placeholder: 'Contoh: 0,5',
          promptHtml: 'Bentuk desimal dari <strong>70%</strong> adalah...',
          hint: '70% = ' + f(70, 100) + ' = ' + f(7, 10) + '.',
          explainHtml: '70% = ' + f(70, 100) + ' = <strong>0,7</strong>.'
        }
      ],
      '3-1': [
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: false,
          answer: { num: 5, den: 7 },
          promptHtml: 'Hitunglah: ' + f(2, 7) + ' + ' + f(3, 7) + ' = ...',
          hint: 'Karena penyebut sudah sama (7), cukup jumlahkan pembilangnya: 2 + 3.',
          explainHtml: f(2, 7) + ' + ' + f(3, 7) + ' = ' + f('2+3', 7) + ' = ' + f(5, 7) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 4 },
          promptHtml: 'Hitunglah dan sederhanakan: ' + f(5, 8) + ' + ' + f(1, 8) + ' = ...',
          hint: '5 + 1 = 6 → ' + f(6, 8) + '. Jangan lupa sederhanakan dengan membagi 2!',
          explainHtml: f(5, 8) + ' + ' + f(1, 8) + ' = ' + f(6, 8) + ' = ' + f(3, 4) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: false,
          answer: { num: 4, den: 9 },
          promptHtml: 'Hitunglah: ' + f(7, 9) + ' − ' + f(3, 9) + ' = ...',
          hint: 'Kurangkan pembilang: 7 − 3, penyebut tetap 9.',
          explainHtml: f(7, 9) + ' − ' + f(3, 9) + ' = ' + f('7-3', 9) + ' = ' + f(4, 9) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'mcq',
          promptHtml: 'Hasil dari ' + f(5, 6) + ' − ' + f(1, 6) + ' dalam bentuk paling sederhana adalah...',
          options: [
            { html: f(2, 3), value: '2/3' },
            { html: f(4, 6), value: '4/6' },
            { html: f(1, 3), value: '1/3' },
            { html: f(1, 2), value: '1/2' }
          ],
          answer: '2/3',
          hint: f(5, 6) + ' − ' + f(1, 6) + ' = ' + f(4, 6) + ', lalu sederhanakan.',
          explainHtml: f(4, 6) + ' disederhanakan dengan membagi 2 menjadi ' + f(2, 3) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'builder',
          shape: 'bar',
          targetNum: 5,
          targetDen: 6,
          promptHtml: 'Bimo makan ' + f(2, 6) + ' batang cokelat, lalu makan lagi ' + f(3, 6) + ' batang. Warnai total cokelat yang dimakan Bimo!',
          hint: '2/6 + 3/6 = 5/6. Warnai 5 kotak.',
          explainHtml: f(2, 6) + ' + ' + f(3, 6) + ' = ' + f(5, 6) + ' batang cokelat.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 1, den: 2 },
          promptHtml: 'Hitung dan sederhanakan: ' + f(7, 10) + ' − ' + f(2, 10) + ' = ...',
          hint: '7 − 2 = 5 → ' + f(5, 10) + ', lalu sederhanakan.',
          explainHtml: f(7, 10) + ' − ' + f(2, 10) + ' = ' + f(5, 10) + ' = ' + f(1, 2) + '.'
        }
      ],
      '3-2': [
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 5, den: 6 },
          promptHtml: 'Hitunglah: ' + f(1, 2) + ' + ' + f(1, 3) + ' = ...',
          hint: 'KPK dari 2 dan 3 adalah 6. Ubah menjadi ' + f(3, 6) + ' + ' + f(2, 6) + '.',
          explainHtml: f(1, 2) + ' + ' + f(1, 3) + ' = ' + f(3, 6) + ' + ' + f(2, 6) + ' = ' + f(5, 6) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 4 },
          promptHtml: 'Hitunglah: ' + f(1, 4) + ' + ' + f(1, 2) + ' = ...',
          hint: 'KPK dari 4 dan 2 adalah 4. Ubah ' + f(1, 2) + ' menjadi ' + f(2, 4) + '.',
          explainHtml: f(1, 4) + ' + ' + f(2, 4) + ' = ' + f(3, 4) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'mcq',
          promptHtml: 'Hasil dari ' + f(2, 5) + ' + ' + f(1, 2) + ' adalah...',
          options: [
            { html: f(9, 10), value: '9/10' },
            { html: f(3, 7), value: '3/7' },
            { html: f(7, 10), value: '7/10' },
            { html: f(3, 10), value: '3/10' }
          ],
          answer: '9/10',
          hint: 'KPK dari 5 dan 2 adalah 10. Jadi ' + f(4, 10) + ' + ' + f(5, 10) + '.',
          explainHtml: f(2, 5) + ' = ' + f(4, 10) + ' dan ' + f(1, 2) + ' = ' + f(5, 10) + '. Dijumlahkan menjadi ' + f(9, 10) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 11, den: 12 },
          promptHtml: 'Hitunglah: ' + f(2, 3) + ' + ' + f(1, 4) + ' = ...',
          hint: 'KPK dari 3 dan 4 adalah 12.',
          explainHtml: f(2, 3) + ' = ' + f(8, 12) + ', ' + f(1, 4) + ' = ' + f(3, 12) + '. Total = ' + f(11, 12) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'mcq',
          promptHtml: 'Hasil dari ' + f(1, 6) + ' + ' + f(2, 3) + ' adalah...',
          options: [
            { html: f(5, 6), value: '5/6' },
            { html: f(3, 9), value: '3/9' },
            { html: f(4, 6), value: '4/6' },
            { html: f(1, 2), value: '1/2' }
          ],
          answer: '5/6',
          hint: 'Ubah ' + f(2, 3) + ' menjadi berpenyebut 6: ' + f(4, 6) + '.',
          explainHtml: f(1, 6) + ' + ' + f(4, 6) + ' = ' + f(5, 6) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'mcq',
          promptHtml: 'Lala membuat sirup dengan ' + f(1, 3) + ' liter air dan ' + f(1, 6) + ' liter sirup manis. Total volumenya adalah...',
          options: [
            { html: f(1, 2) + ' liter', value: '1/2' },
            { html: f(2, 9) + ' liter', value: '2/9' },
            { html: f(2, 6) + ' liter', value: '2/6' },
            { html: f(5, 6) + ' liter', value: '5/6' }
          ],
          answer: '1/2',
          hint: f(1, 3) + ' = ' + f(2, 6) + '. Jumlahkan dengan ' + f(1, 6) + ' lalu sederhanakan.',
          explainHtml: f(2, 6) + ' + ' + f(1, 6) + ' = ' + f(3, 6) + ' = ' + f(1, 2) + ' liter.'
        }
      ],
      '3-3': [
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 1, den: 6 },
          promptHtml: 'Hitunglah: ' + f(1, 2) + ' − ' + f(1, 3) + ' = ...',
          hint: 'KPK dari 2 dan 3 adalah 6 → ' + f(3, 6) + ' − ' + f(2, 6) + '.',
          explainHtml: f(1, 2) + ' − ' + f(1, 3) + ' = ' + f(3, 6) + ' − ' + f(2, 6) + ' = ' + f(1, 6) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 8 },
          promptHtml: 'Hitunglah: ' + f(3, 4) + ' − ' + f(3, 8) + ' = ...',
          hint: 'Ubah ' + f(3, 4) + ' menjadi ' + f(6, 8) + '.',
          explainHtml: f(6, 8) + ' − ' + f(3, 8) + ' = ' + f(3, 8) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'mcq',
          promptHtml: 'Hasil dari ' + f(1, 2, 2) + ' + ' + f(1, 4, 1) + ' adalah...',
          options: [
            { html: f(3, 4, 3), value: '3 3/4' },
            { html: f(2, 6, 3), value: '3 2/6' },
            { html: f(1, 4, 3), value: '3 1/4' },
            { html: f(3, 4, 2), value: '2 3/4' }
          ],
          answer: '3 3/4',
          hint: 'Jumlahkan bilangan bulat (2 + 1 = 3), lalu jumlahkan pecahannya (' + f(1, 2) + ' + ' + f(1, 4) + ').',
          explainHtml: '(2 + 1) + (' + f(2, 4) + ' + ' + f(1, 4) + ') = ' + f(3, 4, 3) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'mcq',
          promptHtml: 'Hasil dari ' + f(3, 4, 3) + ' − ' + f(1, 2, 1) + ' adalah...',
          options: [
            { html: f(1, 4, 2), value: '2 1/4' },
            { html: f(1, 2, 2), value: '2 1/2' },
            { html: f(3, 4, 2), value: '2 3/4' },
            { html: f(1, 4, 1), value: '1 1/4' }
          ],
          answer: '2 1/4',
          hint: 'Kurangi bilangan bulat (3 − 1 = 2), lalu kurangi pecahannya (' + f(3, 4) + ' − ' + f(2, 4) + ').',
          explainHtml: '(3 − 1) + (' + f(3, 4) + ' − ' + f(2, 4) + ') = ' + f(1, 4, 2) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 10 },
          promptHtml: 'Hitunglah: ' + f(4, 5) + ' − ' + f(1, 2) + ' = ...',
          hint: 'KPK 5 dan 2 adalah 10 → ' + f(8, 10) + ' − ' + f(5, 10) + '.',
          explainHtml: f(8, 10) + ' − ' + f(5, 10) + ' = ' + f(3, 10) + '.'
        },
        {
          topic: 'tambah_kurang',
          kind: 'mcq',
          promptHtml: 'Panjang pita Naila 1 ' + f(1, 2) + ' m, lalu dipotong ' + f(3, 4) + ' m. Sisa pita Naila adalah...',
          options: [
            { html: f(3, 4) + ' m', value: '3/4' },
            { html: f(1, 4) + ' m', value: '1/4' },
            { html: f(1, 2) + ' m', value: '1/2' },
            { html: f(1, 4, 1) + ' m', value: '1 1/4' }
          ],
          answer: '3/4',
          hint: 'Ubah 1 ' + f(1, 2) + ' menjadi pecahan biasa ' + f(3, 2) + ' = ' + f(6, 4) + '.',
          explainHtml: f(6, 4) + ' − ' + f(3, 4) + ' = ' + f(3, 4) + ' m.'
        }
      ],
      '4-1': [
        {
          topic: 'kali_bagi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 10 },
          promptHtml: 'Hitunglah: ' + f(1, 2) + ' × ' + f(3, 5) + ' = ...',
          hint: 'Kalikan pembilang dengan pembilang, dan penyebut dengan penyebut.',
          explainHtml: f('1×3', '2×5') + ' = ' + f(3, 10) + '.'
        },
        {
          topic: 'kali_bagi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 2, den: 3 },
          promptHtml: 'Hitung dan sederhanakan: ' + f(4, 5) + ' × ' + f(5, 6) + ' = ...',
          hint: '4×5 = 20, 5×6 = 30. Sederhanakan ' + f(20, 30) + '!',
          explainHtml: f('4×5', '5×6') + ' = ' + f(20, 30) + ' = ' + f(2, 3) + '.'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: 'Hasil dari <strong>6 × ' + f(2, 3) + '</strong> adalah...',
          options: [
            { html: '4', value: '4' },
            { html: '3', value: '3' },
            { html: f(12, 18), value: '12/18' },
            { html: '2', value: '2' }
          ],
          answer: '4',
          hint: '6 × 2 = 12, lalu dibagi 3.',
          explainHtml: '6 × ' + f(2, 3) + ' = ' + f(12, 3) + ' = <strong>4</strong>.'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: 'Hasil dari ' + f(1, 2, 1) + ' × ' + f(2, 3) + ' adalah...',
          options: [
            { html: '1', value: '1' },
            { html: f(2, 3), value: '2/3' },
            { html: f(1, 3, 1), value: '1 1/3' },
            { html: f(1, 2), value: '1/2' }
          ],
          answer: '1',
          hint: 'Ubah ' + f(1, 2, 1) + ' menjadi pecahan biasa ' + f(3, 2) + ' terlebih dahulu.',
          explainHtml: f(3, 2) + ' × ' + f(2, 3) + ' = ' + f(6, 6) + ' = <strong>1</strong>.'
        },
        {
          topic: 'kali_bagi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 8 },
          promptHtml: 'Hitunglah: ' + f(3, 4) + ' × ' + f(1, 2) + ' = ...',
          hint: '3×1 = 3, 4×2 = 8.',
          explainHtml: f(3, 4) + ' × ' + f(1, 2) + ' = ' + f(3, 8) + '.'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: 'Di kelas ada 20 siswa. Sebanyak ' + f(3, 5) + ' bagian suka matematika. Banyak siswa yang suka matematika adalah...',
          options: [
            { html: '12 siswa', value: '12' },
            { html: '15 siswa', value: '15' },
            { html: '8 siswa', value: '8' },
            { html: '10 siswa', value: '10' }
          ],
          answer: '12',
          hint: 'Hitung ' + f(3, 5) + ' × 20.',
          explainHtml: f(3, 5) + ' × 20 = ' + f(60, 5) + ' = <strong>12 siswa</strong>.'
        }
      ],
      '4-2': [
        {
          topic: 'kali_bagi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 1, den: 6 },
          promptHtml: 'Hitunglah: ' + f(1, 2) + ' ÷ 3 = ...',
          hint: 'Membagi 3 sama dengan mengalikan dengan ' + f(1, 3) + '.',
          explainHtml: f(1, 2) + ' ÷ 3 = ' + f(1, 2) + ' × ' + f(1, 3) + ' = ' + f(1, 6) + '.'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: 'Hasil dari <strong>4 ÷ ' + f(1, 2) + '</strong> adalah...',
          options: [
            { html: '8', value: '8' },
            { html: '2', value: '2' },
            { html: f(1, 8), value: '1/8' },
            { html: '4', value: '4' }
          ],
          answer: '8',
          hint: 'Ubah pembagian menjadi perkalian dengan membalik pecahan kedua: 4 × ' + f(2, 1) + '.',
          explainHtml: '4 ÷ ' + f(1, 2) + ' = 4 × 2 = <strong>8</strong>.'
        },
        {
          topic: 'kali_bagi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 8, den: 9 },
          promptHtml: 'Hitunglah: ' + f(2, 3) + ' ÷ ' + f(3, 4) + ' = ...',
          hint: 'Balik pecahan kedua menjadi ' + f(4, 3) + ', lalu kalikan: ' + f(2, 3) + ' × ' + f(4, 3) + '.',
          explainHtml: f(2, 3) + ' ÷ ' + f(3, 4) + ' = ' + f(2, 3) + ' × ' + f(4, 3) + ' = ' + f(8, 9) + '.'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: 'Hasil dari ' + f(3, 5) + ' ÷ ' + f(3, 10) + ' adalah...',
          options: [
            { html: '2', value: '2' },
            { html: f(1, 2), value: '1/2' },
            { html: f(9, 50), value: '9/50' },
            { html: '3', value: '3' }
          ],
          answer: '2',
          hint: f(3, 5) + ' × ' + f(10, 3) + ' = ' + f(30, 15) + '.',
          explainHtml: f(3, 5) + ' × ' + f(10, 3) + ' = ' + f(30, 15) + ' = <strong>2</strong>.'
        },
        {
          topic: 'kali_bagi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 2, den: 5 },
          promptHtml: 'Hitunglah: ' + f(4, 5) + ' ÷ 2 = ...',
          hint: f(4, 5) + ' × ' + f(1, 2) + ' lalu sederhanakan.',
          explainHtml: f(4, 5) + ' × ' + f(1, 2) + ' = ' + f(4, 10) + ' = ' + f(2, 5) + '.'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: 'Sebuah tali sepanjang 3 meter dipotong menjadi bagian masing-masing ' + f(3, 4) + ' meter. Banyak potongan tali adalah...',
          options: [
            { html: '4 potong', value: '4' },
            { html: '3 potong', value: '3' },
            { html: '6 potong', value: '6' },
            { html: '2 potong', value: '2' }
          ],
          answer: '4',
          hint: 'Hitung 3 ÷ ' + f(3, 4) + ' = 3 × ' + f(4, 3) + '.',
          explainHtml: '3 × ' + f(4, 3) + ' = ' + f(12, 3) + ' = <strong>4 potong</strong>.'
        }
      ],
      '4-3': [
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: '👑 <strong>Tantangan Raja Pecahan #1:</strong> Ibu membeli 2 ' + f(1, 2) + ' kg gula, lalu membeli lagi 1 ' + f(1, 4) + ' kg. Total gula Ibu adalah...',
          options: [
            { html: f(3, 4, 3) + ' kg', value: '3 3/4' },
            { html: f(1, 4, 3) + ' kg', value: '3 1/4' },
            { html: f(1, 2, 3) + ' kg', value: '3 1/2' },
            { html: f(3, 4, 2) + ' kg', value: '2 3/4' }
          ],
          answer: '3 3/4',
          hint: 'Jumlahkan bilangan bulatnya (2 + 1) dan pecahannya (' + f(1, 2) + ' + ' + f(1, 4) + ').',
          explainHtml: '(2 + 1) + (' + f(2, 4) + ' + ' + f(1, 4) + ') = ' + f(3, 4, 3) + ' kg.'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: '👑 <strong>Tantangan #2:</strong> Sebuah taman seluas 40 m². Sebanyak ' + f(1, 4) + ' bagian ditanami bunga mawar dan 50% ditanami rumput. Luas tanah untuk mawar adalah...',
          options: [
            { html: '10 m²', value: '10' },
            { html: '20 m²', value: '20' },
            { html: '15 m²', value: '15' },
            { html: '8 m²', value: '8' }
          ],
          answer: '10',
          hint: 'Hitung ' + f(1, 4) + ' × 40 m².',
          explainHtml: f(1, 4) + ' × 40 = <strong>10 m²</strong>.'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: '👑 <strong>Tantangan #3:</strong> Pak Budi memiliki 4 ' + f(1, 2) + ' liter madu dan akan dikemas dalam botol berukuran ' + f(3, 4) + ' liter. Banyak botol yang dibutuhkan adalah...',
          options: [
            { html: '6 botol', value: '6' },
            { html: '5 botol', value: '5' },
            { html: '4 botol', value: '4' },
            { html: '8 botol', value: '8' }
          ],
          answer: '6',
          hint: '4 ' + f(1, 2) + ' = ' + f(9, 2) + '. Lalu hitung ' + f(9, 2) + ' ÷ ' + f(3, 4) + '.',
          explainHtml: f(9, 2) + ' ÷ ' + f(3, 4) + ' = ' + f(9, 2) + ' × ' + f(4, 3) + ' = ' + f(36, 6) + ' = <strong>6 botol</strong>.'
        },
        {
          topic: 'kali_bagi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 3, den: 8 },
          promptHtml: '👑 <strong>Tantangan #4:</strong> Kebun kakek berbentuk persegi panjang dengan panjang ' + f(3, 4) + ' km dan lebar ' + f(1, 2) + ' km. Luas kebun kakek adalah ... km².',
          hint: 'Luas = panjang × lebar = ' + f(3, 4) + ' × ' + f(1, 2) + '.',
          explainHtml: f(3, 4) + ' × ' + f(1, 2) + ' = ' + f(3, 8) + ' km².'
        },
        {
          topic: 'kali_bagi',
          kind: 'mcq',
          promptHtml: '👑 <strong>Tantangan #5:</strong> Harga tas Rp100.000 dengan diskon 25%. Besar potongan harganya adalah...',
          options: [
            { html: 'Rp25.000', value: '25000' },
            { html: 'Rp75.000', value: '75000' },
            { html: 'Rp20.000', value: '20000' },
            { html: 'Rp50.000', value: '50000' }
          ],
          answer: '25000',
          hint: '25% sama dengan ' + f(1, 4) + '. Hitung ' + f(1, 4) + ' × Rp100.000.',
          explainHtml: '25% × 100.000 = ' + f(1, 4) + ' × 100.000 = <strong>Rp25.000</strong>.'
        },
        {
          topic: 'kali_bagi',
          kind: 'frac_input',
          requireSimplified: true,
          answer: { num: 7, den: 12 },
          promptHtml: '👑 <strong>Tantangan Bos Terakhir:</strong> Sari membaca ' + f(1, 3) + ' buku di hari Senin dan ' + f(1, 4) + ' buku di hari Selasa. Total bagian buku yang sudah dibaca Sari adalah...',
          hint: 'Jumlahkan ' + f(1, 3) + ' + ' + f(1, 4) + ' dengan KPK = 12.',
          explainHtml: f(1, 3) + ' + ' + f(1, 4) + ' = ' + f(4, 12) + ' + ' + f(3, 12) + ' = ' + f(7, 12) + ' bagian buku.'
        }
      ]
    };

    var list = (bank[stageId] || []).map(function (q, idx) {
      var clone = Object.assign({}, q, { id: stageId + '-' + idx });
      if (clone.options) {
        clone.options = shuffle(clone.options);
      }
      return clone;
    });
    return list;
  }

  function generateTimeAttackQuestions() {
    var all = [];
    WORLDS.forEach(function (w) {
      w.stages.forEach(function (s) {
        getStageQuestions(s.id).forEach(function (q) {
          if (q.kind === 'mcq') {
            all.push(q);
          }
        });
      });
    });
    return shuffle(all).slice(0, 15);
  }

  global.FractionBank = {
    WORLDS: WORLDS,
    TOPIC_LABELS: TOPIC_LABELS,
    getStageQuestions: getStageQuestions,
    generateTimeAttackQuestions: generateTimeAttackQuestions,
    gcd: gcd
  };
})(window);
