# 📬 Kotak Saran - Aplikasi Suggestion Box

Aplikasi sistem kotak saran untuk department/divisi area kerja. Berfungsi untuk mengumpulkan masukan-masukan dari karyawan dan dikumpulkan menjadi 1 data terpusat.

## 📋 Fitur Lengkap

| Fitur | Status | Deskripsi |
|-------|--------|-----------|
| 🔢 Auto-increment NO | ✅ | Nomor otomatis berdasarkan data masuk |
| 📝 Input Form | ✅ | Nama, Masalah, Lokasi, Saran, Foto |
| 🌐 Bahasa IDN/CHN | ✅ | Toggle Indonesia/China |
| 📤 Export PDF | ✅ | Export ke format PDF |
| 📊 Export Excel | ✅ | Export ke format Excel |
| ⏱️ Real-time | ✅ | Auto-refresh data setiap 3 detik |
| 📷 Upload Foto | ✅ | Akses galeri/kamera HP |
| 📱 Mobile Responsive | ✅ | Desain optimal untuk HP |
| ⏱️ Real-time Clock | ✅ | Tampilan waktu nyata |

## 📁 Struktur Project

```
kotak_saran/
├── backend/
│   ├── package.json        # Dependencies backend
│   ├── server.js           # Server Express.js
│   ├── database.js         # Database SQLite
│   ├── routes.js           # API Routes
│   └── kotaksaran.db      # Database file (auto-generate)
├── frontend/
│   ├── index.html         # Halaman utama
│   ├── css/
│   │   └── style.css      # Styling responsive
│   └── js/
│       └── app.js         # Logika aplikasi
└── README.md              # Dokumentasi
```

## 🚀 Cara Menjalankan

### 1. Install Dependencies Backend

```bash
cd backend
npm install
```

### 2. Jalankan Server

```bash
cd backend
npm start
```

Server akan berjalan di: **http://localhost:3000**

### 3. Buka Aplikasi

Buka browser dan akses: **http://localhost:3000**

## 📱 Cara Penggunaan

### Input Saran
1. Klik tab "Input Saran"
2. Isi form: Nama, Masalah, Lokasi, Saran
3. Opsional: Upload foto masalah
4. Klik tombol "KIRIM"

### Lihat Daftar Saran
1. Klik tab "Daftar Saran"
2. Data akan auto-refresh setiap 3 detik
3. Cari data dengan kolom pencarian
4. Klik header tabel untuk sorting

### Export Data
1. Klik tab "Export"
2. Pilih format: PDF atau Excel
3. Data akan terdownload otomatis

### Ganti Bahasa
1. Klik tombol "IDN/CHN" di pojok kanan atas
2. Toggle antara Indonesia dan China

## 🔧 Teknologi

| Bagian | Teknologi |
|--------|-----------|
| Backend | Node.js + Express.js |
| Database | SQLite (better-sqlite3) |
| Frontend | HTML5 + CSS3 + JavaScript |
| Export PDF | jsPDF + jsPDF-AutoTable |
| Export Excel | SheetJS (xlsx) |
| Upload File | Multer |

## 📊 Struktur Database

### Tabel: saran

| Kolom | Tipe | Deskripsi |
|-------|------|-----------|
| id | INTEGER | Primary Key (Auto-increment) |
| no | INTEGER | Nomor urut otomatis |
| nama_pemberi_saran | TEXT | Nama karyawan |
| masalah | TEXT | Deskripsi masalah |
| lokasi_masalah | TEXT | Lokasi masalah |
| saran_perbaikan | TEXT | Saran perbaikan |
| foto | TEXT | Path foto (nullable) |
| created_at | DATETIME | Timestamp pembuatan |

## 🔌 API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | /api/saran | Get semua saran |
| GET | /api/saran/next-no | Get nomor urut berikutnya |
| POST | /api/saran | Tambah saran baru |
| DELETE | /api/saran/:id | Hapus saran |
| GET | /api/saran/export/excel | Get data untuk Excel |
| GET | /api/saran/export/pdf | Get data untuk PDF |

## 🎨 Screenshots

### Mobile View
```
┌─────────────────────┐
│  📬 Kotak Saran     │
│  🇮🇩 IDN/CHN        │
├─────────────────────┤
│  Senin, 15 Jan 2024 │
│  10:30:45           │
├─────────────────────┤
│  📝 Input │ 📋 List │
│  📤 Export           │
├─────────────────────┤
│  📝 Form Saran       │
│                     │
│  No: 15             │
│  👤 Nama: ...       │
│  ⚠️ Masalah: ...    │
│  📍 Lokasi: ...     │
│  💡 Saran: ...      │
│  📷 Foto: [PILIH]   │
│                     │
│  [ KIRIM ]          │
└─────────────────────┘
```

## 🔧 Troubleshooting

### Port 3000 sudah digunakan
```bash
# Edit server.js dan ubah PORT
PORT=3001 node server.js
```

### Database error
Hapus file `backend/kotaksaran.db` dan restart server

### Foto tidak muncul
Pastikan folder `backend/uploads/` ada dan writable

## 📝 Lisensi

Proyek ini dibuat untuk keperluan internal department/divisi.

---

**Dibuat dengan ❤️ untuk kenyamanan karyawan**

