import React from 'react';
import { Bell, Check, Camera, X, Clock, Sparkles } from 'lucide-react';
import { Habit } from '../types';

interface NotificationToastProps {
  habit: Habit;
  onComplete: (habit: Habit) => void;
  onTakePhoto: (habit: Habit) => void;
  onDismiss: () => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  habit,
  onComplete,
  onTakePhoto,
  onDismiss,
}) => {
  return (
    <div className="fixed top-4 left-4 right-4 max-w-md mx-auto z-[150] animate-in fade-in slide-in-from-top-6 duration-300">
      <div className="bg-stone-900/95 backdrop-blur-md text-white rounded-[28px] p-4 shadow-2xl border-2 border-[#ffd984]/30 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#f39c12] text-white flex items-center justify-center shadow-md animate-bounce">
              <Bell className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#ffd984] bg-white/10 px-2 py-0.5 rounded-full">
                  Recordatorio de Domingo 🐾
                </span>
                <span className="text-[10px] text-stone-400 font-mono flex items-center gap-0.5">
                  <Clock className="w-3 h-3" /> {habit.time}
                </span>
              </div>
              <h4 className="font-black text-sm text-white mt-0.5 leading-tight">
                ¡Es hora de: {habit.title}!
              </h4>
            </div>
          </div>

          <button
            onClick={onDismiss}
            className="p-1.5 text-stone-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            aria-label="Cerrar notificación"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Habit Description */}
        <p className="text-xs text-stone-300 font-medium pl-1 line-clamp-1">
          {habit.desc || 'No dejes pasar tu racha de hoy con Domingo'}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => onTakePhoto(habit)}
            className="flex-1 bg-[#f39c12] hover:bg-[#e08e0b] text-white font-black py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-transform active:scale-95 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Foto de Vida (+10 🦴)</span>
          </button>

          <button
            onClick={() => onComplete(habit)}
            className="bg-[#4cd964] hover:bg-[#3ec455] text-white font-black py-2.5 px-3.5 rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm transition-transform active:scale-95 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Listo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
