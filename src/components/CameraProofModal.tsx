import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Upload, Check, RefreshCw, Sparkles, Image as ImageIcon, Clock, Play } from 'lucide-react';
import confetti from 'canvas-confetti';
import { compressImage } from '../utils/storage';
import CameraWithTimer from './CameraWithTimer';

interface CameraProofModalProps {
  isOpen: boolean;
  habitTitle: string;
  onClose: () => void;
  onConfirmPhoto: (photoDataUrl: string) => void;
}

const SAMPLE_PROOFS = [
  {
    name: 'Vaso de agua',
    url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Paseo al aire libre',
    url: 'https://images.unsplash.com/photo-1534361960057-19889db98a1e?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Libro abierto',
    url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Comida saludable',
    url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80',
  },
];

export const CameraProofModal: React.FC<CameraProofModalProps> = ({
  isOpen,
  habitTitle,
  onClose,
  onConfirmPhoto,
}) => {
  const [mode, setMode] = useState<'standard' | 'timer'>('timer');
  const [timerDuration, setTimerDuration] = useState<number>(300); // 5 mins default
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPhotoPreview(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      try {
        const compressed = await compressImage(file, 700, 0.75);
        setPhotoPreview(compressed);
      } catch (err) {
        console.error('Error processing photo', err);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleConfirm = () => {
    if (!photoPreview) return;

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#f39c12', '#4cd964', '#cbf1fb', '#ffd984'],
      });
    } catch (e) {
      // ignore
    }

    onConfirmPhoto(photoPreview);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[36px] p-5 w-full max-w-sm relative text-center shadow-2xl my-auto animate-in fade-in zoom-in-95 duration-200">
        <button
          id="close-camera-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors z-20"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mt-1 mb-3">
          <span className="inline-block px-3 py-1 bg-[#eafcff] text-[#0a5c6e] text-xs font-black rounded-full mb-1">
            📸 Prueba de vida con Domingo
          </span>
          <h3 className="text-lg font-black text-[#4a3628] leading-tight">
            {habitTitle || 'Hábito'}
          </h3>
        </div>

        {/* Mode Selector Switcher */}
        {!photoPreview && (
          <div className="flex bg-stone-100 p-1 rounded-2xl mb-3">
            <button
              onClick={() => setMode('timer')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                mode === 'timer' ? 'bg-white text-[#4a3628] shadow-xs' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#f39c12]" /> Cámara + Timer
            </button>
            <button
              onClick={() => setMode('standard')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                mode === 'standard' ? 'bg-white text-[#4a3628] shadow-xs' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Upload className="w-3.5 h-3.5 text-[#0a5c6e]" /> Galería / Subir
            </button>
          </div>
        )}

        {/* --- MODE 1: LIVE CAMERA WITH COUNTDOWN TIMER --- */}
        {mode === 'timer' && !photoPreview ? (
          <div className="space-y-3">
            {/* Quick Timer Selector */}
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="text-[11px] font-bold text-stone-400">Duración:</span>
              {[60, 180, 300, 600].map((sec) => (
                <button
                  key={sec}
                  onClick={() => setTimerDuration(sec)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-all ${
                    timerDuration === sec
                      ? 'bg-[#f39c12] text-white shadow-xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {sec / 60} min
                </button>
              ))}
            </div>

            {/* Camera with Timer Component */}
            <div className="h-[380px] w-full rounded-3xl overflow-hidden shadow-inner">
              <CameraWithTimer
                nextTaskTimeInSeconds={timerDuration}
                taskTitle={habitTitle}
                onPhotoTaken={(data) => {
                  setPhotoPreview(data);
                }}
              />
            </div>
          </div>
        ) : photoPreview ? (
          /* --- PHOTO PREVIEW CONFIRMATION --- */
          <div className="space-y-4">
            <div className="relative w-full aspect-square bg-stone-900 rounded-3xl overflow-hidden border-2 border-stone-200 shadow-sm">
              <img
                src={photoPreview}
                alt="Prueba de vida capturada"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 bg-[#4a3628]/85 backdrop-blur-xs text-[#ffd984] px-3 py-1 rounded-full text-[11px] font-black flex items-center gap-1 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#ffd984]" /> Verificado por Domingo
              </div>
              <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-md text-[10px] font-mono">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPhotoPreview(null)}
                className="flex-1 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-full text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <RefreshCw className="w-4 h-4" /> Tomar otra
              </button>
              <button
                id="confirm-proof-btn"
                type="button"
                onClick={handleConfirm}
                className="flex-[1.5] bg-[#4cd964] hover:bg-[#3ec455] text-white font-black text-sm py-3.5 rounded-full flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-transform active:scale-[0.98] cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" /> ¡Guardar (+10 🦴)!
              </button>
            </div>
          </div>
        ) : (
          /* --- MODE 2: STANDARD UPLOAD / FILE PICKER & SAMPLES --- */
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              id="file-upload-input"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-stone-200 hover:border-[#f39c12] rounded-3xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all bg-stone-50 hover:bg-[#ffd984]/10"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#ffd984] text-[#4a3628] flex items-center justify-center mb-2 shadow-xs">
                <Camera className="w-7 h-7" />
              </div>
              <p className="text-xs font-black text-[#4a3628]">Toca para abrir cámara o galería</p>
              <p className="text-[10px] text-stone-400 mt-0.5">Sube una foto de tu prueba</p>
            </div>

            {/* Quick Demo Samples */}
            <div className="pt-1">
              <p className="text-[11px] font-black text-stone-400 uppercase tracking-wider mb-2">
                O elige una foto rápida de muestra:
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {SAMPLE_PROOFS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPhotoPreview(sample.url)}
                    className="p-2 text-[11px] font-bold rounded-xl bg-stone-50 hover:bg-[#ffd984]/30 border border-stone-200 text-stone-700 truncate transition-colors text-left flex items-center gap-1.5"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span className="truncate">{sample.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
