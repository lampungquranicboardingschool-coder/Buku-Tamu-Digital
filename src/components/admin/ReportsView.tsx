import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { DEFAULT_LOGO_PATH } from '../../lib/constants.ts';
import { exportVisitorsToExcel, exportVisitorsToPDF } from '../../lib/export-utils.ts';
import {
  formatDuration,
  formatIndonesianDateFromISO,
  formatIndonesianDateLong,
  formatLocalDateISO,
  safeImageSrc,
} from '../../lib/validation.ts';
import type { ReportPeriod, SchoolConfig, VisitorRecord } from '../../types.ts';

type ReportMode = ReportPeriod | 'category' | 'purpose';

interface ReportsViewProps {
  visitors: VisitorRecord[];
  config: SchoolConfig;
}

export function ReportsView({ visitors, config }: ReportsViewProps) {
  const [mode, setMode] = useState<ReportMode>(config.defaultReportPeriod || 'monthly');
  const [selectedDate, setSelectedDate] = useState(() => formatLocalDateISO(new Date()));
  const [selectedMonth, setSelectedMonth] = useState(() => formatLocalDateISO(new Date()).slice(0, 7));
  const [selectedYear, setSelectedYear] = useState(() => formatLocalDateISO(new Date()).slice(0, 4));
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPurpose, setSelectedPurpose] = useState('');

  const logoSrc = safeImageSrc(config.logoData, DEFAULT_LOGO_PATH);

  const { filtered, title, subtitle } = useMemo(() => {
    if (mode === 'daily') {
      return {
        filtered: visitors.filter((v) => v.visitDate === selectedDate),
        title: 'LAPORAN KUNJUNGAN HARIAN',
        subtitle: `Tanggal: ${formatIndonesianDateFromISO(selectedDate)}`,
      };
    }
    if (mode === 'weekly') {
      const end = new Date(`${selectedDate}T23:59:59`);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      const startISO = formatLocalDateISO(start);
      return {
        filtered: visitors.filter((v) => v.visitDate >= startISO && v.visitDate <= selectedDate),
        title: 'LAPORAN KUNJUNGAN MINGGUAN',
        subtitle: `Periode: ${formatIndonesianDateFromISO(startISO)} s/d ${formatIndonesianDateFromISO(selectedDate)}`,
      };
    }
    if (mode === 'monthly') {
      return {
        filtered: visitors.filter((v) => v.visitMonth === selectedMonth),
        title: 'LAPORAN KUNJUNGAN BULANAN',
        subtitle: `Bulan: ${selectedMonth}`,
      };
    }
    if (mode === 'yearly') {
      return {
        filtered: visitors.filter((v) => v.visitYear === selectedYear),
        title: 'LAPORAN KUNJUNGAN TAHUNAN',
        subtitle: `Tahun: ${selectedYear}`,
      };
    }
    if (mode === 'category') {
      return {
        filtered: selectedCategory
          ? visitors.filter((v) => v.category === selectedCategory)
          : visitors,
        title: 'LAPORAN BERDASARKAN KATEGORI PENGUNJUNG',
        subtitle: `Kategori: ${selectedCategory || 'Semua Kategori'}`,
      };
    }
    return {
      filtered: selectedPurpose
        ? visitors.filter((v) => v.purpose === selectedPurpose)
        : visitors,
      title: 'LAPORAN BERDASARKAN TUJUAN KUNJUNGAN',
      subtitle: `Keperluan: ${selectedPurpose || 'Semua Keperluan'}`,
    };
  }, [visitors, mode, selectedDate, selectedMonth, selectedYear, selectedCategory, selectedPurpose]);

  const totalGuests = filtered.reduce((acc, v) => acc + v.guestCount, 0);
  const categories = Array.from(new Set([...config.categories, ...visitors.map((v) => v.category)]));
  const purposes = Array.from(new Set([...config.purposes, ...visitors.map((v) => v.purpose)]));

  return (
    <div className="space-y-6 animate-soft-in">
      {/* Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 no-print">
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'daily', label: 'Harian' },
              { id: 'weekly', label: 'Mingguan' },
              { id: 'monthly', label: 'Bulanan' },
              { id: 'yearly', label: 'Tahunan' },
              { id: 'category', label: 'Per Kategori' },
              { id: 'purpose', label: 'Per Tujuan' },
            ] as { id: ReportMode; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === item.id
                  ? 'bg-white text-[#063560] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {(mode === 'daily' || mode === 'weekly') && (
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            )}
            {mode === 'monthly' && (
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            )}
            {mode === 'yearly' && (
              <input
                type="number"
                min={2020}
                max={2099}
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-28 px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono"
              />
            )}
            {mode === 'category' && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
            {mode === 'purpose' && (
              <select
                value={selectedPurpose}
                onChange={(e) => setSelectedPurpose(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Semua Keperluan</option>
                {purposes.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                exportVisitorsToExcel(
                  filtered,
                  `laporan-lqbs-${mode}-${selectedDate}`,
                  title,
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#0B7B84]" />
              Download Excel
            </button>
            <button
              type="button"
              onClick={() =>
                exportVisitorsToPDF(
                  filtered,
                  config,
                  title,
                  subtitle,
                  `laporan-lqbs-${mode}-${selectedDate}`,
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C9931C]" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#063560] text-white text-xs font-semibold hover:bg-[#0A467C] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak Laporan
            </button>
          </div>
        </div>
      </div>

      {/* Official Printable Report Paper */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
        {/* Kop Laporan Resmi */}
        <div className="flex items-center justify-center gap-4 pb-5 border-b-4 border-double border-[#063560] text-center">
          <img
            src={logoSrc}
            alt="Logo LQBS"
            referrerPolicy="no-referrer"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0"
          />
          <div>
            <p className="font-display font-extrabold text-[#063560] text-lg sm:text-2xl tracking-tight leading-tight">
              LAMPUNG QUR&apos;ANIC BOARDING SCHOOL
            </p>
            <p className="font-display font-bold text-[#0B7B84] text-sm sm:text-base mt-0.5">
              SMK IT LQBS
            </p>
            <p className="text-xs font-semibold text-[#A87612] tracking-wider mt-0.5">
              BUKU TAMU DIGITAL
            </p>
            {config.address && (
              <p className="text-xs text-slate-500 mt-1">
                {config.address}
                {config.phone ? ` · Telp: ${config.phone}` : ''}
                {config.email ? ` · ${config.email}` : ''}
              </p>
            )}
          </div>
        </div>

        <div className="my-6 text-center">
          <h2 className="font-display font-bold text-[#063560] text-base sm:text-lg">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {subtitle} · Total Kunjungan: <span className="font-semibold tabular-nums">{filtered.length}</span> · Total Orang:{' '}
            <span className="font-semibold tabular-nums">{totalGuests}</span>
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-[#063560]">
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">No</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">No. Reg</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">Nama</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">Instansi</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">Kategori</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">Keperluan</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">Tanggal</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">Masuk / Keluar</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">Durasi</th>
                <th className="py-2.5 px-2.5 border border-slate-300 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500 border border-slate-300">
                    Tidak ada data kunjungan pada periode laporan yang dipilih.
                  </td>
                </tr>
              ) : (
                filtered.map((v, i) => (
                  <tr key={v.id}>
                    <td className="py-2 px-2.5 border border-slate-300 tabular-nums">{i + 1}</td>
                    <td className="py-2 px-2.5 border border-slate-300 font-mono whitespace-nowrap">{v.regNumber}</td>
                    <td className="py-2 px-2.5 border border-slate-300 font-medium">{v.fullName}</td>
                    <td className="py-2 px-2.5 border border-slate-300">{v.institution || '-'}</td>
                    <td className="py-2 px-2.5 border border-slate-300">{v.category}</td>
                    <td className="py-2 px-2.5 border border-slate-300">{v.purpose}</td>
                    <td className="py-2 px-2.5 border border-slate-300 tabular-nums whitespace-nowrap">{v.visitDate}</td>
                    <td className="py-2 px-2.5 border border-slate-300 tabular-nums whitespace-nowrap">
                      {v.checkInTimeText}{v.checkOutTimeText ? ` - ${v.checkOutTimeText}` : ''}
                    </td>
                    <td className="py-2 px-2.5 border border-slate-300 tabular-nums whitespace-nowrap">
                      {formatDuration(v.durationMinutes)}
                    </td>
                    <td className="py-2 px-2.5 border border-slate-300 font-semibold whitespace-nowrap">{v.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Official Signature Block */}
        <div className="mt-12 grid grid-cols-2 gap-8 text-center text-xs sm:text-sm">
          <div>
            <p className="text-slate-600 mb-1">Mengetahui,</p>
            <p className="font-semibold text-[#063560]">Petugas Penerima Tamu</p>
            <div className="h-20" />
            <p className="font-bold text-slate-900 underline underline-offset-4">
              {config.defaultReceptionistName || 'Petugas Resepsionis'}
            </p>
          </div>
          <div>
            <p className="text-slate-600 mb-1">Lampung, {formatIndonesianDateLong(new Date())}</p>
            <p className="font-semibold text-[#063560]">
              {config.headmasterTitle || 'Kepala Sekolah'}
            </p>
            <div className="h-20" />
            <p className="font-bold text-slate-900 underline underline-offset-4">
              {config.headmasterName || 'Kepala Sekolah'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
