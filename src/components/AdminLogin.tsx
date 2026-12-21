import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, LogIn, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { BOOTSTRAPPED_ADMIN_EMAIL, DEFAULT_LOGO_PATH } from '../lib/constants.ts';
import {
  auth,
  registerWithEmailPass,
  resendVerificationEmail,
  resetPasswordByEmail,
  signInWithEmailPass,
  signInWithGoogle,
} from '../lib/firebase.ts';
import { safeImageSrc } from '../lib/validation.ts';
import type { SchoolConfig } from '../types.ts';

interface AdminLoginProps {
  config: SchoolConfig;
  authError: string;
  onBack: () => void;
  onAuthenticated: () => Promise<void>;
}

type AuthTab = 'password' | 'google';
type PasswordSubMode = 'login' | 'register' | 'reset';

export function AdminLogin({
  config,
  authError,
  onBack,
  onAuthenticated,
}: AdminLoginProps) {
  const [mode, setMode] = useState<AuthTab>('password');
  const [subMode, setSubMode] = useState<PasswordSubMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);

  const logoSrc = safeImageSrc(config.logoData, DEFAULT_LOGO_PATH);
  const displayError = localError || authError;

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Login Email & Password belum diaktifkan pada proyek autentikasi. Aktifkan metode "Email/Password" di Firebase Console (Authentication → Sign-in method), atau gunakan tab Akun Google.';
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Email atau password tidak sesuai. Jika belum membuat password, pilih tab "Buat Akun".';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Email ini sudah terdaftar. Silakan masuk menggunakan password Anda atau klik "Lupa Password?".';
    }
    if (code === 'auth/weak-password') {
      return 'Password terlalu lemah. Gunakan minimal 6 karakter.';
    }
    if (code === 'auth/invalid-email') {
      return 'Format alamat email tidak valid.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.';
    }
    return 'Gagal memproses autentikasi. Silakan coba kembali atau gunakan tab Akun Google.';
  };

  const handleGoogleLogin = async () => {
    setLocalError('');
    setInfoMessage('');
    setNeedsVerification(false);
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

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setInfoMessage('');
    setNeedsVerification(false);

    if (!email.trim()) {
      setLocalError('Masukkan alamat email terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      if (subMode === 'reset') {
        await resetPasswordByEmail(email);
        setInfoMessage('Tautan reset password telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.');
        return;
      }

      if (password.length < 6) {
        setLocalError('Password minimal 6 karakter.');
        return;
      }

      if (subMode === 'register') {
        if (password !== confirmPassword) {
          setLocalError('Konfirmasi password tidak cocok.');
          return;
        }
        await registerWithEmailPass(email, password);
        setNeedsVerification(true);
        setInfoMessage(
          'Akun berhasil dibuat. Kami telah mengirim tautan verifikasi ke email Anda. Buka email tersebut untuk verifikasi, lalu masuk kembali.',
        );
        setSubMode('login');
        setPassword('');
        setConfirmPassword('');
        return;
      }

      const cred = await signInWithEmailPass(email, password);
      if (!cred.user.emailVerified) {
        setNeedsVerification(true);
        setLocalError(
          'Email Anda belum diverifikasi. Silakan buka tautan verifikasi di kotak masuk email Anda terlebih dahulu.',
        );
        return;
      }
      await onAuthenticated();
    } catch (err) {
      setLocalError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setLocalError('');
    setInfoMessage('');
    if (!auth.currentUser) {
      setLocalError('Masuk terlebih dahulu menggunakan email dan password untuk mengirim ulang verifikasi.');
      return;
    }
    setLoading(true);
    try {
      await resendVerificationEmail();
      setInfoMessage('Email verifikasi ulang telah dikirim. Silakan periksa kotak masuk atau spam Anda.');
    } catch {
      setLocalError('Gagal mengirim ulang email verifikasi. Coba beberapa saat lagi.');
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
                  setMode('password');
                  setLocalError('');
                  setInfoMessage('');
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'password'
                    ? 'bg-white text-[#063560] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Email & Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('google');
                  setLocalError('');
                  setInfoMessage('');
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'google'
                    ? 'bg-white text-[#063560] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Akun Google
              </button>
            </div>

            {infoMessage && (
              <div className="rounded-xl border border-[#0B7B84]/30 bg-[#EEF7F8] px-4 py-3 text-xs font-medium text-[#075960] leading-relaxed flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{infoMessage}</span>
              </div>
            )}

            {displayError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 leading-relaxed space-y-2"
              >
                <p>{displayError}</p>
                {needsVerification && auth.currentUser && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 text-[#063560] underline underline-offset-2 font-semibold cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Kirim ulang email verifikasi
                  </button>
                )}
              </div>
            )}

            {mode === 'password' ? (
              <div className="space-y-4">
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Administrator / Petugas
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={BOOTSTRAPPED_ADMIN_EMAIL}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84]"
                    />
                  </div>

                  {subMode !== 'reset' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84]"
                      />
                    </div>
                  )}

                  {subMode === 'register' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Konfirmasi Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ulangi password"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B7B84]/30 focus:border-[#0B7B84]"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#063560] text-white font-semibold text-sm hover:bg-[#0A467C] disabled:opacity-60 transition-colors cursor-pointer min-h-[50px]"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : subMode === 'register' ? (
                      <UserPlus className="w-4 h-4 text-[#DCA834]" />
                    ) : subMode === 'reset' ? (
                      <Mail className="w-4 h-4 text-[#DCA834]" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-[#DCA834]" />
                    )}
                    {subMode === 'register'
                      ? 'Buat Akun & Kirim Verifikasi'
                      : subMode === 'reset'
                      ? 'Kirim Tautan Reset Password'
                      : 'Masuk ke Dashboard'}
                  </button>
                </form>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                  {subMode === 'login' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSubMode('register');
                          setLocalError('');
                          setInfoMessage('');
                        }}
                        className="font-semibold text-[#0B7B84] hover:text-[#063560] cursor-pointer"
                      >
                        Buat akun email baru
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubMode('reset');
                          setLocalError('');
                          setInfoMessage('');
                        }}
                        className="text-slate-500 hover:text-[#063560] cursor-pointer"
                      >
                        Lupa password?
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSubMode('login');
                        setLocalError('');
                        setInfoMessage('');
                      }}
                      className="font-semibold text-[#0B7B84] hover:text-[#063560] cursor-pointer"
                    >
                      ← Kembali ke form masuk
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Email petugas harus didaftarkan terlebih dahulu oleh Administrator di menu <span className="font-semibold text-slate-700">Pengaturan</span>. Admin utama: <span className="font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</span>.
                </p>
              </div>
            ) : (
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
