import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, X } from 'lucide-react';
import { DEFAULT_LOGO_PATH } from '../lib/constants.ts';
import { safeImageSrc } from '../lib/validation.ts';
import type { SchoolConfig } from '../types.ts';

interface QrCodeViewProps {
  config: SchoolConfig;
  isModal?: boolean;
  onClose?: () => void;
}

export function QrCodeView({ config, isModal = false, onClose }: QrCodeViewProps) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [guestbookUrl, setGuestbookUrl] = useState('');

  useEffect(() => {
    const url = `${window.location.origin}${window.location.pathname}?view=form`;
    setGuestbookUrl(url);
    QRCode.toDataURL(url, {
      width: 512,
      margin: 2,
      color: {
        dark: '#063560',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then(setQrDataUrl)
      .catch((err) => console.error('QR generation failed:', err));
  }, []);

  const logoSrc = safeImageSrc(config.logoData, DEFAULT_LOGO_PATH);

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = 'qr-code-lqbs-guestbook.png';
    link.href = qrDataUrl;
    link.click();
  };

  const content = (
    <div className={`bg-white ${isModal ? 'rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden' : 'rounded-2xl border border-slate-200 overflow-hidden'}`}>
      {isModal && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 no-print">
          <h2 className="font-display font-bold text-[#063560] text-lg">
            QR Code Buku Tamu Digital
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Printable Poster Card */}
      <div className="p-8 text-center">
        <div className="max-w-sm mx-auto border-2 border-[#063560] rounded-2xl p-6 bg-white">
          <img
            src={logoSrc}
            alt="Logo LQBS"
            referrerPolicy="no-referrer"
            className="w-16 h-16 object-contain mx-auto mb-3"
          />
          <p className="font-display font-extrabold text-[#063560] text-base leading-tight">
            {config.shortName.toUpperCase()}
          </p>
          <p className="text-xs font-semibold text-[#0B7B84] mt-1 mb-4">
            {config.appName}
          </p>

          <div className="bg-white border border-slate-200 rounded-xl p-3 inline-block mb-4">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR Code Buku Tamu Digital LQBS"
                className="w-52 h-52 object-contain mx-auto"
              />
            ) : (
              <div className="w-52 h-52 bg-slate-100 animate-pulse rounded-lg" />
            )}
          </div>

          <p className="font-display font-bold text-[#063560] text-sm">
            Pindai untuk Mengisi Buku Tamu Digital
          </p>
          <p className="text-xs text-slate-500 mt-1 break-all font-mono">
            {guestbookUrl}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] font-medium text-[#A87612]">
            Pintu Gerbang · Ruang Resepsionis · Ruang Tamu · Kantor TU
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mt-6 no-print">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!qrDataUrl}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#063560] text-white text-sm font-semibold hover:bg-[#0A467C] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Unduh PNG
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-[#063560] text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Poster QR
          </button>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 bg-[#031B33]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-soft-in">
        {content}
      </div>
    );
  }

  return content;
}
