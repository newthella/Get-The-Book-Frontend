# Laporan Audit Aksesibilitas & Responsif (WCAG 2.1 AA)

- **Aplikasi:** `elvira-get-the-book-fe`
- **Tanggal:** 2026-12-09
- **Acuan:** `global-docs/design-system.md` v1.0 (Seksi 3.1.2 & 3.1.7)

## 1. Pemeriksaan Otomatis (`vitest-axe` / `axe-core`)

| Cakupan | Status | Keterangan |
| :--- | :--- | :--- |
| `AppShell` + `BooksPage` (sukses) | PASS | 0 pelanggaran (`BooksPage.a11y.test.jsx`) |
| `BooksPage` (kosong & galat) | PASS | 0 pelanggaran (`BooksPage.a11y.test.jsx`) |
| `BookDetailModal` | PASS | 0 pelanggaran (`BooksPage.a11y.test.jsx`) |
| `BookFormModal` | PASS | 0 pelanggaran (`BooksPage.a11y.test.jsx`) |
| `ConfirmDeleteModal` | PASS | 0 pelanggaran (`BooksPage.a11y.test.jsx`) |
| `ResultModal` | PASS | 0 pelanggaran (`BooksPage.a11y.test.jsx`) |

## 2. Verifikasi Kontras & Token (`src/styles/tokens.css`)

Seluruh pasangan teks/latar memenuhi WCAG 2.1 AA ($\ge 4.5:1$ teks normal, $\ge 3:1$ grafis/focus):
- Teks utama (`--color-ink` di `--color-paper` / `--color-surface`): `17.04:1` / `18.43:1` (PASS)
- Perbaikan 1 — Tombol `"Batal"` (`--color-ink` di `--color-neutral`): `13.18:1` (PASS; desain awal `1.41:1`)
- Perbaikan 2 — Placeholder (`--color-muted` di `--color-surface`): `5.56:1` (PASS; desain awal `1.18:1`)
- Perbaikan 3 — Badge `"Tersedia"` (`--color-ink` di `--color-success-tint`): `14.61:1` (PASS; desain awal `2.56:1`)
- Teks galat field (`--color-error-text` di `--color-surface`): `6.62:1` (PASS)
- Focus ring (`--color-brand` `2px` + offset `2px` di `--color-paper` / `--color-surface`): `8.98:1` / `9.71:1` (PASS)

## 3. Verifikasi Struktural & CSS

- **Landmark & Semantik:** `<header>`, `<nav aria-label="Menu utama">`, `<main id="konten">`, `<h1>` tunggal, `<table>` dengan `<caption class="visually-hidden">` dan `<th scope="col">`.
- **Menu Nonaktif:** 4 menu sidebar nonaktif dan tombol `"Admin"` memakai `aria-disabled="true"`, mencegah aksi klik, dan menyertakan teks tersembunyi `"Belum tersedia"`.
- **Reduced Motion:** `src/styles/base.css` mematikan animasi/transisi saat `@media (prefers-reduced-motion: reduce)`.
- **Responsif:** `AppShell.module.css` menumpuk sidebar di bawah `< 64rem`; `BookTable.module.css` memakai `overflow-x: auto` pada wadah tabel; `Dialog.module.css` & `Field.module.css` menyesuaikan modal dan label form di `< 40rem`.

## 4. Untested List (Belum Dijalankan di Browser Nyata)

- Uji manual keyboard-only penuh & VoiceOver pada Safari (termasuk pembacaan `ResultModal` sebelum auto-close `2500 ms` — WCAG 2.2.1).
- Uji reflow aktual `320px`, zoom `200%`, dan tangkapan layar `1440×1024` pada Chrome, Safari, dan Firefox.
- Uji NVDA/JAWS (Windows).
