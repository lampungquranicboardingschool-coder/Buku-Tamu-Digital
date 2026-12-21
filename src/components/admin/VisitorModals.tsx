import { useEffect, useState, type FormEvent } from 'react';
import { Download, Loader2, LogOut, Printer, Trash2, X } from 'lucide-react';
import { exportSingleVisitorToPDF } from '../../lib/export-utils.ts';
import { fetchVisitorMedia, updateVisitorByAdmin } from '../../lib/firestore-service.ts';
import { formatDuration, formatIndonesianDateFromISO } from '../../lib/validation.ts';
import type { Gender, SchoolConfig, VisitorMediaRecord, VisitorRecord, VisitStatus } from '../../types.ts';

interface DetailModalProps {
  visitor: VisitorRecord;
  config: SchoolConfig;
  canCheckOut: boolean;
  onClose: () => void;
  onCheckOut: (visitor: VisitorRecord) => void;
}

export function VisitorDetailModal({
  visitor,
  config,
  canCheckOut,
  onClose,
  onCheckOut,
}: DetailModalProps) {
  const [media, setMedia] = useState<VisitorMediaRecord | null>(null);
  const [loadingMedia, setLoadingMedia] = useState(visitor.hasPhoto || visitor.hasSignature);

  useEffect(() => {
    let active = true;
    if (!visitor.hasPhoto && !visitor.hasSignature) {
      setLoadingMedia(false);
      return;
    }
    setLoadingMedia(true);
    fetchVisitorMedia(visitor.id)
      .then((res) => {
        if (active) setMedia(res);
      })
      .catch((err) => console.error('Failed loading media:', err))
      .finally(() => {
        if (active) setLoadingMedia(false);
      });
    return () => {
      active = false;
    };
  }, [visitor.id, visitor.hasPhoto, visitor.hasSignature]);

  return (
    <div className="fixed inset-0 z-50 bg-[#031B33]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full shadow-xl overflow-hidden my-8 animate-soft-in">
        <div className="bg-[#063560] text-white px-6 py-4 flex items-center justify-between gap-4 no-print">
          <div>
            <h2 className="font-display font-bold text-lg">Detail Kunjungan</h2>
            <p className="font-mono text-xs text-[#F1C967]">{visitor.regNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-white/80 hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="text-center border-b border-slate-200 pb-4 hidden print:block">
            <p className="font-display font-bold text-[#063560]">{config.schoolName}</p>
            <p className="text-xs text-slate-600">Bukti Pencatatan Kunjungan · {visitor.regNumber}</p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Nama Lengkap</dt>
              <dd className="font-semibold text-[#063560] mt-0.5">{visitor.fullName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Status Kunjungan</dt>
              <dd className={`font-semibold mt-0.5 ${visitor.status === 'CHECK-IN' ? 'text-[#0B7B84]' : 'text-slate-700'}`}>
                {visitor.status}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Nomor WhatsApp</dt>
              <dd className="font-mono text-slate-800 mt-0.5">{visitor.phone}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Jenis Kelamin</dt>
              <dd className="text-slate-800 mt-0.5">{visitor.gender}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Instansi / Asal</dt>
              <dd className="text-slate-800 mt-0.5">{visitor.institution || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Jumlah Tamu</dt>
              <dd className="text-slate-800 mt-0.5 tabular-nums">{visitor.guestCount} orang</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Kategori Pengunjung</dt>
              <dd className="text-slate-800 mt-0.5">{visitor.category}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Keperluan Kunjungan</dt>
              <dd className="text-slate-800 mt-0.5">{visitor.purpose}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Bertemu Dengan</dt>
              <dd className="text-slate-800 mt-0.5">{visitor.meetingWith || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Bagian / Unit</dt>
              <dd className="text-slate-800 mt-0.5">{visitor.unit || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Tanggal & Jam Masuk</dt>
              <dd className="text-slate-800 mt-0.5 tabular-nums">
                {formatIndonesianDateFromISO(visitor.visitDate)} · {visitor.checkInTimeText} WIB
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Jam Keluar & Durasi</dt>
              <dd className="text-slate-800 mt-0.5 tabular-nums">
                {visitor.checkOutTimeText ? `${visitor.checkOutTimeText} WIB (${formatDuration(visitor.durationMinutes)})` : 'Belum check-out'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Alamat</dt>
              <dd className="text-slate-800 mt-0.5">{visitor.address || '—'}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Keterangan Tambahan</dt>
              <dd className="text-slate-800 mt-0.5">{visitor.notes || '—'}</dd>
            </div>
          </dl>

          {/* Media Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">Foto Pengunjung</p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 aspect-[4/3] overflow-hidden flex items-center justify-center">
                {loadingMedia ? (
                  <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                ) : media?.photoData ? (
                  <img src={media.photoData} alt={`Foto ${visitor.fullName}`} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-slate-400">Tidak ada foto</span>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">Tanda Tangan Digital</p>
              <div className="rounded-xl border border-slate-200 bg-white aspect-[4/3] overflow-hidden flex items-center justify-center p-2">
                {loadingMedia ? (
                  <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                ) : media?.signatureData ? (
                  <img src={media.signatureData} alt={`Tanda tangan ${visitor.fullName}`} className="w-full h-full object-contain" />
                ) : (
                  <span className="text-xs text-slate-400">Tidak ada tanda tangan</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100 no-print">
            <button
              type="button"
              disabled={loadingMedia}
              onClick={() => exportSingleVisitorToPDF(visitor, media, config)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-sm font-semibold hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C9931C]" />
              Unduh PDF
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak
            </button>
            {canCheckOut && visitor.status === 'CHECK-IN' && (
              <button
                type="button"
                onClick={() => {
                  onCheckOut(visitor);
                  onClose();
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B7B84] text-white text-sm font-semibold hover:bg-[#075960] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                CHECK-OUT
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#063560] text-white text-sm font-semibold hover:bg-[#0A467C] transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface EditModalProps {
  visitor: VisitorRecord;
  config: SchoolConfig;
  onClose: () => void;
  onSaved: () => void;
}

export function VisitorEditModal({ visitor, config, onClose, onSaved }: EditModalProps) {
  const [fullName, setFullName] = useState(visitor.fullName);
  const [phone, setPhone] = useState(visitor.phone);
  const [institution, setInstitution] = useState(visitor.institution);
  const [address, setAddress] = useState(visitor.address);
  const [gender, setGender] = useState<Gender>(visitor.gender);
  const [category, setCategory] = useState(visitor.category);
  const [purpose, setPurpose] = useState(visitor.purpose);
  const [meetingWith, setMeetingWith] = useState(visitor.meetingWith);
  const [unit, setUnit] = useState(visitor.unit);
  const [guestCount, setGuestCount] = useState(visitor.guestCount);
  const [notes, setNotes] = useState(visitor.notes);
  const [status, setStatus] = useState<VisitStatus>(visitor.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateVisitorByAdmin(
        visitor.id,
        {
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
          status,
        },
        visitor,
      );
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Gagal memperbarui data pengunjung. Pastikan seluruh isian valid.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#031B33]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full shadow-xl overflow-hidden my-8 animate-soft-in">
        <div className="bg-[#063560] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-lg">Edit Data Pengunjung</h2>
            <p className="font-mono text-xs text-[#F1C967]">{visitor.regNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-white/80 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Instansi</label>
              <input
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {Array.from(new Set([...config.categories, category])).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Keperluan</label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {Array.from(new Set([...config.purposes, purpose])).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bertemu Dengan</label>
              <input
                value={meetingWith}
                onChange={(e) => setMeetingWith(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bagian / Unit</label>
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Tamu</label>
              <input
                type="number"
                min={1}
                max={500}
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(1, parseInt(e.target.value || '1', 10)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status Kunjungan</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as VisitStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="CHECK-IN">CHECK-IN</option>
                <option value="CHECK-OUT">CHECK-OUT</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan Tambahan</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#063560] text-white text-sm font-semibold hover:bg-[#0A467C] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface DeleteModalProps {
  visitor: VisitorRecord;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function VisitorDeleteModal({ visitor, deleting, onCancel, onConfirm }: DeleteModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#031B33]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl animate-soft-in">
        <div className="w-11 h-11 rounded-xl bg-red-50 text-red-700 flex items-center justify-center mb-4">
          <Trash2 className="w-5 h-5" />
        </div>
        <h3 className="font-display font-bold text-lg text-[#063560]">
          Hapus Data Kunjungan?
        </h3>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          Data kunjungan <span className="font-semibold text-slate-900">{visitor.fullName}</span>{' '}
          (<span className="font-mono text-xs">{visitor.regNumber}</span>) beserta foto dan tanda tangan akan dihapus secara permanen.
        </p>
        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
          >
            {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
            Ya, Hapus Data
          </button>
        </div>
      </div>
    </div>
  );
}
