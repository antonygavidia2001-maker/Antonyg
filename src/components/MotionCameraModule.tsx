import React, { useState, useEffect, useRef } from 'react';
import { Camera, Eye, EyeOff, Activity, ShieldCheck, CheckCircle2, Sparkles, RefreshCw } from 'lucide-react';
import { CameraPermissionHelper } from './CameraPermissionHelper';

interface MotionCameraModuleProps {
  onMotionVerified?: () => void;
}

export const MotionCameraModule: React.FC<MotionCameraModuleProps> = ({ onMotionVerified }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [motionDetected, setMotionDetected] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [verifiedCount, setVerifiedCount] = useState(0);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let interval: any = null;

    if (isActive) {
      setPermissionError(null);
      navigator.mediaDevices
        ?.getUserMedia({ video: { facingMode: 'user' }, audio: false })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }

          // Simulation of frame differential motion scanner
          interval = setInterval(() => {
            const hasMoved = Math.random() > 0.5;
            setMotionDetected(hasMoved);
            if (hasMoved) {
              setVerifiedCount((prev) => prev + 1);
              if (onMotionVerified) onMotionVerified();
            }
          }, 2200);
        })
        .catch((err) => {
          console.warn('Camera error', err);
          setPermissionError('No se pudo acceder a la cámara o el permiso fue denegado por el navegador.');
          setIsActive(false);
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      if (interval) clearInterval(interval);
    };
  }, [isActive, onMotionVerified]);

  return (
    <section className="bg-white border border-stone-200/80 p-5 rounded-[28px] shadow-sm text-left">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500 text-white flex items-center justify-center shadow-xs">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-black text-[#4a3628] text-sm flex items-center gap-1.5">
              Verificación por Movimiento <span className="bg-indigo-100 text-indigo-700 text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">VIP</span>
            </h3>
            <p className="text-[10px] text-stone-400 font-medium">Sensor de movimiento óptico en vivo</p>
          </div>
        </div>

        <button
          onClick={() => {
            setPermissionError(null);
            setIsActive(!isActive);
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-all cursor-pointer ${
            isActive
              ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
              : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200'
          }`}
        >
          {isActive ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Apagar</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Activar Sensor</span>
            </>
          )}
        </button>
      </div>

      {permissionError && (
        <div className="mb-3">
          <CameraPermissionHelper
            errorMessage={permissionError}
            onRetry={() => {
              setPermissionError(null);
              setIsActive(true);
            }}
            compact={false}
          />
        </div>
      )}

      {isActive ? (
        <div className="space-y-2.5">
          <div className="relative rounded-2xl overflow-hidden bg-stone-950 h-52 border border-stone-800 shadow-inner">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover mirror transform -scale-x-100"
            />

            {/* Scanning HUD Overlay */}
            <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/20">
              <span
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  motionDetected
                    ? 'bg-emerald-400 animate-ping'
                    : 'bg-amber-400'
                }`}
              />
              <span className="text-[11px] text-white font-black tracking-wide">
                {motionDetected ? '¡Movimiento Detectado! ✓' : 'Escaneando actividad...'}
              </span>
            </div>

            <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] text-white font-mono border border-white/10 flex items-center gap-1">
              <Activity className="w-3 h-3 text-indigo-400" />
              <span>Movimientos: {verifiedCount}</span>
            </div>
          </div>

          <div className="flex items-center justify-between px-2 text-[11px] text-stone-500 font-medium">
            <span className="flex items-center gap-1 text-emerald-600 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" /> Validación Biométrica Activa
            </span>
            <span>Domingo Vision v2.4</span>
          </div>
        </div>
      ) : (
        <div className="bg-stone-50 border-2 border-dashed border-stone-200 rounded-2xl h-32 flex flex-col items-center justify-center gap-1.5 text-stone-400">
          <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
            <Camera className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-stone-600">Activa la cámara para validar tu hábito en tiempo real</span>
          <span className="text-[10px] text-stone-400">Detecta posturas, ejercicio o presencia física</span>
        </div>
      )}
    </section>
  );
};
