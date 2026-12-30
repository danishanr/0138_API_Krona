# Krona REST API

Backend untuk aplikasi Android [Krona](https://github.com/danishanr/0138_Krona), aplikasi pencatatan dan pemantauan hipertensi. Dibuat dengan Node.js, Express, Sequelize, dan MySQL, dengan autentikasi JWT.

- **Base URL:** `https://0138-krona-pam.vercel.app/api/`
- **Swagger UI:** https://0138-krona-pam.vercel.app/api-docs
- **OpenAPI:** https://0138-krona-pam.vercel.app/openapi.json
- **Health check:** https://0138-krona-pam.vercel.app/api/health

## Endpoint

Semua endpoint fitur memerlukan header `Authorization: Bearer <accessToken>`.

| Endpoint | Method | Kegunaan |
| --- | --- | --- |
| `/api/auth/register` | POST | Mendaftarkan akun |
| `/api/auth/login` | POST | Login dan menerima access token serta refresh token |
| `/api/auth/refresh` | POST | Meminta access token baru |
| `/api/auth/logout` | POST | Logout |
| `/api/auth/me` | GET | Profil akun yang sedang login |
| `/api/blood-pressures` | GET, POST | Riwayat, pencarian tanggal, dan tambah tekanan darah |
| `/api/blood-pressures/stats` | GET | Statistik tekanan darah |
| `/api/symptoms` | GET, POST | Riwayat, pencarian, dan tambah gejala |
| `/api/doctor-visits` | GET, POST | Riwayat, pencarian tanggal, dan tambah kontrol dokter |
| `/api/medicines` | GET, POST | Riwayat, pencarian, dan tambah obat |
| `/api/lifestyles` | GET, POST | Riwayat, pencarian, dan tambah gaya hidup |
| `/api/{fitur}/{id}` | GET, PUT, DELETE | Detail, ubah, dan hapus data pada kelima fitur di atas |
| `/api/health` | GET | Status server dan koneksi database |
| `/api/chat` | POST | Asisten edukasi kesehatan. Di luar SRS dan tidak dipakai aplikasi Android |

Daftar data memakai `page` dan `limit` (bawaan 20 data per halaman).

## Struktur Folder

```text
server.js             Menjalankan server lokal
api/                  Titik masuk Vercel
src
├── app.js            Konfigurasi Express dan pendaftaran route
├── config            Koneksi database dan sinkronisasi tabel
├── models            Enam model Sequelize beserta relasinya
├── routes            Alamat endpoint
├── validators        Aturan validasi. commonRules.js berisi aturan yang dipakai bersama
├── middlewares       Pemeriksaan token, hasil validasi, dan error
├── controllers       Logika setiap fitur
├── utils             JWT, pagination, pencarian, dan pemeriksaan data ganda
└── docs              Spesifikasi OpenAPI
```

## Database

| Tabel | Isi | Relasi |
| --- | --- | --- |
| `pengguna` | Akun | |
| `tekanan_darah` | Hasil pengukuran | `id_user` ke `pengguna` |
| `gejala` | Keluhan dan tingkat keparahan | `id_user` ke `pengguna` |
| `kontrol_dokter` | Kunjungan dan target tekanan darah | `id_user` ke `pengguna` |
| `obat` | Obat dari kunjungan dokter | `id_kontrol` ke `kontrol_dokter` |
| `gaya_hidup` | Aktivitas gaya hidup | `id_user` ke `pengguna` |

Tabel mengikuti RAT pada SRS. Kolom `dosis`, `frekuensi`, dan `target` ditambahkan sesuai kebutuhan fungsional, sedangkan `created_at` dan `updated_at` dibuat otomatis oleh Sequelize. Kontrol dokter yang masih memiliki obat tidak dapat dihapus (`409 Conflict`).

## Validasi dan Keamanan

- Password disimpan dalam bentuk hash bcrypt dan tidak pernah dikirim dalam respons.
- Access token berlaku 15 menit dan refresh token 7 hari pada konfigurasi contoh.
- Setiap data diperiksa pemiliknya. Data milik akun lain dibalas `404`.
- Input diperiksa dengan `express-validator`, dan data ganda dibalas `409`.
- Pesan error server tidak menampilkan detail database.

Logout menghapus token di perangkat. Server tidak menyimpan daftar token, sehingga token yang sudah dibuat berakhir sesuai masa berlakunya.

## Menjalankan di Lokal

1. Clone repositori ini, lalu jalankan `npm ci`.
2. Buat database MySQL bernama `krona_db`.
3. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi database dan dua secret JWT yang berbeda.
4. Jalankan `npm run db:sync` untuk membuat tabel.
5. Jalankan `npm run dev`, lalu buka http://localhost:3000/api-docs.

## Environment Variables

| Variabel | Keterangan |
| --- | --- |
| `NODE_ENV` | `development` atau `production` |
| `PORT` | Port server lokal |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` | Koneksi MySQL |
| `DB_SSL` | `true` untuk Aiven, `false` untuk lokal |
| `DB_SSL_CA` | Sertifikat CA dari Aiven |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Dua secret acak yang berbeda |
| `JWT_ACCESS_EXPIRES`, `JWT_REFRESH_EXPIRES` | Masa berlaku token, misalnya `15m` dan `7d` |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Hanya untuk endpoint chat, boleh kosong |

Nilai asli hanya disimpan di `.env` lokal dan di pengaturan Vercel, tidak pernah di repositori.

## Deployment

Backend berjalan di Vercel dan terhubung ke Aiven MySQL melalui SSL. Setiap push ke branch `main` akan memicu deployment baru.
