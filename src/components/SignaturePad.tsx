import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Check, Eraser, RotateCcw } from 'lucide-react';
import { FIELD_LIMITS } from '../lib/constants.ts';

interface SignaturePadProps {
  value: string;
  onChange: (dataUrl: string) => void;
}

export function SignaturePad({ value, onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const hasStrokeRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [isSaved, setIsSaved] = useState(Boolean(value));
  const [feedback, setFeedback] = useState('');

  const initializeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = '#063560';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  useEffect(() => {
    initializeCanvas();
    const onResize = () => {
      if (!hasStrokeRef.current) {
        initializeCanvas();
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setIsSaved(Boolean(value));
  }, [value]);

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    drawingRef.current = true;
    hasStrokeRef.current = true;
    setHasStroke(true);
    setIsSaved(false);
    setFeedback('');
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.closePath();
  };

  const clearPad = () => {
    hasStrokeRef.current = false;
    setHasStroke(false);
    setIsSaved(false);
    setFeedback('');
    onChange('');
    initializeCanvas();
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStrokeRef.current) {
      setFeedback('Silakan goreskan tanda tangan terlebih dahulu.');
      return;
    }
    const exportCanvas = document.createElement('canvas');
    const targetW = 480;
    const targetH = Math.round((canvas.height / canvas.width) * targetW);
    exportCanvas.width = targetW;
    exportCanvas.height = Math.max(180, targetH);
    const eCtx = exportCanvas.getContext('2d');
    if (!eCtx) return;
    eCtx.fillStyle = '#FFFFFF';
    eCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    eCtx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height);

    const dataUrl = exportCanvas.toDataURL('image/png');
    if (dataUrl.length > FIELD_LIMITS.signatureDataMax) {
      setFeedback('Tanda tangan terlalu padat. Mohon ulangi lebih ringkas.');
      return;
    }
    onChange(dataUrl);
    setIsSaved(true);
    setFeedback('Tanda tangan tersimpan.');
  };

  return (
    <div className="space-y-3">
      <div className="relative rounded-xl border-2 border-dashed border-slate-300 bg-white overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-48 touch-none cursor-crosshair block"
          aria-label="Area tanda tangan digital"
        />
        {!hasStroke && !value && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="text-sm text-slate-400 select-none">
              Bubuhkan tanda tangan Anda di sini
            </p>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-6 bottom-5 border-b border-slate-200" />
      </div>

      {feedback && (
        <p className={`text-xs font-medium ${isSaved ? 'text-[#0B7B84]' : 'text-amber-700'}`}>
          {feedback}
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={clearPad}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <Eraser className="w-4 h-4" />
          Hapus Tanda Tangan
        </button>
        <button
          type="button"
          onClick={clearPad}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-[#063560] text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Ulangi
        </button>
        <button
          type="button"
          onClick={saveSignature}
          className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            isSaved
              ? 'bg-[#EEF7F8] text-[#075960] border border-[#0B7B84]/30'
              : 'bg-[#0B7B84] text-white hover:bg-[#075960]'
          }`}
        >
          <Check className="w-4 h-4" />
          {isSaved ? 'Tanda Tangan Tersimpan' : 'Simpan Tanda Tangan'}
        </button>
      </div>
    </div>
  );
}
