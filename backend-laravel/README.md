# Laravel 12 API starter — RuangKu auth

Folder ini berisi controller dan route awal untuk autentikasi multi-user menggunakan Laravel Sanctum personal access token.

## 1. Buat proyek Laravel 12

Di folder terpisah (di luar folder frontend):

```bash
composer create-project laravel/laravel ruangku-api "^12.0"
cd ruangku-api
composer require laravel/sanctum
php artisan install:api
```

Atur koneksi MySQL di `.env`, lalu jalankan:

```bash
php artisan migrate
```

## 2. Salin file starter

- Salin `app/Http/Controllers/Api/AuthController.php` ke folder controller Laravel.
- Salin isi `routes/api.php` ke `routes/api.php` Laravel.
- Gabungkan trait `HasApiTokens` dan konfigurasi model dari `User-model-snippet.php` ke `app/Models/User.php`. Jangan menimpa custom code yang sudah ada.

Pastikan `User` memakai trait `Laravel\Sanctum\HasApiTokens`.

## 3. CORS

Atur `config/cors.php` agar origin Vite (contoh `http://localhost:5173`) diizinkan untuk path `api/*`. Untuk token bearer, `supports_credentials` tidak diperlukan. Jangan gunakan wildcard origin pada deployment produksi.

Contoh nilai penting:

```php
'paths' => ['api/*'],
'allowed_methods' => ['*'],
'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:5173')],
'allowed_headers' => ['*'],
'supports_credentials' => false,
```

Tambahkan `FRONTEND_URL=http://localhost:5173` di `.env` Laravel.

## 4. Hubungkan frontend

Di folder frontend, buat `.env` dari `.env.example` dan isi:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Restart Vite setelah mengubah `.env`. Jalankan API:

```bash
php artisan serve
```

Frontend akan menggunakan:

- `POST /api/register`
- `POST /api/login`
- `GET /api/me`
- `POST /api/logout`

Token Sanctum disimpan pada localStorage oleh starter frontend agar mudah diuji. Untuk produksi, pertimbangkan arsitektur cookie-based Sanctum (HttpOnly/Secure/SameSite) atau strategi token yang disesuaikan dengan threat model aplikasi. Jangan menyimpan data sensitif dalam mode demo browser.

## 5. Uji cepat

Register request:

```json
{
  "name": "Nama Pengguna",
  "email": "pengguna@example.com",
  "password": "password-ku-123",
  "password_confirmation": "password-ku-123"
}
```

Login request:

```json
{
  "email": "pengguna@example.com",
  "password": "password-ku-123"
}
```

## Penting

Starter ini hanya menyiapkan autentikasi. Belum ada database transaksi, To-Do, atau file storage. Setiap endpoint data di tahap berikutnya wajib mengambil `user_id` dari `$request->user()` (bukan dari input bebas) dan menerapkan policy/authorization agar pengguna tidak bisa mengakses data pengguna lain.
