import { useEffect, useState } from 'react';
import { ArrowRight, QrCode, ShieldCheck } from 'lucide-react';
import { DEFAULT_LOGO_PATH } from '../lib/constants.ts';
import { safeImageSrc } from '../lib/validation.ts';
import { CampusIllustration } from './CampusIllustration.tsx';
import type { SchoolConfig } from '../types.ts';

interface WelcomeScreenProps {
  config: SchoolConfig;
  onStartForm: () => void;
  onOpenAdmin: () => void;
  onOpenPublicQr: () => void;
}

export function WelcomeScreen({
  config,
  onStartForm,
  onOpenAdmin,
  onOpenPublicQr,
}: WelcomeScreenProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const logoSrc = safeImageSrc(config.logoData, DEFAULT_LOGO_PATH);
  const heroSrc = config.heroImageData ? safeImageSrc(config.heroImageData, '') : '';

  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const formattedTime = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(now)
    .replace(/\./g, ':');

  const greetingParagraphs = config.greetingText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] islamic-lattice-subtle">
      {/* Top Bar — Clean 3-zone contract */}
      <header className="w-full bg-white/95 backdrop-blur border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <img
              src={logoSrc}
              alt="Logo SMK IT Lampung Qur'anic Bilingual School"
              referrerPolicy="no-referrer"
              className="h-10 w-10 sm:h-11 sm:w-11 object-contain rounded-lg shrink-0 bg-white"
            />
            <span className="font-display font-bold text-[#063560] text-sm sm:text-base tracking-tight whitespace-nowrap truncate">
              {config.appName}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={onStartForm}
              className="hover:text-[#063560] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Isi Buku Tamu
            </button>
            <button
              type="button"
              onClick={onOpenPublicQr}
              className="hover:text-[#063560] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              QR Code
            </button>
          </nav>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-[#063560] hover:bg-slate-50 hover:border-[#063560]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#0B7B84]" />
            <span className="hidden sm:inline">Login Admin</span>
            <span className="sm:hidden">Admin</span>
          </button>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Column: Welcome Copy & Touch CTA */}
            <div className="lg:col-span-6 flex flex-col justify-center animate-soft-in">
              <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-[#0B7B84] mb-4">
                <span>{formattedDate}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[#063560] font-semibold">
                  {formattedTime} WIB
                </span>
              </div>

              <h1 className="font-display font-extrabold text-[#063560] text-[clamp(2.1rem,4vw,3.35rem)] leading-[1.08] tracking-tight mb-3">
                SELAMAT DATANG
              </h1>

              <p className="text-base sm:text-lg font-semibold text-[#0B7B84] mb-1.5">
                {config.schoolName}
              </p>
              <p className="text-sm text-[#A87612] font-medium mb-6">
                {config.tagline}
              </p>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-7 space-y-3">
                {greetingParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={`leading-relaxed text-[15px] ${
                      idx === 0
                        ? 'font-semibold text-[#063560]'
                        : 'text-slate-600'
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={onStartForm}
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-[#063560] text-white font-display font-bold text-base sm:text-lg tracking-wide hover:bg-[#0A467C] active:scale-[0.99] transition-all shadow-sm cursor-pointer min-h-[58px]"
                >
                  MULAI ISI BUKU TAMU
                  <ArrowRight className="w-5 h-5 text-[#DCA834]" />
                </button>

                <button
                  type="button"
                  onClick={onOpenPublicQr}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-white border border-slate-200 text-[#063560] font-semibold text-sm sm:text-base hover:border-[#0B7B84] hover:bg-[#EEF7F8]/50 transition-colors cursor-pointer min-h-[58px]"
                >
                  <QrCode className="w-5 h-5 text-[#0B7B84]" />
                  Pindai QR Code
                </button>
              </div>
            </div>

            {/* Right Column: School Illustration / Custom Photo & Official Crest */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 min-h-[340px] lg:min-h-[480px] rounded-2xl overflow-hidden border border-slate-200 bg-[#063560] shadow-sm">
                {heroSrc ? (
                  <img
                    src={heroSrc}
                    alt={`Gedung ${config.schoolName}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <CampusIllustration />
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#031B33]/92 via-[#031B33]/55 to-transparent p-6 sm:p-7">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#F1C967] mb-1">
                        Administrasi Kunjungan Digital
                      </p>
                      <p className="font-display font-bold text-white text-lg sm:text-xl leading-snug">
                        Lampung Qur&apos;anic Bilingual School
                      </p>
                      {config.address && (
                        <p className="text-xs sm:text-sm text-slate-200 mt-1">
                          {config.address}
                        </p>
                      )}
                    </div>
                    <div className="hidden sm:flex bg-white p-2 rounded-xl shrink-0 shadow-sm">
                      <img
                        src={logoSrc}
                        alt="Logo LQBS"
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Informational Strip Below Split */}
          <div className="mt-8 pt-6 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div>
              <p className="font-display font-semibold text-[#063560]">
                01. Isi Identitas Cepat
              </p>
              <p className="text-slate-600 mt-1">
                Lengkapi data diri, instansi, dan keperluan kunjungan dalam hitungan detik.
              </p>
            </div>
            <div>
              <p className="font-display font-semibold text-[#063560]">
                02. Foto & Tanda Tangan
              </p>
              <p className="text-slate-600 mt-1">
                Dokumentasi foto kamera opsional serta tanda tangan langsung di layar sentuh.
              </p>
            </div>
            <div>
              <p className="font-display font-semibold text-[#063560]">
                03. Bukti Registrasi
              </p>
              <p className="text-slate-600 mt-1">
                Dapatkan nomor registrasi kunjungan resmi dan pencatatan waktu kedatangan otomatis.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-5 px-5 sm:px-8 border-t border-slate-200/70 bg-white/70">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            © {now.getFullYear()} {config.schoolName}
          </span>
          <span>
            {config.email ? `${config.email}` : config.shortName}
          </span>
        </div>
      </footer>
    </div>
  );
}
