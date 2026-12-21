import type { SchoolConfig } from '../types.ts';

export const DEFAULT_LOGO_PATH = '/assets/aistudio/WhatsApp_Image_2026-12-21_at_09.19.10_53e92aa4.jpeg';
export const BOOTSTRAPPED_ADMIN_EMAIL = 'lampungquranicboardingschool@gmail.com';

export const DEFAULT_CATEGORIES = [
  'Orang Tua / Wali Santri',
  'Calon Wali Santri',
  'Tamu Dinas / Instansi',
  'Mitra Kerja Sama',
  'Tamu Undangan',
  'Alumni',
  'Vendor / Supplier',
  'Masyarakat Umum',
  'Lainnya',
];

export const DEFAULT_PURPOSES = [
  'Konsultasi pendidikan',
  'Penjengukan santri',
  'Pendaftaran siswa baru (SPMB)',
  'Keperluan administrasi',
  'Pertemuan dengan kepala sekolah',
  'Pertemuan dengan guru',
  'Kerja sama kelembagaan',
  'Keperluan lainnya',
];

export const DEFAULT_UNITS = [
  'Kantor Kepala Sekolah',
  'Resepsionis / Ruang Tamu',
  'Tata Usaha / Administrasi',
  'Panitia SPMB',
  'Bagian Akademik & Kurikulum',
  'Bagian Kepesantrenan / Asrama',
  'Bagian Keuangan',
  'Hubungan Masyarakat & Kerja Sama',
  'Sarana & Prasarana',
  'Unit Lainnya',
];

export const DEFAULT_SCHOOL_CONFIG: SchoolConfig = {
  schoolName: "SMK IT Lampung Qur'anic Bilingual School",
  shortName: "Lampung Qur'anic Boarding School",
  appName: 'LQBS DIGITAL GUESTBOOK',
  tagline: "Selamat Datang di Lampung Qur'anic Boarding School",
  greetingText:
    "Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nSelamat datang di Lampung Qur'anic Boarding School. Terima kasih atas kunjungan Anda. Silakan mengisi buku tamu digital sebagai bagian dari administrasi kunjungan sekolah kami.",
  address: 'Lampung, Indonesia',
  phone: '',
  email: 'lampungquranicboardingschool@gmail.com',
  headmasterName: 'Kepala Sekolah',
  headmasterTitle: "Kepala SMK IT Lampung Qur'anic Bilingual School",
  defaultReceptionistName: 'Petugas Penerima Tamu',
  logoData: '',
  heroImageData: '',
  categories: DEFAULT_CATEGORIES,
  purposes: DEFAULT_PURPOSES,
  units: DEFAULT_UNITS,
  defaultReportPeriod: 'monthly',
};

export const REG_NUMBER_REGEX = /^LQBS-[0-9]{8}-[A-Z0-9]{4}$/;
export const PHONE_REGEX = /^[0-9+\-\s()]{6,25}$/;
export const DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export const FIELD_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 120,
  phoneMin: 6,
  phoneMax: 25,
  institutionMax: 140,
  addressMax: 250,
  categoryMin: 2,
  categoryMax: 80,
  purposeMin: 2,
  purposeMax: 120,
  meetingWithMax: 120,
  unitMax: 100,
  guestCountMin: 1,
  guestCountMax: 500,
  notesMax: 500,
  photoDataMax: 260000,
  signatureDataMax: 160000,
  logoDataMax: 350000,
  heroImageDataMax: 500000,
  listMaxItems: 30,
};
