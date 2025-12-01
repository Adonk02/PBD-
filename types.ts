

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  BPMP = 'BPMP',
  DINAS = 'DINAS',
  PENGAWAS = 'PENGAWAS',
  SEKOLAH = 'SEKOLAH'
}

export interface User {
  id: string;
  email: string;
  name: string;
  nip?: string; // Nomor Induk Pegawai
  role: UserRole;
  scopeId: string; // NPSN for school, District ID for Dinas, Auto ID for Pengawas
  district?: string; // Kabupaten/Kota
  province?: string; // Provinsi
  jenjang?: 'PAUD' | 'SD' | 'SMP' | 'SMA' | 'SMK' | 'SLB' | 'PKBM' | 'SKB'; // Tingkatan Pendidikan
  supervisorId?: string; // ID Pengawas yang membina sekolah ini
}

export interface RefleksiItem {
  akar: string;
  benahi: string;
}

export interface RaporPendidikan {
  npsn: string;
  nama_sekolah: string;
  jenjang: 'PAUD' | 'SD' | 'SMP' | 'SMA' | 'SMK' | 'SLB' | 'PKBM' | 'SKB';
  kabupaten: string;
  provinsi: string;
  tahun_data: number;
  
  // 6 Indikator Prioritas Dasmen (Umum)
  skor_literasi: number;
  delta_literasi: number;
  
  skor_numerasi: number;
  delta_numerasi: number;
  
  skor_karakter: number;
  delta_karakter: number;
  
  skor_iklim_keamanan: number;
  delta_iklim_keamanan: number;
  
  skor_iklim_kebinekaan: number;
  delta_iklim_kebinekaan: number;
  
  skor_kualitas_pembelajaran: number;
  delta_kualitas_pembelajaran: number;

  // --- Indikator Tambahan Khusus SMK (2 Indikator) ---
  skor_penyerapan_lulusan?: number;
  delta_penyerapan_lulusan?: number;

  skor_kepuasan_dunia_kerja?: number;
  delta_kepuasan_dunia_kerja?: number;
  
  // SPM & Lainnya
  indeks_spm: number;
  kategori_spm: 'Tuntas' | 'Tuntas Muda' | 'Belum Tuntas';
  rank_kabupaten_percentile: number; // 1-100 (1 is top)

  // Custom Refleksi Input by BPMP (Optional)
  // Key: 'literasi' | 'numerasi' | 'karakter' | 'keamanan' | 'kebinekaan' | 'kualitas' | 'penyerapan' | 'kepuasan'
  custom_refleksi?: Record<string, RefleksiItem[]>;
  
  // Catatan Khusus dari BPMP untuk Sekolah/Dinas
  catatan_bpmp?: string;
}

export interface IndikatorRefleksi {
  indikator: string; // e.g., "Kemampuan Literasi"
  skor: number;
  akar_masalah_l1: string; // e.g., "D.1 Kualitas Pembelajaran"
  akar_masalah_l2: string; // e.g., "Metode Pembelajaran Interaktif"
  inspirasi_benahi: string; // URL or text
  inspirasi_link: string;
}

export interface RKTItem {
  id: string;
  npsn: string;
  tahun_rkt: number;
  indikator_identifikasi: string; // e.g., "Kemampuan Literasi"
  akar_masalah: string; // e.g., "Metode Pembelajaran"
  kegiatan_benahi: string; // e.g., "Pelatihan Guru"
  penjelasan_kegiatan: string;
  butuh_biaya: boolean;
  status: 'DRAFT' | 'DIAJUKAN' | 'DISETUJUI';
}

export interface RKASItem {
  id: string;
  rkt_id: string;
  kegiatan_arkas: string;
  uraian_kegiatan: string;
  bulan: number;
  jumlah: number;
  satuan: string;
  harga_satuan: number;
  total: number;
}

// --- Types for Implementation & Evaluation (School) ---

export interface ProgramImplementation {
  id: string;
  rkt_id: string;
  tujuan_program: string;
  waktu_pelaksanaan: string;
  penanggung_jawab: string;
  hambatan_kendala: string;
  link_dokumentasi: string;
}

export interface ProgramEvaluation {
  id: string;
  rkt_id: string;
  dampak_program: string;
  kekurangan_program: string;
  tindak_lanjut: 'LANJUT' | 'GANTI'; // Keberlanjutan vs Pergantian
  deskripsi_tambahan?: string; // Jika LANJUT
  rencana_program_baru?: string; // Jika GANTI
}

// --- Types for Pengawas Coaching Module ---

export interface CoachingPlan {
  id: string;
  pengawas_id: string;
  npsn_sekolah: string;
  
  // Refleksi Komitmen Perubahan
  tingkat_kesadaran: 'Berkembang' | 'Berdaya';
  tingkat_kapasitas: 'Rendah' | 'Sedang' | 'Tinggi';
  
  skala_prioritas: 'Utama' | 'Menengah' | 'Akhir';
  strategi_pendampingan: string; // Calculated from Matrix e.g. "Penyemai Perubahan"
  metode_pendampingan: string; // e.g., "Training", "Mentoring", "Coaching"
  deskripsi_kebutuhan: string; // Deskripsi Pertimbangan Kebutuhan
  target_luaran: string; // Target yang ingin dicapai
  tanggal_rencana: string;
  status: 'RENCANA' | 'SELESAI';
}

export interface CoachingDocumentation {
  id: string;
  pengawas_id: string;
  npsn_sekolah: string;
  fase: 'PERENCANAAN' | 'PELAKSANAAN';
  link_dokumentasi: string; // Bukti pendampingan
  catatan_pendampingan: string;
  tanggal_realisasi: string;
}

export interface CoachingRecommendation {
  id: string;
  pengawas_id: string;
  npsn_sekolah: string;
  masalah_utama: string; // Diambil dari evaluasi sekolah
  rekomendasi_dinas: string; // Inputan pengawas ke dinas
  tanggal_input: string;
}

// --- Types for School Proposals (Dinas -> BPMP) ---
export interface SchoolProposal {
  id: string;
  dinas_id: string;
  npsn: string;
  nama_sekolah: string;
  jenjang: 'PAUD' | 'SD' | 'SMP' | 'SMA' | 'SMK' | 'PKBM';
  nama_kepsek: string;
  nip_kepsek: string;
  sertifikat_npsn_url: string; // Mock URL
  kabupaten: string;
  provinsi: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  tanggal_pengajuan: string;
}

export interface SchoolProgress {
  user: User;
  rktCount: number;
  rkasTotal: number;
  rktStatus: 'Belum Mulai' | 'Draft' | 'Final';
}
