import { useEffect, useState } from 'react';
import {
  BarChart3,
  FileText,
  Home,
  LogOut,
  Menu,
  QrCode,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { DEFAULT_LOGO_PATH } from '../../lib/constants.ts';
import { checkOutVisitor, subscribeVisitors } from '../../lib/firestore-service.ts';
import { safeImageSrc } from '../../lib/validation.ts';
import { QrCodeView } from '../QrCodeModal.tsx';
import { DashboardOverview } from './DashboardOverview.tsx';
import { ReportsView } from './ReportsView.tsx';
import { SettingsView } from './SettingsView.tsx';
import { VisitorTable } from './VisitorTable.tsx';
import type { AdminTab, SchoolConfig, StaffMember, VisitorRecord } from '../../types.ts';

interface AdminLayoutProps {
  config: SchoolConfig;
  staff: StaffMember;
  onConfigUpdated: (updated: SchoolConfig) => void;
  onGoHome: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'visitors', label: 'Data Pengunjung', icon: Users },
  { id: 'qr', label: 'QR Code', icon: QrCode },
  { id: 'reports', label: 'Laporan', icon: FileText },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

export function AdminLayout({
  config,
  staff,
  onConfigUpdated,
  onGoHome,
  onSignOut,
}: AdminLayoutProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [dataError, setDataError] = useState('');

  useEffect(() => {
    setLoading(true);
    setDataError('');
    const unsub = subscribeVisitors(
      (rows) => {
        setVisitors(rows);
        setLoading(false);
      },
      (err) => {
        console.error('Visitor subscription error:', err);
        setDataError('Gagal memuat data kunjungan secara real-time. Periksa hak akses akun Anda.');
        setLoading(false);
      },
    );
    return () => unsub();
  }, [staff.uid]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3600);
  };

  const handleCheckOut = async (visitor: VisitorRecord) => {
    try {
      await checkOutVisitor(visitor, staff.displayName || staff.email);
      showToast(`${visitor.fullName} berhasil CHECK-OUT.`);
    } catch (err) {
      console.error(err);
      showToast('Gagal melakukan check-out pengunjung.');
    }
  };

  const logoSrc = safeImageSrc(config.logoData, DEFAULT_LOGO_PATH);
  const activeTitle = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-[#063560] text-white shrink-0 sticky top-0 h-screen no-print">
        <div className="px-5 py-6 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white p-1.5 shrink-0">
            <img
              src={logoSrc}
              alt="Logo LQBS"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-sm leading-tight truncate">
              LQBS Guestbook
            </p>
            <p className="text-[11px] text-[#F1C967] mt-0.5 capitalize">
              {staff.role === 'admin' ? 'Administrator' : 'Petugas Resepsionis'}
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === id
                  ? 'bg-[#0B7B84] text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-3 py-2">
            <p className="text-xs font-semibold text-white truncate">{staff.displayName}</p>
            <p className="text-[11px] text-slate-300 truncate">{staff.email}</p>
          </div>
          <button
            type="button"
            onClick={onGoHome}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Halaman Buku Tamu
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-amber-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#031B33]/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#063560] text-white flex flex-col h-full z-10">
            <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
              <span className="font-display font-bold text-sm">LQBS Guestbook</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveTab(id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium cursor-pointer ${
                    activeTab === id ? 'bg-[#0B7B84] text-white' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2">
              <button
                type="button"
                onClick={onGoHome}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Halaman Buku Tamu
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-amber-200 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-5 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#063560] hover:bg-slate-100 cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-bold text-lg text-[#063560] truncate">
              {activeTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#063560] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Buku Tamu
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1440px] w-full mx-auto">
          {dataError && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
              {dataError}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <DashboardOverview
              visitors={visitors}
              config={config}
              loading={loading}
              onQuickCheckOut={handleCheckOut}
              onOpenVisitorsTab={() => setActiveTab('visitors')}
              onNotify={showToast}
            />
          )}

          {activeTab === 'visitors' && (
            <VisitorTable
              visitors={visitors}
              config={config}
              role={staff.role}
              loading={loading}
              onCheckOut={handleCheckOut}
              onNotify={showToast}
            />
          )}

          {activeTab === 'qr' && (
            <div className="max-w-xl mx-auto animate-soft-in">
              <QrCodeView config={config} />
            </div>
          )}

          {activeTab === 'reports' && (
            <ReportsView visitors={visitors} config={config} />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              config={config}
              visitors={visitors}
              currentStaff={staff}
              onConfigUpdated={onConfigUpdated}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#063560] text-white px-5 py-3 rounded-xl shadow-lg text-sm font-medium border border-white/10 animate-soft-in no-print">
          {toast}
        </div>
      )}
    </div>
  );
}
