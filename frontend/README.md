# Eco-Share — Frontend Web Application (Vue 3)

Frontend transaksional & autentikasi untuk platform peminjaman barang **Eco-Share**,
dikembangkan di atas backend API (Node.js/Express, MySQL, Sequelize, JWT, MVC + Service Layer)
yang sudah dibangun sebelumnya.

## 1. Arsitektur Sistem

```
┌─────────────────────┐        JWT Bearer Token        ┌──────────────────────┐
│   Vue 3 Frontend     │ ───────────────────────────── ▶│  Eco-Share API        │
│  (Vite + Pinia +     │ ◀───────────────────────────── │  (Express + Sequelize)│
│   Vue Router)        │        JSON Response            │  MySQL Database       │
└─────────────────────┘                                  └──────────────────────┘
```

**Lapisan pada frontend:**

| Lapisan            | Tanggung jawab                                                             |
|---------------------|-----------------------------------------------------------------------------|
| `services/`          | Komunikasi HTTP ke API (axios), 1 file per domain (auth, item, transaction)|
| `stores/` (Pinia)    | State management: sesi login (`auth`), notifikasi global (`notification`) |
| `router/`            | Routing + **guard** autentikasi & otorisasi berbasis role                 |
| `views/`             | Halaman (Login, Register, Dashboard, Items, Transactions, dst.)          |
| `components/`        | Elemen UI reusable (NavBar, Toast, Spinner)                               |

### Autentikasi & Otorisasi (Role Access)

- Login memanggil `POST /auth/login` pada middleware backend, menyimpan `token` (JWT) dan `user.role`
  (`penyewa` / `pemilik`) ke Pinia store + `localStorage`.
- Setiap request otomatis disisipi header `Authorization: Bearer <token>` (lihat `services/api.js`).
- `router/index.js` memiliki navigation guard:
  - `meta.requiresAuth` → redirect ke `/login` jika belum login.
  - `meta.roles: ['pemilik']` → route tertentu (tambah/edit barang, approve transaksi) hanya
    bisa diakses role `pemilik`; role lain diarahkan ke halaman **403 Unauthorized**.
- Jika API balas `401` (token invalid/expired), sesi otomatis dihapus & user dilempar ke login.

### Modul Transaksional

1. **Cek ketersediaan stok otomatis** — saat penyewa membuka modal "Pinjam", frontend memanggil
   `GET /items/:id/availability` untuk validasi stok real-time sebelum form bisa disubmit.
2. **Pembuatan transaksi** — `POST /transactions` dengan payload item + tanggal pinjam/kembali.
3. **Riwayat transaksi** — `GET /transactions`, ditampilkan berbeda sesuai role:
   - Penyewa: melihat status pengajuannya sendiri.
   - Pemilik: bisa **approve/reject** pengajuan (`PATCH /transactions/:id/status`) dan
     menandai barang sudah dikembalikan.

### Unified Error Handling (Reliabilitas)

Semua request API melewati satu axios instance (`services/api.js`) dengan response interceptor yang:
- Menormalisasi seluruh bentuk error (network error, validasi, 401/403/404/409/500) jadi satu struktur seragam.
- Menampilkan pesan lewat store `notification` → komponen `NotificationToast.vue` (toast konsisten di semua halaman).
- Menangani otomatis: `401` → logout + redirect login, `403` → halaman Unauthorized.

## 2. Environment Variables

Salin `.env.example` menjadi `.env` lalu sesuaikan:

```
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_TIMEOUT=10000
```

`.env` **tidak** ikut di-commit (lihat `.gitignore`) — sesuai praktik manajemen environment variable yang aman.

## 3. Cara Menjalankan

```bash
npm install
cp .env.example .env   # lalu sesuaikan VITE_API_BASE_URL ke alamat backend Eco-Share
npm run dev             # development server (Vite)
npm run build            # build production, output di /dist
npm run preview          # preview hasil build
```

## 4. Testing & Review Sebelum Submit

- ✅ `npm run build` dijalankan dan berhasil tanpa error (lihat commit history).
- ✅ Manual test skenario:
  - Login sebagai `penyewa` → tidak bisa akses `/items/new` (redirect ke Unauthorized).
  - Login sebagai `pemilik` → bisa tambah/edit/hapus barang & approve/reject transaksi.
  - Simulasi API down / network error → toast error muncul seragam, tidak ada halaman blank/crash.
  - Token expired (401) → otomatis logout & redirect ke login dengan notifikasi.

## 5. Git Workflow

Repository ini dikembangkan dengan commit message konvensional (`feat:`, `fix:`, `docs:`, `chore:`),
minimal 3 commit bermakna:

1. `chore: setup project structure, vite config, dan dependencies`
2. `feat: implementasi autentikasi (login/register) dan role-based routing`
3. `feat: implementasi modul transaksional (cek stok, peminjaman, riwayat transaksi)`
4. `docs: tambahkan dokumentasi arsitektur dan panduan environment`

Bisa dipush ke repository yang sama dengan backend (`arwishilal15/eco-share`) sebagai folder
`frontend/`, atau ke repository terpisah — keduanya sesuai ketentuan soal.

## 6. Tech Stack

- Vue 3 (Composition API, `<script setup>`)
- Vue Router 4 (navigation guard untuk role access)
- Pinia (state management: auth session & notifikasi)
- Axios (HTTP client + interceptor)
- Vite (build tool)
