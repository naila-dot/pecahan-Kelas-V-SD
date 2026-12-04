# 🎮 Petualangan Pulau Pecahan — Gamifikasi Matematika Kelas V SD

Aplikasi web **gamifikasi pembelajaran Matematika Kelas V SD** khusus materi **Pecahan**, dirancang ramah anak, interaktif, dan dapat langsung dijalankan di browser (tanpa instalasi backend maupun build tool).

## ✨ Fitur Gamifikasi & Pembelajaran

1. **4 Pulau Petualangan (12 Stage + Tantangan Bos)** sesuai materi Pecahan Kelas V SD:
   - **Pulau 1 — Lembah Pecahan Senilai**: Mengenal pembilang & penyebut, mewarnai pecahan visual, pecahan senilai, serta membandingkan pecahan (`<`, `=`, `>`).
   - **Pulau 2 — Menara Konversi Bentuk**: Mengubah pecahan biasa ↔ pecahan campuran ↔ desimal ↔ persen.
   - **Pulau 3 — Jembatan Tambah & Kurang**: Penjumlahan dan pengurangan pecahan berpenyebut sama, penyebut berbeda (mencari KPK), dan pecahan campuran.
   - **Pulau 4 — Benteng Kali, Bagi & Bos Akhir**: Perkalian pecahan, pembagian pecahan, serta soal cerita kehidupan sehari-hari.
2. **Tipe Tantangan Interaktif**:
   - **Warnai Kue / Cokelat Pecahan**: Klik potongan pizza atau batang cokelat secara langsung untuk membentuk pecahan target.
   - **Pilihan Ganda Visual**: Dilengkapi diagram pecahan SVG otomatis.
   - **Isian Pecahan & Angka**: Latihan menuliskan pembilang/penyebut atau hasil konversi.
   - **Pembahasan Langkah demi Langkah**: Penjelasan cara penyelesaian (termasuk KPK & penyederhanaan) setiap selesai menjawab soal.
3. **Mekanik Game Lengkap**:
   - **Avatar Penjelajah** (4 pilihan karakter lucu) & sistem **XP + Level**.
   - **3 Hati (Nyawa)** per misi, **Combo Streak** (`x2`, `x3`) untuk bonus koin & XP.
   - **Bintang (1–3 ⭐)** tiap stage, **Toko Power-Up** (*Petunjuk*, *Tambah Nyawa*, *Koin Ganda*), dan **Koleksi Lencana Prestasi**.
   - **Mode Kilat (Time Attack 60 Detik)** & **Papan Peringkat Kelas** (tersimpan di `localStorage`).
4. **Lab Eksplorasi Pecahan**:
   - Alat peraga interaktif untuk membandingkan dua pecahan secara visual (diagram lingkaran & batang) sekaligus melihat nilai desimal dan persennya.
5. **Laporan Kemajuan Belajar**:
   - Memantau akurasi siswa per topik (Senilai/Banding, Konversi, Tambah/Kurang, Kali/Bagi) untuk membantu guru atau orang tua.

## 🚀 Cara Menjalankan

### 1. Langsung di Browser
Buka file `index.html` langsung di browser (Chrome, Edge, Firefox), atau jalankan lewat server statis lokal / GitHub Pages.

### 2. Mengaktifkan GitHub Pages
1. Pastikan seluruh file sudah di-push ke branch `main` di repositori GitHub.
2. Buka **Settings → Pages** di repositori GitHub Anda.
3. Pada bagian **Source**, pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Aplikasi siap diakses melalui tautan GitHub Pages Anda.

## 📁 Struktur File

```text
pecahan-/
├── index.html          # Struktur antarmuka utama aplikasi
├── css/
│   └── styles.css      # Tata letak responsif, animasi, dan tema ramah anak
├── js/
│   ├── audio.js        # Efek suara interaktif (Web Audio API)
│   ├── visuals.js      # Generator diagram SVG pizza, batang, dan kanvas interaktif
│   ├── questions.js    # Bank & generator soal pecahan Kelas V SD + pembahasan
│   ├── storage.js      # Penyimpanan progres, lencana, power-up, dan leaderboard
│   └── app.js          # Logika permainan, peta misi, lab pecahan, dan laporan
└── README.md
```
