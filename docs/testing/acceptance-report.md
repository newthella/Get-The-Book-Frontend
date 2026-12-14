# Acceptance & Release Report — `elvira-get-the-book-fe` (`v1.0.0`)

- **Tanggal:** 2026-12-09
- **Branch:** `release/1.0.0` (versi `package.json`: `1.0.0`)
- **Acuan:** `global-docs/prd.md` (3.1.8, 3.2.2), `global-docs/design-system.md` v1.0

## 1. Metrik Verifikasi Otomatis

| Pemeriksaan | Perintah | Hasil Aktual |
| :--- | :--- | :--- |
| Unit & Component Tests | `npm test` | **24/24 berkas tes PASS (92/92 tes lulus)** |
| Code Coverage | `npm run test:coverage` | **94.22% Statements \| 88.55% Branches \| 93.52% Functions \| 95.8% Lines** |
| Linter | `npm run lint` | **0 errors, 0 warnings** |
| Audit Aksesibilitas | `vitest-axe` (`BooksPage.a11y.test.jsx`) | **0 pelanggaran** pada `AppShell`, `BooksPage` (sukses/kosong/galat), dan 4 modal |
| Build & Keamanan Bundle | `API_KEY=release-check-secret-123 npm run build` | Build sukses (`dist/assets/index-*.js` 259.28 kB, CSS 20.13 kB); `grep` `dist/` → **NO_SECRET_IN_DIST** |
| Installation Test | `npm ci && npm test && npm run build` (salinan bersih) | **PASS** (224 paket terpasang, 92 tes lulus, build sukses) |

## 2. Penyimpangan Desain yang Disetujui (FE-01)

1. **Perbaikan Kontras WCAG AA:** teks `"Batal"` → `--color-ink` (`13.18:1`), placeholder → `--color-muted` (`5.56:1`), teks badge `"Tersedia"` → `--color-ink` (`14.61:1`), dan `--color-error-text` (`6.62:1`).
2. **Elemen Turunan Minimal:** sidebar ditumpuk `< 64rem`, scroll horizontal tabel di wadahnya, paginasi `10` item/halaman, teks status memuat/kosong/galat, tombol Tutup `×` modal Detail, judul `"Edit Detail Buku"`, serta ukuran minimum label tombol aksi `0.75rem`.

## 3. Untested List (UAT Live & Visual Browser)

- Eksekusi E2E ujung-ke-ujung terhadap server backend Node + MySQL nyata pada `localhost:3000` (termasuk uji `curl` / `npm run preview` dengan data seed `B001`/`B002` & unggah berkas sampul nyata).
- Perbandingan tangkapan layar visual `1440×1024`, reflow `320px`, zoom `200%`, VoiceOver (Safari), dan compatibility Chrome/Safari/Firefox pada browser nyata (Chrome remote debugging dan server backend tidak aktif pada sesi ini).
- **Status Git Tag:** Versi `package.json` telah dinaikkan ke `1.0.0`; git tag `v1.0.0` belum dibuat sampai UAT live selesai dan disetujui pengguna.
