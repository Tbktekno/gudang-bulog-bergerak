# GBB — Gudang Bulog Bergerak (Development Setup)

Dokumentasi ini menjelaskan fondasi frontend dan konfigurasi proyek untuk aplikasi **GBB — Gudang Bulog Bergerak** pada tahap **Phase 01 — Frontend Foundation & Project Setup**.

---

## 1. Prasyarat

- **Node.js** >= 20.x (direkomendasikan v22.x)
- **pnpm** >= 9.x

> **Catatan Lingkungan Google AI Studio:**  
> Di lingkungan runtime Google AI Studio, `pnpm` tidak terpasang secara bawaan dan manajemen paket serta preview dijalankan menggunakan `npm`. Pada lingkungan lokal/CI, gunakan `pnpm` sesuai standar proyek.

---

## 2. Instalasi

1. Salin template environment variable:
   ```bash
   cp .env.example .env
   ```
2. Pasang seluruh dependency:
   ```bash
   pnpm install
   ```

---

## 3. Daftar Teknologi & Dependency Utama

### Core

- `react` & `react-dom`
- `vite`
- `typescript` (Strict Mode aktif)

### Styling & UI

- `tailwindcss` (`3.4.17`) — dikonfigurasi melalui PostCSS (`postcss.config.js` & `tailwind.config.ts`)
- `postcss` & `autoprefixer`
- `framer-motion`
- `lucide-react`

### Routing & Form

- `react-router-dom`
- `react-hook-form`
- `zod`
- `@hookform/resolvers`

### Utility

- `clsx`
- `tailwind-merge`
- `class-variance-authority`
- `date-fns`

### Data Visualization

- `recharts`

### Development Tools

- `eslint` & `typescript-eslint`
- `eslint-plugin-react-hooks` & `eslint-plugin-react-refresh`
- `prettier` & `prettier-plugin-tailwindcss`

---

## 4. Struktur Folder Proyek

```text
src/
├── app/
│   ├── App.tsx           # Komponen root aplikasi
│   ├── main.tsx          # Entry point React
│   └── providers/        # Context & global providers (Auth, Query, Theme, dll.)
├── assets/
│   ├── images/           # Aset gambar statis
│   ├── icons/            # Aset ikon kustom SVG
│   └── fonts/            # File font lokal
├── components/
│   ├── ui/               # Primitif UI reusable (Button, Input, Card, dll.)
│   ├── layout/           # Komponen kerangka layout (Header, Sidebar, Footer)
│   └── common/           # Komponen bersama lintas fitur
├── config/               # Konfigurasi aplikasi & environment parsing
├── constants/            # Konstanta global & enum aplikasi
├── hooks/                # Custom React hooks
├── layouts/              # Page layout wrappers
├── pages/                # Halaman fitur aplikasi
├── routes/               # Definisi routing React Router
├── services/             # Layer komunikasi API / layanan eksternal
├── types/                # Definisi tipe & interface TypeScript global
├── utils/                # Fungsi utilitas murni (formatter, helper, cn)
└── styles/
    ├── globals.css       # Entry stylesheet global
    └── tailwind.css      # Direktif dasar Tailwind CSS v3

public/
├── images/               # Aset publik statis
└── favicon.svg           # Ikon tab browser GBB

docs/
└── development-setup.md  # Dokumentasi setup pengembangan
```

---

## 5. Design Foundation (Tailwind CSS Theme)

Konfigurasi warna utama didefinisikan pada `tailwind.config.ts`:

| Token          | Hex       | Kegunaan                             |
| -------------- | --------- | ------------------------------------ |
| `primary-dark` | `#1A4D2E` | Warna identitas utama gelap & header |
| `primary`      | `#9CCC65` | Aksen primer & elemen interaktif     |
| `accent`       | `#F5E663` | Sorotan & indikator perhatian        |
| `surface`      | `#FFFFFF` | Latar kartu & panel                  |
| `neutral-dark` | `#1F2937` | Warna teks utama                     |
| `background`   | `#F8FAFC` | Latar belakang halaman               |
| `border`       | `#E5E7EB` | Garis pemisah & border komponen      |

Path alias `@/` telah dikonfigurasi menuju direktori `src/` pada `tsconfig.json` dan `vite.config.ts`.

---

## 6. Menjalankan Proyek

| Perintah          | Fungsi                                                        |
| ----------------- | ------------------------------------------------------------- |
| `pnpm dev`        | Menjalankan development server Vite pada port `3000`          |
| `pnpm build`      | Membangun bundle produksi ke direktori `dist/`                |
| `pnpm preview`    | Menjalankan preview lokal hasil build produksi                |
| `pnpm lint`       | Menjalankan pemeriksaan ESLint pada seluruh kode              |
| `pnpm format`     | Memformat kode dan mengurutkan class Tailwind dengan Prettier |
| `pnpm type-check` | Menjalankan pemeriksaan tipe TypeScript (`tsc --noEmit`)      |

---

## 7. Integrasi Firebase & Cloudinary (Opsional / Default Template)

Secara default, aplikasi tetap berjalan dengan mode fallback lokal apabila kredensial `.env` belum diisi. Untuk mengaktifkan backend live:

1. **Firebase (Firestore & Authentication)**:
   - Isi variabel `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, dan `VITE_FIREBASE_APP_ID` pada `.env`.
   - Deploy aturan keamanan `firestore.rules` ke project Firebase Anda (`firebase deploy --only firestore:rules`).
   - Daftarkan UID akun Kepala Gudang pada koleksi `/admins/{uid}` di Firestore Console (atau gunakan email terverifikasi `kagud@bulog.co.id`).
2. **Cloudinary (Penyimpanan Foto Bukti)**:
   - **Mode Unsigned**: isi `VITE_CLOUDINARY_CLOUD_NAME` dan `VITE_CLOUDINARY_UPLOAD_PRESET`.
   - **Mode Signed (via `server.ts`)**: isi `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET` pada environment server.
   - Foto bukti otomatis dikompres dan dikonversi ke **WebP** di browser (maks. 1280 px, kualitas 0.8) sebelum diunggah, sehingga berkas Cloudinary lebih ringan. Bila encoder WebP tidak didukung browser, foto dikirim sebagai JPEG.
