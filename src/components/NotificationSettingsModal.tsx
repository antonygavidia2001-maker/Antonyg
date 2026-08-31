import React, { useState } from 'react';
import { 
  Bell, 
  X, 
  Volume2, 
  VolumeX, 
  Check, 
  Clock, 
  Sparkles, 
  AlertCircle, 
  Play, 
  ShieldCheck, 
  CheckCircle2, 
  ToggleLeft, 
  ToggleRight 
} from 'lucide-react';
import { Habit } from '../types';
import { 
  NotificationSettings, 
  requestNotificationPermission, 
  saveNotificationSettings, 
  playReminderChime, 
  sendBrowserNotification 
} from '../utils/notifications';

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: NotificationSettings;
  onUpdateSettings: (newSettings: NotificationSettings) => void;
  habits: Habit[];
  onTriggerTestNotification: (habitTitle?: string) => void;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  habits,
  onTriggerTestNotification,
}) => {
  const [testing, setTesting] = useState(false);
  const [permissionState, setPermissionState] = useState(settings.permission);

  if (!isOpen) return null;

  const handleToggleEnabled = async () => {
    if (!settings.enabled && permissionState !== 'granted') {
      const perm = await requestNotificationPermission();
      setPermissionState(perm);
      const updated: NotificationSettings = {
        ...settings,
        enabled: true,
        permission: perm,
      };
      onUpdateSettings(updated);
      saveNotificationSettings(updated);
    } else {
      const updated: NotificationSettings = {
        ...settings,
        enabled: !settings.enabled,
      };
      onUpdateSettings(updated);
      saveNotificationSettings(updated);
    }
  };

  const handleToggleSound = () => {
    const updated: NotificationSettings = {
      ...settings,
      soundEnabled: !settings.soundEnabled,
    };
    onUpdateSettings(updated);
    saveNotificationSettings(updated);
    if (updated.soundEnabled) {
      playReminderChime();
    }
  };

  const handleRequestPermission = async () => {
    const perm = await requestNotificationPermission();
    setPermissionState(perm);
    const updated: NotificationSettings = {
      ...settings,
      permission: perm,
      enabled: perm === 'granted' ? true : settings.enabled,
    };
    onUpdateSettings(updated);
    saveNotificationSettings(updated);
  };

  const handleRunTest = () => {
    setTesting(true);
    if (settings.soundEnabled) {
      playReminderChime();
    }

    sendBrowserNotification('🐾 ¡Prueba de Recordatorio de Domingo!', {
      body: '¡Todo está listo! Domingo te avisará puntualmente a la hora de cada hábito.',
    });

    onTriggerTestNotification('BEBER AGUA');

    setTimeout(() => {
      setTesting(false);
    }, 1200);
  };

  const pendingHabitsWithTime = habits
    .filter((h) => h.time)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[140] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[36px] p-6 w-full max-w-md relative shadow-2xl my-auto animate-in fade-in zoom-in-95 duration-200">
        <button
          id="close-notifications-modal-btn"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4 text-left">
          <div className="w-12 h-12 rounded-2xl bg-[#ffd984] text-[#4a3628] flex items-center justify-center shadow-xs">
            <Bell className="w-6 h-6 text-[#4a3628]" />
          </div>
          <div>
            <h3 className="text-xl font-black text-[#4a3628]">Recordatorios Locales</h3>
            <p className="text-xs text-stone-500 font-medium">Avisos puntuales de Domingo para tus hábitos</p>
          </div>
        </div>

        {/* Permission Status Box */}
        <div className={`p-4 rounded-2xl mb-4 border text-left flex items-start justify-between gap-3 ${
          permissionState === 'granted'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : permissionState === 'denied'
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-blue-50 border-blue-200 text-blue-900'
        }`}>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-black text-xs">
              {permissionState === 'granted' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Notificaciones del Sistema Activas</span>
                </>
              ) : permissionState === 'denied' ? (
                <>
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>Permiso bloqueado en el navegador</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>Permiso no solicitado aún</span>
                </>
              )}
            </div>
            <p className="text-[11px] opacity-80 leading-relaxed font-medium">
              {permissionState === 'granted'
                ? 'Recibirás avisos en segundo plano incluso si tienes la pestaña minimizada.'
                : permissionState === 'denied'
                ? 'Los avisos sonoros y dentro de la app seguirán funcionando con normalidad.'
                : 'Activa los permisos del navegador para recibir avisos en tu pantalla.'}
            </p>
          </div>

          {permissionState !== 'granted' && permissionState !== 'unsupported' && (
            <button
              onClick={handleRequestPermission}
              className="px-3 py-1.5 bg-white font-black text-xs rounded-xl shadow-xs border border-current shrink-0 hover:bg-white/80 active:scale-95 transition-all"
            >
              Permitir
            </button>
          )}
        </div>

        {/* Main Switches */}
        <div className="space-y-2.5 mb-5 text-left">
          {/* Global Reminder Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-stone-50 border border-stone-200 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-stone-200/70 flex items-center justify-center text-stone-700">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-black text-[#4a3628]">Activar recordatorios</p>
                <p className="text-[11px] text-stone-500 font-medium">Avisar a la hora configurada de cada hábito</p>
              </div>
            </div>
            <button
              onClick={handleToggleEnabled}
              className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                settings.enabled ? 'bg-[#4cd964] justify-end' : 'bg-stone-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-md transition-transform" />
            </button>
          </div>

          {/* Sound Chime Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-stone-50 border border-stone-200 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-stone-200/70 flex items-center justify-center text-stone-700">
                {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-[#f39c12]" /> : <VolumeX className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs font-black text-[#4a3628]">Sonido de campana amigable</p>
                <p className="text-[11px] text-stone-500 font-medium">Campanita de Domingo al sonar la alarma</p>
              </div>
            </div>
            <button
              onClick={handleToggleSound}
              className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                settings.soundEnabled ? 'bg-[#4cd964] justify-end' : 'bg-stone-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-md transition-transform" />
            </button>
          </div>
        </div>

        {/* Schedule Preview for today */}
        <div className="mb-5 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-stone-400">
              Horarios Programados Hoy ({pendingHabitsWithTime.length})
            </span>
            <span className="text-[10px] text-stone-400 font-mono">
              Hora actual: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {pendingHabitsWithTime.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between p-2.5 bg-stone-50 border border-stone-200/80 rounded-xl text-xs"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="font-mono font-black text-stone-700 bg-white px-2 py-0.5 rounded-lg border border-stone-200 text-[11px]">
                    {h.time}
                  </span>
                  <span className="font-bold text-[#4a3628] truncate">{h.title}</span>
                </div>
                <div>
                  {h.status === 'cumplido' ? (
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      ✓ Cumplido
                    </span>
                  ) : (
                    <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      Pendiente
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Test Button & Close Action */}
        <div className="flex gap-2">
          <button
            onClick={handleRunTest}
            disabled={testing}
            className="flex-1 py-3 bg-[#eafcff] hover:bg-[#cbf1fb] text-[#0a5c6e] font-black rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer border border-[#cbf1fb]"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{testing ? 'Probando...' : 'Probar Notificación'}</span>
          </button>

          <button
            onClick={onClose}
            className="flex-1 py-3 bg-[#f39c12] hover:bg-[#e08e0b] text-white font-black rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Guardar y Cerrar</span>
          </button>
        </div>
      </div>
    </div>
  );
};
