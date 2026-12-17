# Setup Firebase & Cloudinary — GBB (Gudang Bulog Bergerak)

Project Firebase: **gudangbulog**
Konfigurasi web sudah diisi di `.env` (di-ignore git) dari `firebase key.txt`.

---

## 1. Aktifkan Firebase Authentication

1. Buka [Firebase Console](https://console.firebase.google.com/project/gudangbulog/authentication) → **Authentication** → **Get started**.
2. Tab **Sign-in method** → aktifkan:
   - **Email/Password**
   - **Google** (opsional, untuk tombol "Masuk dengan Google")
3. Tab **Users** → **Add user**:
   - Email: `kagud@bulog.co.id`
   - Password: pilih kata sandi kuat.
4. Tidak perlu verifikasi email. `firestore.rules` hanya mensyaratkan akun
   terautentikasi dan terdaftar sebagai Kagud (email resmi atau dokumen
   `/admins/{uid}`), karena akun dibuat langsung oleh pemilik project.

> Tanpa langkah ini login akan gagal dengan `CONFIGURATION_NOT_FOUND`. Aplikasi tetap bisa dipakai lewat **mode simulasi** (`kagud@bulog.co.id` / `gbb2026`).

---

## 2. Deploy Firestore Security Rules

Rules ada di `firestore.rules` (deny-by-default, submit publik hanya `status: pending`, baca/verifikasi hanya Kagud).

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules
```

Atau salin isi `firestore.rules` ke Firebase Console → **Firestore Database** → **Rules** → **Publish**.

Verifikasi: buka halaman `/` dan kirim laporan. Setelah rules aktif, laporan masuk ke koleksi `reports` (status `pending`) dan banner error Firestore tidak muncul lagi.

---

## 3. Seed Data Dummy ke Firestore

Data contoh (`src/data/mockReports.ts`) dapat diunggah agar dashboard/leaderboard langsung berisi data:

1. Firebase Console → **Project Settings** → **Service Accounts** → **Generate new private key**.
2. Simpan file sebagai `secret/serviceAccountKey.json` (folder `secret/` sudah di-ignore git).
3. Jalankan:

```bash
npm run seed:firestore
```

Script menggunakan Admin SDK (melewati security rules) sehingga status verifikasi (`approved`, `rejected`, `completed`) ikut tersimpan.

---

## 4. Aktifkan Cloudinary (Foto Bukti)

Pilih salah satu mode, isi di `.env`, lalu restart `npm run dev`:

### Mode A — Signed upload (disarankan, secret hanya di server)

```env
CLOUDINARY_CLOUD_NAME="<cloud name>"
CLOUDINARY_API_KEY="<api key>"
CLOUDINARY_API_SECRET="<api secret>"
CLOUDINARY_FOLDER="gbb/reports"
```

Cek status: `curl http://localhost:3000/api/health` → `cloudinarySignedConfigured: true`.

### Mode B — Unsigned upload preset (langsung dari browser)

Buat preset **unsigned** di Cloudinary Console → Settings → Upload, lalu:

```env
VITE_CLOUDINARY_CLOUD_NAME="<cloud name>"
VITE_CLOUDINARY_UPLOAD_PRESET="<unsigned preset>"
VITE_CLOUDINARY_FOLDER="gbb/reports"
```

Selama kredensial Cloudinary belum diisi, foto dikompres & dikonversi ke WebP di browser lalu disimpan sebagai fallback lokal; laporan tetap dapat dikirim.

---

## 5. Alur Data Setelah Setup

| Aksi                    | Penyimpanan                                                          |
| ----------------------- | -------------------------------------------------------------------- |
| Submit laporan dari `/` | Firestore `reports` (publik, `status: pending`) + foto di Cloudinary |
| Verifikasi Kagud        | Update field verifikasi di Firestore                                 |
| Login Kagud             | Firebase Authentication (email/password atau Google)                 |
| Kelola akun Kagud       | Halaman `/settings/accounts` → Firebase Auth + Firestore `admins`    |
| Data dummy              | Firestore via `npm run seed:firestore`                               |
| Mode simulasi           | Mock data lokal (fallback bila Firebase Auth belum aktif)            |

---

## 6. Kelola Akun dari Halaman Pengaturan

Kagud dapat menambah, mengubah, dan menghapus akun langsung dari halaman
**Pengaturan Akun** (`/settings/accounts`). Endpoint `/api/accounts` memakai
Firebase Admin SDK, sehingga file service account wajib tersedia di server
(`secret/serviceAccountKey.json`, sudah di-ignore git).

- Hanya email pada `GBB_ADMIN_EMAILS` (default `kagud@bulog.co.id`) atau akun
  yang terdaftar di koleksi `admins` yang boleh mengelola akun.
- Akun baru langsung ditambahkan ke Firebase Authentication dan Firestore
  `admins/{uid}` sehingga dapat membaca serta memverifikasi laporan.
- Kata sandi hanya dikirim sekali ke server dan disimpan oleh Firebase
  Authentication; kata sandi lama tidak dapat ditampilkan kembali.
- Akun yang sedang digunakan tidak dapat dihapus dari UI.
- Sesuaikan `FIREBASE_SERVICE_ACCOUNT`, `GBB_ADMIN_EMAILS`, dan
  `GBB_WAREHOUSE_NAME` di `.env` bila diperlukan, lalu restart `npm run dev`.
- Cek kesiapan server: `curl http://localhost:3000/api/health` →
  `accountManagementConfigured: true`.
