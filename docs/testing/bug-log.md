# Bug Log — Get The Book Frontend (`FE-02` s.d. `FE-09`)

Tidak ada defect terbuka (*open critical/major/minor*) pada kode aplikasi frontend per `v1.0.0`. Catatan di bawah merekam temuan dari artefak desain awal serta temuan saat pengembangan yang telah diselesaikan sebelum rilis:

| ID | Severity | Priority | Environment | Steps to Reproduce | Expected | Actual | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| BUG-FE-001 | Minor | Medium | Desain Figma (`Modal Tambah - Input Terisi.png`) | Periksa checksum ISBN `978-979-780-530-8` pada screenshot desain | Checksum ISBN-13 valid | Digit cek pada screenshot salah (seharusnya `978-979-780-530-2`). Dikonfirmasi sebagai temuan data contoh desain, bukan bug validator (`book-validation-cases.json`) | Closed (Design Data Note) |
| BUG-FE-002 | Major | High | Desain Figma (`Halaman Perbaikan Katalog Buku.png` & modal) | Hitung rasio kontras WCAG 2.1 AA pada teks putih tombol Batal (`1.41:1`), placeholder `#ebebeb` (`1.18:1`), dan teks hijau badge Tersedia (`2.56:1`) | Kontras ≥ `4.5:1` | Diperbaiki pada FE-01 & FE-03 dengan persetujuan pengguna (`--color-ink` pada Batal `13.18:1`, `--color-muted` `5.56:1`, `--color-ink` pada badge `14.61:1`) | Fixed (`design-system.md` v1.0) |
