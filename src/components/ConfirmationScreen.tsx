import { CheckCircle2, Home, Printer } from 'lucide-react';
import { DEFAULT_LOGO_PATH } from '../lib/constants.ts';
import { safeImageSrc } from '../lib/validation.ts';
import type { SchoolConfig, VisitConfirmation } from '../types.ts';

interface ConfirmationScreenProps {
  config: SchoolConfig;
  confirmation: VisitConfirmation;
  onFinish: () => void;
}

export function ConfirmationScreen({
  config,
  confirmation,
  onFinish,
}: ConfirmationScreenProps) {
  const logoSrc = safeImageSrc(config.logoData, DEFAULT_LOGO_PATH);

  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-lattice-subtle flex flex-col items-center justify-center px-5 py-10">
      <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-soft-in">
        {/* Top Navy Accent */}
        <div className="bg-[#063560] px-7 py-8 text-center text-white">
          <div className="w-16 h-16 rounded-2xl bg-white p-2 mx-auto mb-4 flex items-center justify-center">
            <img
              src={logoSrc}
              alt="Logo LQBS"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="inline-flex items-center gap-2 text-[#F1C967] text-xs font-semibold mb-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Data kunjungan berhasil dicatat</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight leading-snug">
            TERIMA KASIH ATAS KUNJUNGAN ANDA
          </h1>
          <p className="text-slate-200 text-sm mt-2">
            {config.schoolName}
          </p>
        </div>

        {/* Receipt Summary */}
        <div className="p-7 space-y-5">
          <div className="bg-[#EEF7F8] border border-[#0B7B84]/20 rounded-xl px-5 py-4 text-center">
            <p className="text-xs font-medium text-[#075960] mb-1">
              Nomor Registrasi Kunjungan
            </p>
            <p className="font-mono text-2xl font-bold tracking-wider text-[#063560] tabular-nums">
              {confirmation.regNumber}
            </p>
          </div>

          <dl className="divide-y divide-slate-100 text-sm">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Nama Pengunjung</dt>
              <dd className="font-semibold text-[#063560] text-right">{confirmation.fullName}</dd>
            </div>
            {confirmation.institution && (
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Instansi / Asal</dt>
                <dd className="font-medium text-slate-800 text-right">{confirmation.institution}</dd>
              </div>
            )}
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Kategori</dt>
              <dd className="font-medium text-slate-800 text-right">{confirmation.category}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Tanggal & Jam Kedatangan</dt>
              <dd className="font-medium text-slate-800 text-right tabular-nums">
                {confirmation.visitDateText} · {confirmation.checkInTimeText} WIB
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Tujuan Kunjungan</dt>
              <dd className="font-medium text-slate-800 text-right">{confirmation.purpose}</dd>
            </div>
            {confirmation.meetingWith && (
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Bertemu Dengan</dt>
                <dd className="font-medium text-slate-800 text-right">{confirmation.meetingWith}</dd>
              </div>
            )}
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Jumlah Tamu</dt>
              <dd className="font-medium text-slate-800 text-right tabular-nums">
                {confirmation.guestCount} orang
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Status</dt>
              <dd className="font-semibold text-[#0B7B84] text-right">CHECK-IN</dd>
            </div>
          </dl>

          <p className="text-xs text-slate-500 text-center leading-relaxed">
            Mohon simpan nomor registrasi ini apabila diperlukan oleh petugas resepsionis saat check-out. Jazakumullahu khairan katsiran.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-200 bg-white text-[#063560] font-semibold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak Bukti
            </button>
            <button
              type="button"
              onClick={onFinish}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#063560] text-white font-display font-bold text-base hover:bg-[#0A467C] transition-colors cursor-pointer"
            >
              <Home className="w-5 h-5 text-[#DCA834]" />
              SELESAI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
