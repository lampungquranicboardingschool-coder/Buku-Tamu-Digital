import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AdminLayout } from './components/admin/AdminLayout.tsx';
import { AdminLogin } from './components/AdminLogin.tsx';
import { ConfirmationScreen } from './components/ConfirmationScreen.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { GuestbookForm } from './components/GuestbookForm.tsx';
import { QrCodeView } from './components/QrCodeModal.tsx';
import { WelcomeScreen } from './components/WelcomeScreen.tsx';
import { DEFAULT_SCHOOL_CONFIG } from './lib/constants.ts';
import { auth, logOut, testFirestoreConnection } from './lib/firebase.ts';
import { fetchPublicConfig, resolveAuthenticatedStaff } from './lib/firestore-service.ts';
import type { AppView, SchoolConfig, StaffMember, VisitConfirmation } from './types.ts';

function getInitialView(): AppView {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'form') return 'form';
    if (params.get('view') === 'admin') return 'admin-login';
  } catch {
    // ignore URL errors
  }
  return 'welcome';
}

export default function App() {
  const [view, setView] = useState<AppView>(getInitialView);
  const [config, setConfig] = useState<SchoolConfig>(DEFAULT_SCHOOL_CONFIG);
  const [confirmation, setConfirmation] = useState<VisitConfirmation | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [staff, setStaff] = useState<StaffMember | null>(null);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    testFirestoreConnection();
    fetchPublicConfig().then(setConfig).catch(() => undefined);
  }, []);

  const verifyCurrentUser = useCallback(async (showDeniedError = false) => {
    setAuthError('');
    if (!auth.currentUser) {
      setStaff(null);
      return false;
    }
    const resolved = await resolveAuthenticatedStaff();
    if (!resolved) {
      setStaff(null);
      if (showDeniedError) {
        setAuthError(
          'Akun ini belum terdaftar sebagai Administrator atau Petugas LQBS. Hubungi administrator sekolah untuk menambahkan email Anda.',
        );
      }
      return false;
    }
    setStaff(resolved);
    return true;
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await verifyCurrentUser(false);
      } else {
        setStaff(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [verifyCurrentUser]);

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const url = new URL(window.location.href);
      if (nextView === 'form') {
        url.searchParams.set('view', 'form');
      } else if (nextView === 'welcome') {
        url.searchParams.delete('view');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore history errors
    }
  };

  const handleOpenAdmin = () => {
    if (authReady && staff) {
      setView('admin');
    } else {
      setAuthError('');
      setView('admin-login');
    }
  };

  const handleAuthenticated = async () => {
    const ok = await verifyCurrentUser(true);
    if (ok) {
      setView('admin');
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setStaff(null);
    setAuthError('');
    navigate('welcome');
  };

  return (
    <ErrorBoundary>
      {view === 'welcome' && (
        <WelcomeScreen
          config={config}
          onStartForm={() => navigate('form')}
          onOpenAdmin={handleOpenAdmin}
          onOpenPublicQr={() => setQrModalOpen(true)}
        />
      )}

      {view === 'form' && (
        <GuestbookForm
          config={config}
          onBack={() => navigate('welcome')}
          onSuccess={(res) => {
            setConfirmation(res);
            navigate('confirmation');
          }}
        />
      )}

      {view === 'confirmation' && confirmation && (
        <ConfirmationScreen
          config={config}
          confirmation={confirmation}
          onFinish={() => {
            setConfirmation(null);
            navigate('welcome');
          }}
        />
      )}

      {view === 'admin-login' && (
        <AdminLogin
          config={config}
          authError={authError}
          onBack={() => navigate('welcome')}
          onAuthenticated={handleAuthenticated}
        />
      )}

      {view === 'admin' && staff && (
        <AdminLayout
          config={config}
          staff={staff}
          onConfigUpdated={setConfig}
          onGoHome={() => navigate('welcome')}
          onSignOut={handleSignOut}
        />
      )}

      {view === 'admin' && !staff && authReady && (
        <AdminLogin
          config={config}
          authError={authError}
          onBack={() => navigate('welcome')}
          onAuthenticated={handleAuthenticated}
        />
      )}

      {qrModalOpen && (
        <QrCodeView
          config={config}
          isModal
          onClose={() => setQrModalOpen(false)}
        />
      )}
    </ErrorBoundary>
  );
}
