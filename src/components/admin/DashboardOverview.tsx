import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileSpreadsheet, LogOut, Users } from 'lucide-react';
import { exportVisitorsToExcel, exportVisitorsToPDF } from '../../lib/export-utils.ts';
import { formatLocalDateISO } from '../../lib/validation.ts';
import type { SchoolConfig, VisitorRecord } from '../../types.ts';

interface DashboardOverviewProps {
  visitors: VisitorRecord[];
  config: SchoolConfig;
  loading: boolean;
  onQuickCheckOut: (visitor: VisitorRecord) => void;
  onOpenVisitorsTab: () => void;
  onNotify: (msg: string) => void;
}

const CHART_COLORS = [
  '#063560',
  '#0B7B84',
  '#C9931C',
  '#2563EB',
  '#0D9488',
  '#D97706',
  '#475569',
  '#1E40AF',
  '#64748B',
];

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function DashboardOverview({
  visitors,
  config,
  loading,
  onQuickCheckOut,
  onOpenVisitorsTab,
  onNotify,
}: DashboardOverviewProps) {
  const todayISO = formatLocalDateISO(new Date());
  const currentMonth = todayISO.slice(0, 7);
  const currentYear = todayISO.slice(0, 4);

  const stats = useMemo(() => {
    let today = 0;
    let month = 0;
    let year = 0;
    let activeCheckIn = 0;
    let waliSantri = 0;
    let instansi = 0;
    let calonWali = 0;
    let lainnya = 0;

    for (const v of visitors) {
      if (v.visitDate === todayISO) today++;
      if (v.visitMonth === currentMonth) month++;
      if (v.visitYear === currentYear) year++;
      if (v.status === 'CHECK-IN') activeCheckIn++;

      const cat = v.category.toLowerCase();
      if (cat.includes('calon wali')) {
        calonWali++;
      } else if (cat.includes('orang tua') || cat.includes('wali santri')) {
        waliSantri++;
      } else if (cat.includes('dinas') || cat.includes('instansi')) {
        instansi++;
      } else {
        lainnya++;
      }
    }

    return { today, month, year, activeCheckIn, waliSantri, instansi, calonWali, lainnya };
  }, [visitors, todayISO, currentMonth, currentYear]);

  const dailyData = useMemo(() => {
    const map = new Map<string, number>();
    const today = new Date();
    const keys: { iso: string; label: string }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = formatLocalDateISO(d);
      const label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      keys.push({ iso, label });
      map.set(iso, 0);
    }
    for (const v of visitors) {
      if (map.has(v.visitDate)) {
        map.set(v.visitDate, (map.get(v.visitDate) || 0) + 1);
      }
    }
    return keys.map(({ iso, label }) => ({ tanggal: label, kunjungan: map.get(iso) || 0 }));
  }, [visitors]);

  const monthlyData = useMemo(() => {
    const counts = new Array(12).fill(0) as number[];
    for (const v of visitors) {
      if (v.visitYear === currentYear && v.visitMonth.length === 7) {
        const idx = parseInt(v.visitMonth.slice(5, 7), 10) - 1;
        if (idx >= 0 && idx < 12) counts[idx]++;
      }
    }
    return MONTH_LABELS.map((bulan, i) => ({ bulan, kunjungan: counts[i] }));
  }, [visitors, currentYear]);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    for (const v of visitors) {
      map.set(v.category, (map.get(v.category) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [visitors]);

  const purposeData = useMemo(() => {
    const map = new Map<string, number>();
    for (const v of visitors) {
      map.set(v.purpose, (map.get(v.purpose) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, jumlah]) => ({
        name: name.length > 26 ? `${name.slice(0, 26)}…` : name,
        fullName: name,
        jumlah,
      }))
      .sort((a, b) => b.jumlah - a.jumlah)
      .slice(0, 8);
  }, [visitors]);

  const activeVisitors = useMemo(
    () => visitors.filter((v) => v.status === 'CHECK-IN').slice(0, 6),
    [visitors],
  );

  const handleExportExcel = () => {
    try {
      exportVisitorsToExcel(visitors, `buku-tamu-lqbs-${todayISO}`, 'Data Pengunjung');
      onNotify('Data kunjungan berhasil diekspor ke Excel (.xlsx).');
    } catch {
      onNotify('Gagal mengekspor file Excel.');
    }
  };

  const handleExportPDF = () => {
    try {
      exportVisitorsToPDF(
        visitors,
        config,
        'REKAPITULASI DATA PENGUNJUNG',
        `Seluruh data kunjungan (per ${todayISO})`,
        `buku-tamu-lqbs-${todayISO}`,
      );
      onNotify('Data kunjungan berhasil diekspor ke PDF.');
    } catch {
      onNotify('Gagal mengekspor file PDF.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl bg-slate-200/70 animate-pulse" />
          <div className="h-72 rounded-2xl bg-slate-200/70 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-soft-in">
      {/* Quick Export Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-display font-bold text-sm text-[#063560]">
            Ringkasan & Ekspor Data Kunjungan
          </p>
          <p className="text-xs text-slate-500">
            Unduh seluruh rekaman buku tamu ({visitors.length} kunjungan) dalam format Excel atau PDF resmi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B7B84] text-white text-xs font-semibold hover:bg-[#075960] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#063560] text-white text-xs font-semibold hover:bg-[#0A467C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#DCA834]" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Pengunjung Hari Ini</p>
          <p className="font-display font-extrabold text-3xl text-[#063560] tabular-nums mt-1">
            {stats.today}
          </p>
          <p className="text-xs text-[#0B7B84] font-medium mt-1">
            Sedang di sekolah: <span className="tabular-nums font-semibold">{stats.activeCheckIn}</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Pengunjung Bulan Ini</p>
          <p className="font-display font-extrabold text-3xl text-[#063560] tabular-nums mt-1">
            {stats.month}
          </p>
          <p className="text-xs text-slate-500 mt-1">Periode {currentMonth}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Pengunjung Tahun Ini</p>
          <p className="font-display font-extrabold text-3xl text-[#063560] tabular-nums mt-1">
            {stats.year}
          </p>
          <p className="text-xs text-slate-500 mt-1">Tahun {currentYear}</p>
        </div>

        <div className="bg-[#063560] border border-[#063560] rounded-2xl p-5 text-white">
          <p className="text-xs font-medium text-slate-200">Total Seluruh Kunjungan</p>
          <p className="font-display font-extrabold text-3xl text-[#F1C967] tabular-nums mt-1">
            {visitors.length}
          </p>
          <p className="text-xs text-slate-300 mt-1">
            {visitors.reduce((sum, v) => sum + v.guestCount, 0)} total orang tercatat
          </p>
        </div>
      </div>

      {/* Category Breakdown Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500">Orang Tua / Wali Santri</p>
            <p className="font-display font-bold text-2xl text-[#063560] tabular-nums mt-0.5">
              {stats.waliSantri}
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500">Tamu Dinas / Instansi</p>
            <p className="font-display font-bold text-2xl text-[#0B7B84] tabular-nums mt-0.5">
              {stats.instansi}
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500">Calon Wali Santri</p>
            <p className="font-display font-bold text-2xl text-[#A87612] tabular-nums mt-0.5">
              {stats.calonWali}
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500">Pengunjung Lainnya</p>
            <p className="font-display font-bold text-2xl text-slate-700 tabular-nums mt-0.5">
              {stats.lainnya}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-display font-bold text-[#063560] text-base mb-1">
            Grafik Kunjungan Harian
          </h3>
          <p className="text-xs text-slate-500 mb-4">14 hari terakhir</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="tanggal" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }} />
                <Bar dataKey="kunjungan" name="Kunjungan" fill="#063560" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-display font-bold text-[#063560] text-base mb-1">
            Grafik Kunjungan Bulanan
          </h3>
          <p className="text-xs text-slate-500 mb-4">Sepanjang tahun {currentYear}</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tealFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B7B84" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0B7B84" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="kunjungan"
                  name="Kunjungan"
                  stroke="#0B7B84"
                  strokeWidth={2.5}
                  fill="url(#tealFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-display font-bold text-[#063560] text-base mb-1">
            Kategori Pengunjung
          </h3>
          <p className="text-xs text-slate-500 mb-4">Distribusi seluruh kunjungan</p>
          {categoryData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              Belum ada data kunjungan tercatat.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={2}
                  >
                    {categoryData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-display font-bold text-[#063560] text-base mb-1">
            Tujuan Kunjungan
          </h3>
          <p className="text-xs text-slate-500 mb-4">Keperluan paling sering dikunjungi</p>
          {purposeData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              Belum ada data tujuan kunjungan.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={purposeData} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={145}
                    tick={{ fontSize: 11, fill: '#334155' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }} />
                  <Bar dataKey="jumlah" name="Jumlah" fill="#C9931C" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Active CHECK-IN Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-[#063560] text-base">
              Pengunjung Sedang Berada di Sekolah (CHECK-IN)
            </h3>
            <p className="text-xs text-slate-500">
              Klik Check-Out saat tamu meninggalkan lingkungan sekolah.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenVisitorsTab}
            className="text-xs font-semibold text-[#0B7B84] hover:text-[#063560] whitespace-nowrap cursor-pointer"
          >
            Lihat Semua Data →
          </button>
        </div>

        {activeVisitors.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
            <Users className="w-6 h-6 text-slate-300" />
            <span>Saat ini tidak ada pengunjung dengan status CHECK-IN.</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activeVisitors.map((v) => (
              <div
                key={v.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#063560] text-sm truncate">
                    {v.fullName}{' '}
                    <span className="font-mono text-xs text-slate-400 font-normal">
                      · {v.regNumber}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 truncate">
                    {v.category} · {v.purpose} · Masuk {v.checkInTimeText} WIB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickCheckOut(v)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B7B84] text-white text-xs font-semibold hover:bg-[#075960] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  CHECK-OUT
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
