import React, { useState } from 'react';
import { 
  CameraOff, 
  RefreshCw, 
  HelpCircle, 
  Lock, 
  Smartphone, 
  Monitor, 
  ExternalLink, 
  AlertCircle, 
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Settings
} from 'lucide-react';

interface CameraPermissionHelperProps {
  onRetry: () => void;
  isRetrying?: boolean;
  errorMessage?: string | null;
  onUseFallbackUpload?: () => void;
  compact?: boolean;
}

export const CameraPermissionHelper: React.FC<CameraPermissionHelperProps> = ({
  onRetry,
  isRetrying = false,
  errorMessage,
  onUseFallbackUpload,
  compact = false,
}) => {
  const [activePlatform, setActivePlatform] = useState<'desktop' | 'android' | 'ios'>('desktop');
  const [showFullGuide, setShowFullGuide] = useState(!compact);

  const isInIframe = window.self !== window.top;

  return (
    <div className="bg-amber-50/90 border border-amber-200 rounded-[24px] p-4 text-left space-y-3 shadow-xs animate-in fade-in">
      {/* Header */}
      <div className="flex items-start gap-2.5">
        <div className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-300 shadow-2xs">
          <CameraOff className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-black text-amber-950 flex items-center gap-1.5">
            Acceso a la cámara bloqueado o no disponible
          </h4>
          <p className="text-[11px] text-amber-800 font-medium leading-snug mt-0.5">
            {errorMessage || 'El navegador o dispositivo no tiene permitido usar la cámara para esta página.'}
          </p>
        </div>
      </div>

      {/* Action Buttons: Retry & Direct Tab */}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="flex-1 py-2.5 px-4 bg-[#f39c12] hover:bg-[#e08e0b] text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
          <span>{isRetrying ? 'Comprobando permisos...' : 'Reintentar Acceso'}</span>
        </button>

        {isInIframe && (
          <a
            href={window.location.href}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 bg-white hover:bg-stone-50 border border-amber-300 text-amber-900 rounded-xl text-xs font-black flex items-center gap-1 shadow-2xs transition-colors"
            title="Abrir en pestaña completa para otorgar permisos fácilmente"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
            <span>Abrir en Pestaña Nueva</span>
          </a>
        )}

        {onUseFallbackUpload && (
          <button
            type="button"
            onClick={onUseFallbackUpload}
            className="w-full py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-[11px] font-bold transition-colors"
          >
            📁 O subir foto guardada desde la galería
          </button>
        )}
      </div>

      {/* Accordion Toggle for Step-by-Step Instructions */}
      <div className="pt-1 border-t border-amber-200/70">
        <button
          type="button"
          onClick={() => setShowFullGuide(!showFullGuide)}
          className="w-full flex items-center justify-between text-[11px] font-black text-amber-900 hover:text-amber-950 py-1"
        >
          <span className="flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
            ¿Cómo habilitar la cámara paso a paso?
          </span>
          {showFullGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showFullGuide && (
          <div className="mt-2 space-y-2 text-xs">
            {/* Platform Selector Tabs */}
            <div className="flex bg-amber-100/70 p-1 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setActivePlatform('desktop')}
                className={`flex-1 py-1 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 transition-all ${
                  activePlatform === 'desktop' ? 'bg-white text-stone-900 shadow-2xs' : 'text-amber-900 hover:text-stone-900'
                }`}
              >
                <Monitor className="w-3 h-3" /> PC / Chrome
              </button>
              <button
                type="button"
                onClick={() => setActivePlatform('android')}
                className={`flex-1 py-1 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 transition-all ${
                  activePlatform === 'android' ? 'bg-white text-stone-900 shadow-2xs' : 'text-amber-900 hover:text-stone-900'
                }`}
              >
                <Smartphone className="w-3 h-3" /> Android
              </button>
              <button
                type="button"
                onClick={() => setActivePlatform('ios')}
                className={`flex-1 py-1 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 transition-all ${
                  activePlatform === 'ios' ? 'bg-white text-stone-900 shadow-2xs' : 'text-amber-900 hover:text-stone-900'
                }`}
              >
                <Smartphone className="w-3 h-3" /> iPhone / iPad
              </button>
            </div>

            {/* Instruction Steps */}
            <div className="bg-white/90 p-3 rounded-2xl border border-amber-200/80 space-y-2 text-[11px] text-stone-700">
              {activePlatform === 'desktop' && (
                <ol className="list-decimal list-inside space-y-1.5 font-medium leading-relaxed">
                  <li>
                    Haz clic en el <strong>icono del candado 🔒 o ajustes</strong> en la barra de direcciones (arriba a la izquierda, junto a la URL).
                  </li>
                  <li>
                    Busca la opción <strong>Cámara</strong> y cámbiala de <em>Bloquear</em> a <strong>Permitir</strong>.
                  </li>
                  <li>
                    Pulsa el botón de <strong>Reintentar Acceso</strong> arriba o recarga la página.
                  </li>
                </ol>
              )}

              {activePlatform === 'android' && (
                <ol className="list-decimal list-inside space-y-1.5 font-medium leading-relaxed">
                  <li>
                    Toca los <strong>tres puntos (⋮)</strong> en Chrome &gt; <strong>Configuración</strong>.
                  </li>
                  <li>
                    Entra a <strong>Configuración de sitios &gt; Cámara</strong> y asegúrate de permitirla.
                  </li>
                  <li>
                    En los ajustes generales de tu teléfono: ve a <em>Ajustes &gt; Aplicaciones &gt; Chrome &gt; Permisos</em> y activa <strong>Cámara</strong>.
                  </li>
                </ol>
              )}

              {activePlatform === 'ios' && (
                <ol className="list-decimal list-inside space-y-1.5 font-medium leading-relaxed">
                  <li>
                    En Safari, toca el icono <strong>"aA"</strong> o el candado en la barra inferior/superior.
                  </li>
                  <li>
                    Selecciona <strong>Configuración del sitio web &gt; Cámara &gt; Permitir</strong>.
                  </li>
                  <li>
                    En los ajustes de iOS: ve a <em>Ajustes &gt; Safari &gt; Cámara</em> y selecciona <strong>Permitir</strong>.
                  </li>
                </ol>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
