import { useState, type FormEvent } from 'react';
import { ArrowLeft, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { DEFAULT_LOGO_PATH } from '../lib/constants.ts';
import { signInWithEmailPass, signInWithGoogle } from '../lib/firebase.ts';
import { safeImageSrc } from '../lib/validation.ts';
import type { SchoolConfig } from '../types.ts';

interface AdminLoginProps {
  config: SchoolConfig;
  authError: string;
  onBack: () => void;
  onAuthenticated: () => Promise<void>;
}

export function AdminLogin({
  config,
  authError,
  onBack,
  onAuthenticated,
}: AdminLoginProps) {
  const [mode, setMode] = useState<'google' | 'password'>('google');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const logoSrc = safeImageSrc(config.logoData, DEFAULT_LOGO_PATH);
  const displayError = localError || authError;

  const handleGoogleLogin = async () => {
    setLocalError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      await onAuthenticated();
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Login dibatalkan.'
          : 'Gagal masuk dengan Google. Pastikan pop-up browser tidak diblokir.';
      setLocalError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (!email.trim() || !password) {
      setLocalError('Masukkan email dan password terlebih dahulu.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailPass(email, password);
      await onAuthenticated();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setLocalError(
          'Metode Email & Password belum diaktifkan di konsol Firebase. Gunakan tombol Masuk dengan Google untuk akses administrator.',
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setLocalError('Email atau password tidak sesuai.');
      } else {
        setLocalError('Gagal masuk. Silakan coba lagi atau gunakan Masuk dengan Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-lattice-subtle flex flex-col justify-center items-center px-5 py-10">
      <div className="max-w-md w-full animate-soft-in">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#063560] hover:text-[#0B7B84] mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Halaman Utama
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-[#063560] px-7 py-7 text-center text-white">
            <div className="w-16 h-16 rounded-2xl bg-white p-2 mx-auto mb-3.5">
              <img
                src={logoSrc}
                alt="Logo LQBS"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="font-display font-bold text-xl tracking-tight">
              Panel Administrator & Petugas
            </h1>
            <p className="text-xs text-slate-200 mt-1">
              {config.schoolName}
            </p>
          </div>

          <div className="p-7 space-y-5">
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMode('google');
                  setLocalError('');
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'google'
                    ? 'bg-white text-[#063560] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Akun Google
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('password');
                  setLocalError('');
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'password'
                    ? 'bg-white text-[#063560] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Email & Password
              </button>
            </div>

            {displayError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 leading-relaxed"
              >
                {displayError}
              </div>
            )}

            {mode === 'google' ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Masuk menggunakan akun Google administrator sekolah atau akun petugas resepsionis yang telah didaftarkan oleh administrator.
                </p>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-[#063560] text-white font-semibold text-sm hover:bg-[#0A467C] disabled:opacity-60 transition-colors cursor-pointer min-h-[50px]"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4 text-[#DCA834]" />
                  )}
                  Masuk dengan Google
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email / Username
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@sekolah.sch.id"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#063560] text-white font-semibold text-sm hover:bg-[#0A467C] disabled:opacity-60 transition-colors cursor-pointer min-h-[50px]"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-[#DCA834]" />}
                  Masuk ke Dashboard
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
