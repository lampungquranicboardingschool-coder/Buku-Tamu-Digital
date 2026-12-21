import { useMemo, useState } from 'react';
import {
  Camera,
  Download,
  Eye,
  FileSpreadsheet,
  LogOut,
  Pencil,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import { exportVisitorsToExcel, exportVisitorsToPDF } from '../../lib/export-utils.ts';
import { deleteVisitorWithMedia } from '../../lib/firestore-service.ts';
import { formatDuration, formatIndonesianDateFromISO } from '../../lib/validation.ts';
import {
  VisitorDeleteModal,
  VisitorDetailModal,
  VisitorEditModal,
} from './VisitorModals.tsx';
import type { SchoolConfig, StaffRole, VisitorRecord } from '../../types.ts';

interface VisitorTableProps {
  visitors: VisitorRecord[];
  config: SchoolConfig;
  role: StaffRole;
  loading: boolean;
  onCheckOut: (visitor: VisitorRecord) => void;
  onNotify: (msg: string) => void;
}

export function VisitorTable({
  visitors,
  config,
  role,
  loading,
  onCheckOut,
  onNotify,
}: VisitorTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [purposeFilter, setPurposeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'CHECK-IN' | 'CHECK-OUT'>('ALL');
  const [detailVisitor, setDetailVisitor] = useState<VisitorRecord | null>(null);
  const [editVisitor, setEditVisitor] = useState<VisitorRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VisitorRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isAdmin = role === 'admin';

  const uniqueCategories = useMemo(() => {
    const set = new Set([...config.categories, ...visitors.map((v) => v.category)]);
    return Array.from(set).filter(Boolean);
  }, [config.categories, visitors]);

  const uniquePurposes = useMemo(() => {
    const set = new Set([...config.purposes, ...visitors.map((v) => v.purpose)]);
    return Array.from(set).filter(Boolean);
  }, [config.purposes, visitors]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visitors.filter((v) => {
      if (q) {
        const match =
          v.fullName.toLowerCase().includes(q) ||
          v.regNumber.toLowerCase().includes(q) ||
          v.institution.toLowerCase().includes(q) ||
          v.phone.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (dateFilter && v.visitDate !== dateFilter) return false;
      if (categoryFilter && v.category !== categoryFilter) return false;
      if (purposeFilter && v.purpose !== purposeFilter) return false;
      if (statusFilter !== 'ALL' && v.status !== statusFilter) return false;
      return true;
    });
  }, [visitors, searchQuery, dateFilter, categoryFilter, purposeFilter, statusFilter]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteVisitorWithMedia(deleteTarget);
      onNotify('Data kunjungan berhasil dihapus.');
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      onNotify('Gagal menghapus data kunjungan.');
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setDateFilter('');
    setCategoryFilter('');
    setPurposeFilter('');
    setStatusFilter('ALL');
  };

  return (
    <div className="space-y-5 animate-soft-in">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, no. registrasi, instansi, atau WA..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                exportVisitorsToExcel(
                  filtered,
                  `buku-tamu-lqbs-${new Date().toISOString().slice(0, 10)}`,
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#0B7B84]" />
              Export Excel
            </button>
            <button
              type="button"
              onClick={() =>
                exportVisitorsToPDF(
                  filtered,
                  config,
                  'REKAPITULASI DATA PENGUNJUNG',
                  dateFilter ? `Tanggal: ${formatIndonesianDateFromISO(dateFilter)}` : 'Seluruh data terfilter',
                  `buku-tamu-lqbs-${new Date().toISOString().slice(0, 10)}`,
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#C9931C]" />
              Export PDF
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#063560] text-white text-xs font-semibold hover:bg-[#0A467C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              Cetak
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 bg-white"
            aria-label="Filter tanggal"
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 bg-white"
          >
            <option value="">Semua Kategori</option>
            {uniqueCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={purposeFilter}
            onChange={(e) => setPurposeFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 bg-white"
          >
            <option value="">Semua Keperluan</option>
            {uniquePurposes.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'CHECK-IN' | 'CHECK-OUT')}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 bg-white"
          >
            <option value="ALL">Semua Status</option>
            <option value="CHECK-IN">CHECK-IN</option>
            <option value="CHECK-OUT">CHECK-OUT</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Reset Filter ({filtered.length})
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#063560] text-white">
                <th className="py-3 px-3 font-semibold whitespace-nowrap">No</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">No. Registrasi</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Nama Pengunjung</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Instansi</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">No. WhatsApp</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Kategori</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Keperluan</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Bertemu</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Tanggal</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Jam / Durasi</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap text-center">Foto</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap text-right no-print">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={13} className="py-12 text-center text-slate-400">
                    Memuat data pengunjung...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-12 text-center text-slate-500">
                    Tidak ada data kunjungan yang sesuai filter saat ini.
                  </td>
                </tr>
              ) : (
                filtered.map((v, idx) => (
                  <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums font-medium text-[#063560] whitespace-nowrap">
                      {v.regNumber}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">
                      {v.fullName}
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-[140px] truncate">
                      {v.institution || '—'}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {v.phone}
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                      {v.category}
                    </td>
                    <td className="py-3 px-3 text-slate-700 max-w-[160px] truncate">
                      {v.purpose}
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-[120px] truncate">
                      {v.meetingWith || '—'}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-slate-700 whitespace-nowrap">
                      {v.visitDate}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-slate-700 whitespace-nowrap">
                      <span>{v.checkInTimeText}</span>
                      {v.checkOutTimeText ? (
                        <span className="text-slate-400"> – {v.checkOutTimeText} ({formatDuration(v.durationMinutes)})</span>
                      ) : null}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {v.hasPhoto ? (
                        <button
                          type="button"
                          onClick={() => setDetailVisitor(v)}
                          className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#EEF7F8] text-[#0B7B84] hover:bg-[#0B7B84] hover:text-white transition-colors cursor-pointer"
                          title="Lihat foto pengunjung"
                        >
                          <Camera className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-semibold text-[11px] ${
                          v.status === 'CHECK-IN' ? 'text-[#0B7B84]' : 'text-slate-600'
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap no-print">
                      <div className="inline-flex items-center gap-1.5">
                        {v.status === 'CHECK-IN' && (
                          <button
                            type="button"
                            onClick={() => onCheckOut(v)}
                            title="Check-Out pengunjung"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B7B84] text-white font-semibold hover:bg-[#075960] transition-colors cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Out</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDetailVisitor(v)}
                          title="Lihat detail"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#063560] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditVisitor(v)}
                              title="Edit data"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#063560] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(v)}
                              title="Hapus data"
                              className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {detailVisitor && (
        <VisitorDetailModal
          visitor={detailVisitor}
          config={config}
          canCheckOut
          onClose={() => setDetailVisitor(null)}
          onCheckOut={onCheckOut}
        />
      )}

      {editVisitor && (
        <VisitorEditModal
          visitor={editVisitor}
          config={config}
          onClose={() => setEditVisitor(null)}
          onSaved={() => onNotify('Data pengunjung berhasil diperbarui.')}
        />
      )}

      {deleteTarget && (
        <VisitorDeleteModal
          visitor={deleteTarget}
          deleting={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
