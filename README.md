# SaMa — SakuMahasiswa

Aplikasi web mobile-first **SakuMahasiswa (SaMa)** untuk membantu mahasiswa mengelola anggaran harian, analisis pengeluaran kampus, tabungan pos impian, serta profil & preferensi keuangan.

## Struktur Project

```
CodingPromt/
├── index.html                  # Halaman utama aplikasi (4 tab: Beranda, Analisis, Tabungan, Profil)
├── manifest.json               # Web App Manifest (PWA)
├── package.json                # Metadata & script untuk menjalankan server lokal
├── css/
│   └── styles.css              # Base styling, safe-area, scrollbar, animasi & print style
└── js/
    ├── tailwind-config.js      # Konfigurasi design token Tailwind (warna, tipografi, spacing)
    ├── state.js                # State terpusat, LocalStorage persistence, formatter & modal helper
    ├── app.js                  # Navigasi bottom tab, notifikasi & inisialisasi aplikasi
    └── views/
        ├── beranda.js          # Logika & render tab Beranda (batas harian, catat & filter transaksi)
        ├── analisis.js         # Logika & render tab Analisis (kategori, grafik SVG mingguan, proyeksi & ekspor PDF LPJ)
        ├── tabungan.js         # Logika & render tab Tabungan (pos impian, auto-simpan, simulasi & riwayat setoran)
        └── profil.js           # Logika & render tab Profil (identitas mahasiswa, dompet, preferensi, keamanan & bantuan)
```

## Cara Menjalankan

1. **Buka langsung di browser:** klik dua kali `index.html`.
2. **Atau jalankan server lokal:**
   ```bash
   npm run dev
   ```
   Lalu buka `http://localhost:3000` di browser.
