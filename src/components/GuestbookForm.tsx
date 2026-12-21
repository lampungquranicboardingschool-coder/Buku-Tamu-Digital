import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { DEFAULT_LOGO_PATH, FIELD_LIMITS } from '../lib/constants.ts';
import { submitVisitorEntry } from '../lib/firestore-service.ts';
import {
  formatIndonesianDateLong,
  formatLocalTimeHHMM,
  safeImageSrc,
  validateVisitorForm,
} from '../lib/validation.ts';
import { CameraCapture } from './CameraCapture.tsx';
import { SignaturePad } from './SignaturePad.tsx';
import type { Gender, SchoolConfig, VisitConfirmation } from '../types.ts';

interface GuestbookFormProps {
  config: SchoolConfig;
  onBack: () => void;
  onSuccess: (confirmation: VisitConfirmation) => void;
}

export function GuestbookForm({ config, onBack, onSuccess }: GuestbookFormProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState<Gender>('Laki-laki');
  const [category, setCategory] = useState(config.categories[0] || 'Orang Tua / Wali Santri');
  const [purpose, setPurpose] = useState(config.purposes[0] || 'Konsultasi pendidikan');
  const [meetingWith, setMeetingWith] = useState('');
  const [unit, setUnit] = useState(config.units[0] || '');
  const [guestCount, setGuestCount] = useState(1);
  const [notes, setNotes] = useState('');
  const [photoData, setPhotoData] = useState('');
  const [signatureData, setSignatureData] = useState('');
  const [now, setNow] = useState<Date>(() => new Date());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);

  const logoSrc = safeImageSrc(config.logoData, DEFAULT_LOGO_PATH);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const payload = {
      fullName,
      phone,
      institution,
      address,
      gender,
      category,
      purpose,
      meetingWith,
      unit,
      guestCount,
      notes,
      photoData,
      signatureData,
    };

    const validationError = validateVisitorForm(payload);
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const confirmation = await submitVisitorEntry(payload);
      onSuccess(confirmation);
    } catch (err) {
      console.error(err);
      let msg = 'Data kunjungan gagal disimpan. Silakan periksa koneksi internet dan coba kembali.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message);
          if (parsed?.error) {
            msg = 'Data kunjungan tidak memenuhi validasi sistem atau koneksi terganggu. Silakan periksa kembali isian Anda.';
          }
        } catch {
          msg = err.message;
        }
      }
      setError(msg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-lattice-subtle pb-16">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#063560] hover:text-[#0B7B84] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={logoSrc}
              alt="Logo LQBS"
              referrerPolicy="no-referrer"
              className="w-8 h-8 object-contain rounded shrink-0"
            />
            <span className="font-display font-bold text-[#063560] text-sm truncate">
              Formulir Buku Tamu Digital
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#0B7B84] font-semibold shrink-0">
            <Clock className="w-3.5 h-3.5" />
            {formatLocalTimeHHMM(now)} WIB
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 animate-soft-in">
        <div className="mb-7">
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#063560] tracking-tight">
            Formulir Kunjungan Tamu
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Mohon lengkapi identitas kunjungan Anda dengan benar. Kolom bertanda * wajib diisi.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Identitas Pengunjung */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-display font-bold text-lg text-[#063560]">
                01. Identitas Pengunjung
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Data pribadi dijaga kerahasiaannya untuk administrasi resmi sekolah.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Nama Lengkap Pengunjung <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.fullNameMax}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Ahmad Fauzi"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Nomor HP / WhatsApp <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  maxLength={FIELD_LIMITS.phoneMax}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 0812-3456-7890"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Instansi / Asal Lembaga
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.institutionMax}
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Contoh: Wali Santri / Dinas Pendidikan / Umum"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Jenis Kelamin <span className="text-red-600">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(['Laki-laki', 'Perempuan'] as Gender[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setGender(opt)}
                      className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                        gender === opt
                          ? 'bg-[#063560] border-[#063560] text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Alamat
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.addressMax}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Masukkan alamat tempat tinggal atau alamat instansi"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base resize-none"
                />
              </div>
            </div>
          </section>

          {/* Section 2: Detail Kunjungan */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-display font-bold text-lg text-[#063560]">
                02. Detail & Keperluan Kunjungan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Waktu kedatangan dicatat otomatis saat formulir disimpan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Kategori Pengunjung <span className="text-red-600">*</span>
                </label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base"
                >
                  {config.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Keperluan Kunjungan <span className="text-red-600">*</span>
                </label>
                <select
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base"
                >
                  {config.purposes.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Bertemu dengan Siapa?
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.meetingWithMax}
                  value={meetingWith}
                  onChange={(e) => setMeetingWith(e.target.value)}
                  placeholder="Contoh: Kepala Sekolah / Ustadz / Panitia SPMB"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Bagian / Unit yang Dituju
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base"
                >
                  <option value="">Pilih bagian / unit</option>
                  {config.units.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Jumlah Orang yang Datang <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={500}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Math.max(1, parseInt(e.target.value || '1', 10)))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Waktu Kedatangan (Otomatis)
                </label>
                <div className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm sm:text-base font-medium tabular-nums">
                  {formatIndonesianDateLong(now)} · {formatLocalTimeHHMM(now)} WIB
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Keterangan Tambahan
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.notesMax}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Informasi tambahan apabila diperlukan (opsional)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84] text-base resize-none"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Foto & Tanda Tangan Digital */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="border-b border-slate-100 pb-4 mb-6">
              <h2 className="font-display font-bold text-lg text-[#063560]">
                03. Foto Pengunjung & Tanda Tangan Digital
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Foto bersifat opsional. Tanda tangan digital digunakan sebagai bukti pencatatan kunjungan.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-2.5">
                  Foto Pengunjung (Opsional)
                </h3>
                <CameraCapture value={photoData} onChange={setPhotoData} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-2.5">
                  Tanda Tangan Digital
                </h3>
                <SignaturePad value={signatureData} onChange={setSignatureData} />
              </div>
            </div>
          </section>

          {/* Submit Action Bar */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-4 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-base hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Batalkan
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-3 px-10 py-4 rounded-xl bg-[#063560] text-white font-display font-bold text-base sm:text-lg hover:bg-[#0A467C] disabled:opacity-65 transition-all shadow-sm cursor-pointer min-h-[58px]"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Menyimpan Data...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 text-[#DCA834]" />
                  SIMPAN & CHECK-IN
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
