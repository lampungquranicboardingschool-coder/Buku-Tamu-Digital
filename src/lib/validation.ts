import { DATA_IMAGE_REGEX, FIELD_LIMITS, PHONE_REGEX } from './constants.ts';
import type { VisitorFormInput } from '../types.ts';

export function emailToInviteKey(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

export function generateVisitorId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `v_${Date.now()}_${hex}`;
}

export function generateRegNumber(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `LQBS-${y}${m}${d}-${suffix}`;
}

export function formatLocalDateISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLocalTimeHHMM(date: Date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatIndonesianDateLong(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatIndonesianDateFromISO(iso: string): string {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function formatDuration(minutes: number | null): string {
  if (minutes === null || Number.isNaN(minutes)) return '—';
  if (minutes < 1) return '< 1 mnt';
  if (minutes < 60) return `${minutes} mnt`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs} jam ${mins} mnt` : `${hrs} jam`;
}

export function safeImageSrc(src: string | undefined | null, fallback: string): string {
  if (!src) return fallback;
  if (DATA_IMAGE_REGEX.test(src)) return src;
  if (src.startsWith('/assets/')) return src;
  return fallback;
}

export function validateVisitorForm(input: VisitorFormInput): string | null {
  const name = input.fullName.trim();
  if (name.length < FIELD_LIMITS.fullNameMin || name.length > FIELD_LIMITS.fullNameMax) {
    return `Nama lengkap wajib diisi (${FIELD_LIMITS.fullNameMin}–${FIELD_LIMITS.fullNameMax} karakter).`;
  }
  const phone = input.phone.trim();
  if (!PHONE_REGEX.test(phone)) {
    return 'Nomor HP / WhatsApp tidak valid (minimal 6 digit angka).';
  }
  if (input.institution.trim().length > FIELD_LIMITS.institutionMax) {
    return `Instansi maksimal ${FIELD_LIMITS.institutionMax} karakter.`;
  }
  if (input.address.trim().length > FIELD_LIMITS.addressMax) {
    return `Alamat maksimal ${FIELD_LIMITS.addressMax} karakter.`;
  }
  if (input.gender !== 'Laki-laki' && input.gender !== 'Perempuan') {
    return 'Silakan pilih jenis kelamin.';
  }
  if (input.category.trim().length < FIELD_LIMITS.categoryMin) {
    return 'Silakan pilih kategori pengunjung.';
  }
  if (input.purpose.trim().length < FIELD_LIMITS.purposeMin) {
    return 'Silakan pilih keperluan kunjungan.';
  }
  if (
    !Number.isInteger(input.guestCount) ||
    input.guestCount < FIELD_LIMITS.guestCountMin ||
    input.guestCount > FIELD_LIMITS.guestCountMax
  ) {
    return `Jumlah orang harus antara ${FIELD_LIMITS.guestCountMin} dan ${FIELD_LIMITS.guestCountMax}.`;
  }
  if (input.notes.trim().length > FIELD_LIMITS.notesMax) {
    return `Keterangan tambahan maksimal ${FIELD_LIMITS.notesMax} karakter.`;
  }
  if (input.photoData && (input.photoData.length > FIELD_LIMITS.photoDataMax || !DATA_IMAGE_REGEX.test(input.photoData))) {
    return 'Format atau ukuran foto tidak valid.';
  }
  if (input.signatureData && (input.signatureData.length > FIELD_LIMITS.signatureDataMax || !DATA_IMAGE_REGEX.test(input.signatureData))) {
    return 'Format atau ukuran tanda tangan tidak valid.';
  }
  return null;
}

export async function compressImageFileToDataUrl(
  file: File,
  maxWidth: number,
  maxHeight: number,
  maxLength: number,
  mimeType: 'image/jpeg' | 'image/png' = 'image/jpeg',
): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Gunakan file gambar berformat JPG, PNG, atau WebP.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal membaca gambar.'));
      el.src = objectUrl;
    });

    let { width, height } = img;
    const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Kanvas browser tidak tersedia.');
    if (mimeType === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.82;
    let result = canvas.toDataURL(mimeType, quality);
    while (result.length > maxLength && quality > 0.35) {
      quality -= 0.1;
      result = canvas.toDataURL('image/jpeg', quality);
    }
    if (result.length > maxLength) {
      throw new Error('Ukuran gambar terlalu besar setelah kompresi. Gunakan gambar lain yang lebih kecil.');
    }
    return result;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
