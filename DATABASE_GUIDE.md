# Panduan Basis Data PBD Papua Barat

Panduan ini membantu Anda menginstal dan memahami struktur database PostgreSQL untuk aplikasi Perencanaan Berbasis Data.

## 1. Persiapan
Pastikan Anda memiliki akses ke database PostgreSQL. Anda bisa menggunakan layanan gratis seperti:
- **Supabase** (Rekomendasi)
- **Neon Tech**
- **PostgreSQL Lokal** (pgAdmin)

## 2. Instalasi Skema
1. Buka file `database_schema.sql` di project ini.
2. Salin seluruh isinya.
3. Buka **SQL Editor** di dashboard database Anda.
4. Paste kode SQL tersebut dan klik **RUN**.
5. Jika berhasil, Anda akan melihat pesan "Success" dan tabel-tabel berikut terbentuk:
   - `users`
   - `rapor_pendidikan`
   - `rkt_plans`
   - `rkas_budgets`
   - `program_implementations`
   - `program_evaluations`
   - `school_proposals`
   - `coaching_plans`, `coaching_docs`, `coaching_recs`

## 3. Struktur Tabel Utama

### Tabel `users`
Menyimpan semua pengguna aplikasi.
- `role`: Menentukan hak akses ('SEKOLAH', 'DINAS', 'PENGAWAS', 'BPMP').
- `scope_id`: Kunci unik bisnis. 
  - Untuk Sekolah = NPSN (contoh: '10101010')
  - Untuk Dinas = Kode Wilayah (contoh: 'DINAS-MANOKWARI')
  - Untuk Pengawas = ID Pengawas (contoh: 'PS-1001')

### Tabel `rapor_pendidikan`
Menyimpan data mutu pendidikan.
- Terhubung ke `users` melalui kolom `npsn` (referensi ke `users.scope_id`).
- Kolom `custom_refleksi` menyimpan akar masalah dan rekomendasi benahi dalam format JSON, sehingga fleksibel.

### Tabel `rkt_plans` & `rkas_budgets`
Menyimpan siklus perencanaan.
- `rkt_plans` adalah header kegiatan.
- `rkas_budgets` adalah rincian biaya. Jika satu RKT dihapus, maka RKAS terkait otomatis terhapus (`ON DELETE CASCADE`).

## 4. Migrasi dari Mock Data ke Database Asli (Untuk Developer)

Saat ini aplikasi menggunakan `mockData.ts` (LocalStorage). Untuk beralih ke Database Asli:

1. Buat file `services/api.ts`.
2. Gunakan library seperti `@supabase/supabase-js`.
3. Contoh fungsi pengganti:

```typescript
// Ganti getUsers() di mockData.ts dengan ini:
export const getUsers = async () => {
  const { data, error } = await supabase.from('users').select('*');
  return data;
};
```

## 5. Troubleshooting SQL

**Error: "relation 'users' does not exist"**
- Penyebab: Anda mencoba membuat tabel anak (seperti `rkt_plans`) sebelum tabel induk (`users`) dibuat.
- Solusi: Jalankan script `database_schema.sql` secara keseluruhan dari atas ke bawah, jangan sepotong-sepotong.

**Error: "type user_role_enum already exists"**
- Penyebab: Anda menjalankan script dua kali tanpa `DROP`.
- Solusi: Script terbaru sudah menggunakan blok `DO $$` dan `DROP TABLE ... CASCADE` untuk menangani ini secara otomatis. Cukup jalankan ulang script penuh.
