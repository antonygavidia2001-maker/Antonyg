import React, { useState, useEffect, useRef } from 'react';
import { Clock, Camera as CameraIcon, X, Sparkles, RefreshCw, Check, Upload, AlertCircle, SwitchCamera, Image as ImageIcon } from 'lucide-react';
import confetti from 'canvas-confetti';
import { compressImage } from '../utils/storage';
import { CameraPermissionHelper } from './CameraPermissionHelper';

interface CameraWithTimerProps {
  nextTaskTimeInSeconds?: number;
  taskTitle?: string;
  onClose?: () => void;
  onPhotoTaken?: (photoDataUrl: string) => void;
}

const SAMPLE_FALLBACK_PROOFS = [
  { name: 'Vaso de agua', url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=600&auto=format&fit=crop&q=80' },
  { name: 'Paseo al aire libre', url: 'https://images.unsplash.com/photo-1534361960057-19889db98a1e?w=600&auto=format&fit=crop&q=80' },
  { name: 'Libro abierto', url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80' },
  { name: 'Comida saludable', url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80' },
];

export default function CameraWithTimer({
  nextTaskTimeInSeconds = 300,
  taskTitle = "Siguiente hábito",
  onClose,
  onPhotoTaken,
}: CameraWithTimerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [timeLeft, setTimeLeft] = useState(nextTaskTimeInSeconds);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [permissionErrorMsg, setPermissionErrorMsg] = useState<string | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const streamRef = useRef<MediaStream | null>(null);

  const stopActiveStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
  };

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    stopActiveStream();
    setPermissionErrorMsg(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasPermission(false);
      setPermissionErrorMsg('Tu navegador no soporta acceso directo a la cámara en vivo.');
      return;
    }

    try {
      // Intentamos con la cámara solicitada
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (err: any) {
        // Fallback si la cámara trasera no existe (ej. laptops/webcams)
        if (err?.name === 'OverconstrainedError' || err?.name === 'ConstraintNotSatisfiedError') {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw err;
        }
      }

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {
          // Autoplay handled
        });
      }
      setHasPermission(true);
      setPermissionErrorMsg(null);
    } catch (err: any) {
      console.warn("Información de acceso a cámara:", err?.message || err);
      setHasPermission(false);

      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError' || err?.message?.includes('Permission denied')) {
        setPermissionErrorMsg('El permiso de cámara fue denegado. Puedes permitirlo en tu navegador o subir una foto directamente.');
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setPermissionErrorMsg('No se detectó ninguna cámara disponible en este dispositivo.');
      } else {
        setPermissionErrorMsg('No se pudo iniciar la cámara en vivo. Puedes subir una foto directamente desde tus archivos.');
      }
    }
  };

  // 1. Iniciar la cámara en vivo al montar o cambiar facingMode
  useEffect(() => {
    startCamera(facingMode);

    return () => {
      stopActiveStream();
    };
  }, [facingMode]);

  // 2. Lógica del Temporizador (Cuenta regresiva)
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleCapture = () => {
    if (videoRef.current && videoRef.current.videoWidth > 0) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedPhoto(dataUrl);
        stopActiveStream();
        
        try {
          confetti({
            particleCount: 40,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#f39c12', '#4cd964', '#ffd984'],
          });
        } catch {
          // ignore
        }

        if (onPhotoTaken) {
          onPhotoTaken(dataUrl);
        }
      }
    }
  };

  const handleNativeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImage(file, 700, 0.8);
        setCapturedPhoto(compressed);
        stopActiveStream();
        if (onPhotoTaken) {
          onPhotoTaken(compressed);
        }
      } catch (err) {
        console.warn('Error comprimiendo imagen', err);
      }
    }
  };

  const toggleCameraFacing = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  return (
    <div className="relative w-full max-w-md mx-auto h-[480px] sm:h-[520px] bg-stone-950 rounded-[32px] overflow-hidden shadow-2xl border-4 border-stone-800 flex flex-col justify-between select-none">
      
      {/* Botón de Cierre superior */}
      {onClose && (
        <button
          onClick={() => {
            stopActiveStream();
            onClose();
          }}
          className="absolute top-4 right-4 z-30 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full backdrop-blur-md transition-colors"
          aria-label="Cerrar cámara"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Botón para cambiar entre cámara frontal y trasera si está activa */}
      {hasPermission && !capturedPhoto && (
        <button
          onClick={toggleCameraFacing}
          className="absolute top-4 left-4 z-30 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full backdrop-blur-md transition-colors flex items-center gap-1 text-[10px] font-bold"
          aria-label="Cambiar cámara"
          title="Cambiar cámara frontal/trasera"
        >
          <SwitchCamera className="w-4 h-4" />
        </button>
      )}

      {/* --- VISOR DE LA CÁMARA O PREVIEW --- */}
      {capturedPhoto ? (
        <div className="relative w-full h-full">
          <img
            src={capturedPhoto}
            alt="Foto capturada con temporizador"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/50 flex flex-col justify-between p-5">
            <div className="bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full self-start flex items-center gap-1.5 text-xs font-black text-[#ffd984]">
              <Sparkles className="w-4 h-4 text-[#ffd984]" /> Foto Capturada
            </div>

            <div className="space-y-3">
              <p className="text-white text-center font-black text-sm drop-shadow-md">
                ¡Foto de prueba registrada con Domingo! 🐾
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setCapturedPhoto(null);
                    startCamera(facingMode);
                  }}
                  className="flex-1 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold rounded-full text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <RefreshCw className="w-4 h-4" /> Repetir
                </button>
                {onClose && (
                  <button
                    onClick={() => {
                      stopActiveStream();
                      onClose();
                    }}
                    className="flex-1 py-3 bg-[#4cd964] hover:bg-[#3ec455] text-white font-black rounded-full text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all"
                  >
                    <Check className="w-4 h-4 stroke-[3]" /> Guardar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : hasPermission === false ? (
        <div className="flex flex-col items-center justify-start h-full text-white text-center p-4 gap-2.5 bg-gradient-to-b from-stone-900 to-stone-950 overflow-y-auto">
          {/* Helper de Permisos con Guía Paso a Paso y Botón Reintentar */}
          <div className="w-full max-w-sm">
            <CameraPermissionHelper
              errorMessage={permissionErrorMsg}
              onRetry={() => startCamera(facingMode)}
              onUseFallbackUpload={() => fileInputRef.current?.click()}
              compact={false}
            />
          </div>

          {/* Opciones alternativas cuando no hay permiso */}
          <div className="w-full max-w-xs space-y-2 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleNativeFileUpload}
              className="hidden"
            />

            {/* Fotos de muestra para pruebas rápidas */}
            <div className="pt-2 border-t border-stone-800/80">
              <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider mb-1.5">
                O elige una foto de muestra rápida:
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {SAMPLE_FALLBACK_PROOFS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCapturedPhoto(sample.url);
                      if (onPhotoTaken) {
                        onPhotoTaken(sample.url);
                      }
                    }}
                    className="p-1.5 text-[10px] font-bold rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 truncate transition-colors text-left flex items-center gap-1 cursor-pointer"
                  >
                    <ImageIcon className="w-3 h-3 text-stone-400 shrink-0" />
                    <span className="truncate">{sample.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
      )}

      {/* --- RELOJ / TEMPORIZADOR SUPERPUESTO --- */}
      {!capturedPhoto && (
        <div className="absolute top-5 left-0 right-0 flex justify-center z-10 pointer-events-none">
          <div className="bg-black/65 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/20 flex items-center gap-3 shadow-xl pointer-events-auto">
            <Clock className={`w-5 h-5 ${timeLeft <= 60 ? 'text-red-400 animate-pulse' : 'text-[#ffd984]'}`} />
            <div className="flex flex-col text-left">
              <span className="text-white/80 text-[9px] font-black uppercase tracking-widest leading-none mb-1">
                {taskTitle ? `${taskTitle} en` : 'Siguiente tarea en'}
              </span>
              <span className={`text-xl font-black leading-none tracking-wider ${timeLeft <= 60 ? 'text-red-400' : 'text-white'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* --- BOTÓN DE CAPTURA (CUANDO LA CÁMARA ESTÁ ACTIVA) --- */}
      {hasPermission && !capturedPhoto && (
        <div className="absolute bottom-6 left-0 right-0 flex justify-center z-10">
          <button 
            id="camera-timer-shutter-btn"
            onClick={handleCapture}
            className="w-16 h-16 bg-white/20 rounded-full border-4 border-white flex items-center justify-center hover:bg-white/30 transition-all active:scale-90 cursor-pointer shadow-2xl backdrop-blur-xs"
            aria-label="Tomar foto"
          >
             <div className="w-11 h-11 bg-white rounded-full shadow-md flex items-center justify-center">
               <CameraIcon className="w-5 h-5 text-stone-800" />
             </div>
          </button>
        </div>
      )}
    </div>
  );
}

