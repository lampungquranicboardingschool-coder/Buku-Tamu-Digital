import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Database,
  Download,
  FileSpreadsheet,
  KeyRound,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import { DEFAULT_LOGO_PATH, FIELD_LIMITS } from '../../lib/constants.ts';
import {
  exportVisitorsBackupJSON,
  exportVisitorsToExcel,
  exportVisitorsToPDF,
} from '../../lib/export-utils.ts';
import { auth, changeCurrentUserPassword } from '../../lib/firebase.ts';
import {
  createStaffInvite,
  deleteStaffInvite,
  fetchAllStaff,
  fetchAllStaffInvites,
  savePublicConfig,
  updateStaffMemberRole,
} from '../../lib/firestore-service.ts';
import { compressImageFileToDataUrl, safeImageSrc } from '../../lib/validation.ts';
import type {
  ReportPeriod,
  SchoolConfig,
  StaffInvite,
  StaffMember,
  StaffRole,
  VisitorRecord,
} from '../../types.ts';

interface SettingsViewProps {
  config: SchoolConfig;
  visitors: VisitorRecord[];
  currentStaff: StaffMember;
  onConfigUpdated: (updated: SchoolConfig) => void;
  onNotify: (msg: string) => void;
}

export function SettingsView({
  config,
  visitors,
  currentStaff,
  onConfigUpdated,
  onNotify,
}: SettingsViewProps) {
  const [draft, setDraft] = useState<SchoolConfig>(config);
  const [saving, setSaving] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newPurpose, setNewPurpose] = useState('');
  const [newUnit, setNewUnit] = useState('');

  // Staff management
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [invites, setInvites] = useState<StaffInvite[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<StaffRole>('petugas');
  const [addingInvite, setAddingInvite] = useState(false);

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const isAdmin = currentStaff.role === 'admin';
  const isPasswordProvider =
    auth.currentUser?.providerData?.some((p) => p.providerId === 'password') ?? false;

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const loadStaffData = async () => {
    if (!isAdmin) return;
    setLoadingStaff(true);
    try {
      const [members, inviteRows] = await Promise.all([
        fetchAllStaff(),
        fetchAllStaffInvites(),
      ]);
      setStaffList(members);
      setInvites(inviteRows);
    } catch (err) {
      console.error('Failed loading staff data:', err);
    } finally {
      setLoadingStaff(false);
    }
  };

  useEffect(() => {
    loadStaffData();
  }, [isAdmin]);

  const handleUploadLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(
        file,
        320,
        320,
        FIELD_LIMITS.logoDataMax,
        'image/png',
      );
      setDraft((prev) => ({ ...prev, logoData: dataUrl }));
      onNotify('Logo berhasil dimuat. Klik Simpan Pengaturan untuk menerapkan.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memuat logo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleUploadHero = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(
        file,
        960,
        640,
        FIELD_LIMITS.heroImageDataMax,
        'image/jpeg',
      );
      setDraft((prev) => ({ ...prev, heroImageData: dataUrl }));
      onNotify('Foto halaman utama dimuat. Klik Simpan Pengaturan untuk menerapkan.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memuat foto gedung.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    try {
      await savePublicConfig(draft);
      onConfigUpdated(draft);
      onNotify('Pengaturan sekolah berhasil disimpan ke database.');
    } catch (err) {
      console.error(err);
      onNotify('Gagal menyimpan pengaturan. Pastikan ukuran gambar tidak melebihi batas.');
    } finally {
      setSaving(false);
    }
  };

  const addItem = (
    field: 'categories' | 'purposes' | 'units',
    raw: string,
    clearFn: (v: string) => void,
  ) => {
    const val = raw.trim();
    if (!val) return;
    setDraft((prev) => {
      if (prev[field].length >= FIELD_LIMITS.listMaxItems || prev[field].includes(val)) {
        return prev;
      }
      return { ...prev, [field]: [...prev[field], val] };
    });
    clearFn('');
  };

  const removeItem = (field: 'categories' | 'purposes' | 'units', idx: number) => {
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  };

  const handleAddInvite = async (e: FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !inviteName.trim()) return;
    setAddingInvite(true);
    try {
      await createStaffInvite(inviteEmail, inviteName, inviteRole);
      setInviteEmail('');
      setInviteName('');
      setInviteRole('petugas');
      onNotify('Akun petugas/admin berhasil didaftarkan.');
      await loadStaffData();
    } catch (err) {
      console.error(err);
      onNotify('Gagal menambahkan akun petugas.');
    } finally {
      setAddingInvite(false);
    }
  };

  const handleToggleMemberActive = async (member: StaffMember) => {
    try {
      await updateStaffMemberRole(member, member.role, !member.active);
      onNotify(`Status akun ${member.displayName} diperbarui.`);
      await loadStaffData();
    } catch (err) {
      console.error(err);
      onNotify('Gagal mengubah status akun.');
    }
  };

  const handleChangeMemberRole = async (member: StaffMember, role: StaffRole) => {
    try {
      await updateStaffMemberRole(member, role, member.active);
      onNotify(`Hak akses ${member.displayName} diubah menjadi ${role}.`);
      await loadStaffData();
    } catch (err) {
      console.error(err);
      onNotify('Gagal mengubah hak akses akun.');
    }
  };

  const handleDeleteInvite = async (id: string) => {
    try {
      await deleteStaffInvite(id);
      onNotify('Undangan petugas berhasil dihapus.');
      await loadStaffData();
    } catch (err) {
      console.error(err);
      onNotify('Gagal menghapus undangan.');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      onNotify('Password baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify('Konfirmasi password baru tidak cocok.');
      return;
    }
    setChangingPass(true);
    try {
      await changeCurrentUserPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('Password berhasil diperbarui.');
    } catch {
      onNotify('Gagal mengubah password. Periksa kembali password saat ini.');
    } finally {
      setChangingPass(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-2xl animate-soft-in">
        <h2 className="font-display font-bold text-lg text-[#063560] mb-2">
          Akses Pengaturan Terbatas
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Anda masuk sebagai <span className="font-semibold">Petugas Resepsionis</span>. Pengaturan identitas sekolah, kategori, dan manajemen akun hanya dapat diubah oleh Administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl animate-soft-in">
      <form onSubmit={handleSaveConfig} className="space-y-6">
        {/* Identitas & Branding */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display font-bold text-lg text-[#063560]">
                Identitas Sekolah & Tampilan Utama
              </h2>
              <p className="text-xs text-slate-500">
                Ubah logo, nama sekolah, ucapan selamat datang, dan foto gedung.
              </p>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#063560] text-white text-sm font-semibold hover:bg-[#0A467C] disabled:opacity-60 cursor-pointer shrink-0"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#DCA834]" />}
              Simpan Pengaturan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Logo Sekolah</label>
              <div className="flex items-center gap-4">
                <img
                  src={safeImageSrc(draft.logoData, DEFAULT_LOGO_PATH)}
                  alt="Logo sekolah"
                  className="w-16 h-16 rounded-xl object-contain border border-slate-200 bg-white p-1"
                />
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#063560] hover:bg-slate-50 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Ubah Logo
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUploadLogo} className="sr-only" />
                  </label>
                  {draft.logoData && (
                    <button
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, logoData: '' }))}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Logo Awal
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Foto Halaman Utama</label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-16 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center text-[10px] text-slate-500">
                  {draft.heroImageData ? (
                    <img src={draft.heroImageData} alt="Foto utama" className="w-full h-full object-cover" />
                  ) : (
                    'Ilustrasi'
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#063560] hover:bg-slate-50 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Unggah Foto
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadHero} className="sr-only" />
                  </label>
                  {draft.heroImageData && (
                    <button
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, heroImageData: '' }))}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Default
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap Sekolah</label>
              <input
                required
                value={draft.schoolName}
                onChange={(e) => setDraft({ ...draft, schoolName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Singkat / Kop</label>
              <input
                required
                value={draft.shortName}
                onChange={(e) => setDraft({ ...draft, shortName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Aplikasi</label>
              <input
                required
                value={draft.appName}
                onChange={(e) => setDraft({ ...draft, appName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
              <input
                required
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ucapan Selamat Datang</label>
              <textarea
                rows={4}
                required
                value={draft.greetingText}
                onChange={(e) => setDraft({ ...draft, greetingText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm resize-y"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Sekolah</label>
              <input
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Telepon</label>
                <input
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Periode Laporan Default</label>
                <select
                  value={draft.defaultReportPeriod}
                  onChange={(e) => setDraft({ ...draft, defaultReportPeriod: e.target.value as ReportPeriod })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="daily">Harian</option>
                  <option value="weekly">Mingguan</option>
                  <option value="monthly">Bulanan</option>
                  <option value="yearly">Tahunan</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kepala Sekolah (Tanda Tangan Laporan)</label>
              <input
                value={draft.headmasterName}
                onChange={(e) => setDraft({ ...draft, headmasterName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Petugas Penerima Tamu Default</label>
              <input
                value={draft.defaultReceptionistName}
                onChange={(e) => setDraft({ ...draft, defaultReceptionistName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Kategori, Keperluan & Unit */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[
            {
              title: 'Kategori Pengunjung',
              field: 'categories' as const,
              value: newCategory,
              setter: setNewCategory,
              placeholder: 'Tambah kategori...',
            },
            {
              title: 'Tujuan / Keperluan',
              field: 'purposes' as const,
              value: newPurpose,
              setter: setNewPurpose,
              placeholder: 'Tambah keperluan...',
            },
            {
              title: 'Bagian / Unit Sekolah',
              field: 'units' as const,
              value: newUnit,
              setter: setNewUnit,
              placeholder: 'Tambah unit...',
            },
          ].map((group) => (
            <div key={group.field} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col">
              <h3 className="font-display font-bold text-sm text-[#063560] mb-3">
                {group.title}
              </h3>
              <div className="flex gap-2 mb-3">
                <input
                  value={group.value}
                  onChange={(e) => group.setter(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addItem(group.field, group.value, group.setter);
                    }
                  }}
                  placeholder={group.placeholder}
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <button
                  type="button"
                  onClick={() => addItem(group.field, group.value, group.setter)}
                  className="p-2 rounded-lg bg-[#0B7B84] text-white hover:bg-[#075960] cursor-pointer shrink-0"
                  aria-label="Tambah item"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <ul className="divide-y divide-slate-100 text-xs max-h-56 overflow-y-auto flex-1">
                {draft[group.field].map((item, idx) => (
                  <li key={`${item}-${idx}`} className="py-2 flex items-center justify-between gap-2">
                    <span className="text-slate-700 truncate">{item}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(group.field, idx)}
                      className="text-slate-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                      aria-label={`Hapus ${item}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </form>

      {/* Manajemen Akun Petugas */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="font-display font-bold text-lg text-[#063560]">
            Manajemen Akun Petugas & Administrator
          </h2>
          <p className="text-xs text-slate-500">
            Daftarkan email Google petugas resepsionis atau admin sekolah untuk memberikan hak akses dashboard.
          </p>
        </div>

        <form onSubmit={handleAddInvite} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="email"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="emailpetugas@gmail.com"
            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            placeholder="Nama petugas"
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <div className="flex gap-2">
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as StaffRole)}
              className="flex-1 px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="petugas">Petugas</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="submit"
              disabled={addingInvite}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#063560] text-white text-xs font-semibold hover:bg-[#0A467C] disabled:opacity-60 cursor-pointer shrink-0"
            >
              <UserPlus className="w-4 h-4" />
            </button>
          </div>
        </form>

        {loadingStaff ? (
          <p className="text-xs text-slate-400">Memuat daftar akun...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <h3 className="text-xs font-bold text-slate-600 mb-2">Akun Aktif ({staffList.length})</h3>
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                {staffList.map((m) => (
                  <li key={m.uid} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#063560] truncate">{m.displayName}</p>
                      <p className="text-slate-500 truncate">{m.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={m.role}
                        disabled={m.uid === currentStaff.uid}
                        onChange={(e) => handleChangeMemberRole(m, e.target.value as StaffRole)}
                        className="px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white disabled:opacity-60"
                      >
                        <option value="petugas">Petugas</option>
                        <option value="admin">Admin</option>
                      </select>
                      {m.uid !== currentStaff.uid && (
                        <button
                          type="button"
                          onClick={() => handleToggleMemberActive(m)}
                          className={`px-2 py-1 rounded-lg font-semibold cursor-pointer ${
                            m.active ? 'bg-slate-100 text-slate-700' : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {m.active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-600 mb-2">Email Terdaftar / Undangan ({invites.length})</h3>
              {invites.length === 0 ? (
                <div className="border border-slate-200 rounded-xl p-4 text-xs text-slate-500">
                  Belum ada undangan tambahan.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                  {invites.map((inv) => (
                    <li key={inv.id} className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#063560] truncate">{inv.displayName}</p>
                        <p className="text-slate-500 truncate">{inv.email} · {inv.role}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteInvite(inv.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Hapus undangan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Ubah Password & Backup Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#0B7B84]" />
            <h2 className="font-display font-bold text-base text-[#063560]">
              Ubah Password Akun
            </h2>
          </div>

          {isPasswordProvider ? (
            <form onSubmit={handleChangePassword} className="space-y-3">
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Password saat ini"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Password baru (min. 6 karakter)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Konfirmasi password baru"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                disabled={changingPass}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#063560] text-white text-sm font-semibold hover:bg-[#0A467C] disabled:opacity-60 cursor-pointer"
              >
                {changingPass && <Loader2 className="w-4 h-4 animate-spin" />}
                Perbarui Password
              </button>
            </form>
          ) : (
            <p className="text-sm text-slate-600 leading-relaxed">
              Anda masuk menggunakan akun Google (<span className="font-medium text-[#063560]">{currentStaff.email}</span>). Pengelolaan kata sandi dilakukan langsung melalui pengaturan keamanan akun Google Anda.
            </p>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#C9931C]" />
            <h2 className="font-display font-bold text-base text-[#063560]">
              Backup Data Kunjungan
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Unduh salinan lengkap data kunjungan ({visitors.length} rekaman) untuk arsip sekolah atau cadangan berkala.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => exportVisitorsBackupJSON(visitors, draft)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#063560] text-white text-sm font-semibold hover:bg-[#0A467C] cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#DCA834]" />
              Backup JSON
            </button>
            <button
              type="button"
              onClick={() =>
                exportVisitorsToExcel(
                  visitors,
                  `backup-lqbs-guestbook-${new Date().toISOString().slice(0, 10)}`,
                  'Backup Buku Tamu',
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-sm font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#0B7B84]" />
              Backup Excel
            </button>
            <button
              type="button"
              onClick={() => {
                exportVisitorsToPDF(
                  visitors,
                  draft,
                  'BACKUP LENGKAP BUKU TAMU DIGITAL',
                  `Diunduh pada: ${new Date().toISOString().slice(0, 10)}`,
                  `backup-lqbs-guestbook-${new Date().toISOString().slice(0, 10)}`,
                );
                onNotify('Backup PDF berhasil diunduh.');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-sm font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C9931C]" />
              Backup PDF
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
