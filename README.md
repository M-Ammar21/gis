# GIS Dashboard

Aplikasi dashboard GIS berbasis Laravel 12, Inertia React, Vite, Leaflet, dan SQLite.

## Kebutuhan Sistem

Pastikan perangkat sudah memiliki:

- PHP 8.3 atau lebih baru
- Composer
- Node.js dan npm
- SQLite extension untuk PHP
- Git

Jika menggunakan Laragon, aktifkan PHP 8.3 dan pastikan Composer serta Node.js sudah bisa dipanggil dari terminal.

## Instalasi

1. Clone repository.

```bash
git clone <url-repository>
cd gis
```

Jika project sudah ada di lokal, cukup masuk ke folder project:

```bash
cd c:\laragon\www\gis
```

2. Install dependency backend.

```bash
composer install
```

3. Salin file environment.

```bash
copy .env.example .env
```

Untuk Git Bash/Linux/macOS:

```bash
cp .env.example .env
```

4. Generate application key.

```bash
php artisan key:generate
```

5. Siapkan database SQLite.

Pastikan file database tersedia:

```bash
type nul > database\database.sqlite
```

Untuk Git Bash/Linux/macOS:

```bash
touch database/database.sqlite
```

Pastikan konfigurasi database di `.env` menggunakan SQLite:

```env
DB_CONNECTION=sqlite
```

6. Jalankan migrasi database.

```bash
php artisan migrate
```

7. Install dependency frontend.

```bash
npm install
```

8. Jalankan aplikasi untuk development.

Gunakan dua terminal.

Terminal pertama:

```bash
php artisan serve
```

Terminal kedua:

```bash
npm run dev
```

Buka aplikasi di browser:

```text
http://127.0.0.1:8000
```

## Instalasi Cepat

Project ini juga menyediakan script setup dari Composer:

```bash
composer run setup
```

Script tersebut akan menginstall dependency PHP, membuat `.env` jika belum ada, membuat application key, menjalankan migrasi, menginstall dependency npm, dan build asset frontend.

Setelah selesai, jalankan:

```bash
composer run dev
```

## Halaman Aplikasi

- Dashboard peta: `http://127.0.0.1:8000`
- Katalog: `http://127.0.0.1:8000/catalog`
- Admin dashboard: `http://127.0.0.1:8000/admin`

## Build Production

Untuk membuat asset frontend production:

```bash
npm run build
```

Setelah build selesai, jalankan aplikasi Laravel seperti biasa melalui web server atau:

```bash
php artisan serve
```

## Menjalankan Test

```bash
composer run test
```

Atau langsung menggunakan Artisan:

```bash
php artisan test
```

## Catatan Troubleshooting

- Jika muncul error `APP_KEY` kosong, jalankan `php artisan key:generate`.
- Jika tabel database belum ada, jalankan `php artisan migrate`.
- Jika tampilan frontend tidak muncul atau asset gagal dimuat, jalankan `npm install` lalu `npm run dev`.
- Jika menggunakan Laragon, pastikan terminal berada di folder project sebelum menjalankan perintah.
