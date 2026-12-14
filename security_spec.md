# Security Specification — GBB (Gudang Bulog Bergerak)

## 1. Security Invariants (Phase 0)

1. **Deny by Default**: Seluruh path yang tidak didefinisikan eksplisit ditolak (`match /{document=**} { allow read, write: if false; }`).
2. **Public Report Submission Integrity**: Pelapor lapangan pada halaman `/` dapat mengirim dokumen baru ke `/reports/{reportId}` tanpa login, tetapi:
   - `status` WAJIB `'pending'`.
   - `fieldAction` WAJIB salah satu dari `'resolved'`, `'unresolved'`, atau `'cannot_resolve'`.
   - Tidak diperbolehkan menyisipkan `points`, `fieldBonusPoints`, `verifiedPriority`, `verifiedAt`, `verifiedBy`, `verificationNote`, `impact`, atau `followUpAction`.
   - Seluruh string dibatasi panjangnya dan daftar `evidenceUrls` maksimal 4 URL.
3. **Kagud-Only Read & Verification**:
   - Hanya akun Kepala Gudang terautentikasi (`request.auth != null` serta terdaftar di `/admins/{uid}` atau email resmi `kagud@bulog.co.id`) yang boleh membaca daftar laporan (`read`) dan melakukan verifikasi (`update`).
   - Verifikasi email (`email_verified`) **tidak diwajibkan** pada project ini karena akun Kagud dibuat langsung oleh pemilik project melalui Firebase Console.
   - Pembaruan laporan oleh Kagud hanya boleh mengubah field verifikasi (`affectedKeys().hasOnly(...)`) tanpa mengubah isi asli laporan pelapor.
   - `fieldBonusPoints` dibatasi 0–100, diberikan manual oleh Kagud hanya untuk temuan dengan `fieldAction == 'resolved'`, dan total `points` tidak boleh lebih kecil dari `fieldBonusPoints`; pelapor tidak dapat menetapkan poin sendiri.
   - Laporan yang ditolak (`status == 'rejected'`) tidak boleh menerima poin (`!('points' in data) || data.points == 0`).
4. **Immutable Audit Trail**: Penghapusan dokumen `/reports/{reportId}` dari sisi client dilarang (`allow delete: if false`).
5. **Admin Registry Protection**: Koleksi `/admins/{userId}` hanya dapat dibaca oleh pemilik UID tersebut atau sesama admin; tidak dapat ditulis dari client (`allow write: if false`) untuk mencegah privilege escalation.

## 2. Adversarial Test Matrix ("Dirty Dozen")

| #   | Skenario Uji                                | Payload / Kondisi                                                                       | Hasil yang Diharapkan |
| --- | ------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------- |
| 1   | Unauthenticated read reports                | `GET /reports/LPR-001` tanpa `auth`                                                     | `DENY`                |
| 2   | Self-award points/bonus saat kirim laporan  | `CREATE /reports/LPR-999` dengan `status: 'approved', points: 100, fieldBonusPoints: 5` | `DENY`                |
| 3   | Inject `verifiedBy` saat kirim laporan      | `CREATE /reports/LPR-998` dengan `verifiedBy: 'Kagud'`                                  | `DENY`                |
| 4   | Invalid ID path traversal / karakter ilegal | `CREATE /reports/..%2Fadmin`                                                            | `DENY`                |
| 5   | Oversized description (>1500 char)          | `CREATE /reports/LPR-997` dengan `description.size() == 2000`                           | `DENY`                |
| 6   | Excess evidence URLs (>4 items)             | `CREATE /reports/LPR-996` dengan 5 URL di `evidenceUrls`                                | `DENY`                |
| 7   | Non-HTTPS URL injection                     | `CREATE /reports/LPR-995` dengan `photoUrl: 'javascript:alert(1)'`                      | `DENY`                |
| 8   | Client delete report                        | `DELETE /reports/LPR-001` sebagai Kagud                                                 | `DENY`                |
| 9   | Kagud mutasi judul/pelapor saat verifikasi  | `UPDATE /reports/LPR-001` mengubah `reporterName`                                       | `DENY`                |
| 10  | Menolak laporan sambil memberi poin         | `UPDATE /reports/LPR-001` dengan `status: 'rejected', points: 30`                       | `DENY`                |
| 11  | Client self-promotion menjadi admin         | `CREATE /admins/{uid}` dari client                                                      | `DENY`                |
| 12  | Akun terautentikasi non-Kagud baca laporan  | `auth` valid tetapi email bukan Kagud & tidak ada di `/admins`                          | `DENY`                |
