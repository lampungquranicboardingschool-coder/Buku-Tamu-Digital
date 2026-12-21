import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, RefreshCw, Trash2, Upload, VideoOff } from 'lucide-react';
import { FIELD_LIMITS } from '../lib/constants.ts';
import { compressImageFileToDataUrl } from '../lib/validation.ts';

interface CameraCaptureProps {
  value: string;
  onChange: (dataUrl: string) => void;
}

export function CameraCapture({ value, onChange }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setError('');
    setIsLoading(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Perangkat ini tidak mendukung akses kamera langsung. Gunakan tombol unggah foto.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Izin kamera ditolak. Aktifkan izin kamera pada browser atau gunakan unggah foto.'
          : err instanceof Error
          ? err.message
          : 'Kamera tidak dapat diakses. Anda tetap dapat melanjutkan tanpa foto.';
      setError(msg);
      stopCamera();
    } finally {
      setIsLoading(false);
    }
  };

  const takeSnapshot = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) {
      setError('Kamera belum siap. Tunggu sebentar lalu coba lagi.');
      return;
    }
    const maxW = 480;
    const maxH = 360;
    const ratio = Math.min(maxW / video.videoWidth, maxH / video.videoHeight, 1);
    const width = Math.max(1, Math.round(video.videoWidth * ratio));
    const height = Math.max(1, Math.round(video.videoHeight * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mirror horizontally for natural selfie capture
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, width, height);

    let quality = 0.72;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (dataUrl.length > FIELD_LIMITS.photoDataMax && quality > 0.35) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }
    onChange(dataUrl);
    stopCamera();
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageFileToDataUrl(
        file,
        480,
        360,
        FIELD_LIMITS.photoDataMax,
        'image/jpeg',
      );
      onChange(compressed);
      stopCamera();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative rounded-xl border border-slate-200 bg-slate-50 overflow-hidden aspect-[4/3] flex items-center justify-center">
        {value ? (
          <img
            src={value}
            alt="Preview foto pengunjung"
            className="w-full h-full object-cover"
          />
        ) : cameraActive ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover -scale-x-100"
          />
        ) : (
          <div className="text-center px-6 py-8">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-3 text-[#0B7B84]">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-[#063560]">Foto Pengunjung (Opsional)</p>
            <p className="text-xs text-slate-500 mt-1 max-w-[260px] mx-auto">
              Ambil foto langsung dari kamera atau unggah dari galeri perangkat.
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <VideoOff className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        {cameraActive ? (
          <>
            <button
              type="button"
              onClick={takeSnapshot}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0B7B84] text-white text-sm font-semibold hover:bg-[#075960] transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              Ambil Foto
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Tutup Kamera
            </button>
          </>
        ) : value ? (
          <>
            <button
              type="button"
              onClick={startCamera}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-white text-[#063560] text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Foto Ulang
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Hapus
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={startCamera}
              disabled={isLoading}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#063560] text-white text-sm font-semibold hover:bg-[#0A467C] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              {isLoading ? 'Membuka Kamera...' : 'Aktifkan Kamera'}
            </button>
            <label className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-white text-[#063560] text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer">
              <Upload className="w-4 h-4 text-[#0B7B84]" />
              Unggah
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </>
        )}
      </div>
    </div>
  );
}
