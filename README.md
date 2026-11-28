# RuangKu — Phase 1 (Mobile-first UI)

Starter project RuangKu dengan tema Light, navigasi Topbar, dan rancangan akun multi-user.

## Yang sudah tersedia

- Halaman Masuk dan Daftar (UI).
- Dashboard ringkasan.
- Topbar responsif dengan navigasi Beranda, File Saya, To-Do List, dan Keuangan.
- Tampilan keuangan dengan ringkasan pemasukan/pengeluaran, filter bulanan, saldo berjalan, edit, dan hapus transaksi.
- Form transaksi yang mendukung input nominal manual, tombol nominal cepat (tap), keterangan manual, kategori tap, dan pemilih tanggal.
- To-Do List dasar: tambah, checklist, pilih tanggal, dan hapus kegiatan.
- Penyimpanan prototipe di localStorage, dipisahkan berdasarkan email akun pada browser.
- Kerangka integrasi Laravel API untuk register/login/logout.

## Persyaratan

- Node.js 20 atau lebih baru direkomendasikan.
- npm.
- Backend Laravel 12 + MySQL diperlukan untuk autentikasi multi-user yang sesungguhnya dan penyimpanan lintas perangkat.

## Menjalankan frontend

1. Ekstrak ZIP.
2. Buka terminal pada folder `ruangku-phase1`.
3. Jalankan:

   ```bash
   npm install
   npm run dev
   ```

4. Buka alamat lokal yang tampil di terminal, biasanya `http://localhost:5173`.

Untuk build production:

```bash
npm run build
```

## Mode prototipe vs multi-user sungguhan

Secara default `VITE_API_URL` kosong. Aplikasi berjalan dalam mode prototipe: session dan data contoh disimpan pada browser yang sama melalui `localStorage`. Ini hanya untuk mencoba tampilan dan alur interaksi. Ini BUKAN autentikasi aman, tidak menyinkronkan data ke server, dan tidak boleh dipakai untuk menyimpan data keuangan atau dokumen sensitif.

Untuk menghubungkan Laravel API:

1. Siapkan Laravel 12 dan MySQL.
2. Pasang dan aktifkan Laravel Sanctum sesuai instruksi pada `backend-laravel/README.md`.
3. Salin file controller dan route dari folder `backend-laravel/` ke proyek Laravel.
4. Atur CORS agar origin frontend diizinkan.
5. Isi `VITE_API_URL` di file `.env` frontend, contoh `VITE_API_URL=http://127.0.0.1:8000`.
6. Restart `npm run dev`.

## Struktur

```text
ruangku-phase1/
├── src/
│   ├── lib/             # helper local storage dan API
│   ├── App.jsx          # auth, dashboard, finance, tasks, file shell
│   ├── main.jsx
│   └── styles.css       # mobile-first light UI
├── backend-laravel/     # starter controller dan routes untuk Laravel 12
├── .env.example
└── README.md
```

## Catatan pengembangan selanjutnya

- Tahap 2: file storage permanen, folder/subfolder, upload/download, validasi MIME, batas ukuran, dan kebijakan backup.
- Tahap 3: To-Do List dengan database, pengulangan, deadline, dan notifikasi.
- Tahap 4: finance API/database, saldo awal, ekspor CSV/XLSX, dan laporan.
- Sebelum rilis, tambahkan otorisasi per pengguna, rate limiting, validasi server, audit keamanan, backup, serta pengujian.
