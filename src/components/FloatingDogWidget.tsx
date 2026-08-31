import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, Sparkles, BellOff, Dog, X, Volume2 } from 'lucide-react';
import { DogFaceIcon } from '../icons/DomingoIcons';
import { playReminderChime } from '../utils/notifications';

interface FloatingDogWidgetProps {
  focusModeActive: boolean;
  setFocusModeActive: (active: boolean | ((prev: boolean) => boolean)) => void;
  onTimerFinished?: () => void;
}

export const FloatingDogWidget: React.FC<FloatingDogWidgetProps> = ({
  focusModeActive,
  setFocusModeActive,
  onTimerFinished,
}) => {
  const [timeLeft, setTimeLeft] = useState(1500); // 25 min Pomodoro
  const [timerRunning, setTimerRunning] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [preset, setPreset] = useState<number>(25);

  useEffect(() => {
    let timer: any = null;
    if (timerRunning && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && timerRunning) {
      setTimerRunning(false);
      playReminderChime();
      if (onTimerFinished) onTimerFinished();
    }
    return () => clearInterval(timer);
  }, [timerRunning, timeLeft, onTimerFinished]);

  const toggleTimer = () => {
    if (!timerRunning && !focusModeActive) {
      setFocusModeActive(true); // Activa No Molestar automáticamente
    }
    setTimerRunning(!timerRunning);
  };

  const handleReset = (minutes: number = preset) => {
    setTimerRunning(false);
    setPreset(minutes);
    setTimeLeft(minutes * 60);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 animate-in fade-in slide-in-from-bottom-5 duration-300">
      {isExpanded ? (
        <div className="bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-200 dark:border-stone-800 shadow-2xl rounded-[32px] p-4 w-72 text-left space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-[#f39c12] flex items-center justify-center font-bold">
                🐾
              </div>
              <div>
                <h4 className="text-xs font-black text-stone-800 dark:text-white flex items-center gap-1">
                  Domingo Pomodoro VIP
                </h4>
                <span className="text-[10px] text-amber-600 font-bold">Enfoque asistido</span>
              </div>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="p-1 text-stone-400 hover:text-stone-700 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Time display */}
          <div className="bg-stone-50 dark:bg-stone-800/80 p-3 rounded-2xl text-center border border-stone-200/60 dark:border-stone-700">
            <span className="text-3xl font-black font-mono tracking-tight text-[#4a3628] dark:text-amber-400">
              {formatTime(timeLeft)}
            </span>
            <div className="flex items-center justify-center gap-1 text-[10px] text-stone-500 font-medium mt-0.5">
              <BellOff className="w-3 h-3 text-indigo-500" />
              <span>{focusModeActive ? 'Modo Concentración Activo' : 'Concentración Inactiva'}</span>
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex gap-1.5 justify-center">
            {[10, 25, 45].map((m) => (
              <button
                key={m}
                onClick={() => handleReset(m)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black transition-all ${
                  preset === m
                    ? 'bg-[#f39c12] text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          {/* Control Actions */}
          <div className="flex gap-2">
            <button
              onClick={toggleTimer}
              className={`flex-1 py-2.5 rounded-2xl font-black text-xs flex items-center justify-center gap-1.5 transition-all text-white shadow-sm cursor-pointer ${
                timerRunning
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-stone-900 hover:bg-stone-800 dark:bg-amber-500 dark:hover:bg-amber-600'
              }`}
            >
              {timerRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" /> Pausar
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" /> Iniciar
                </>
              )}
            </button>

            <button
              onClick={() => handleReset()}
              className="p-2.5 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 rounded-2xl hover:bg-stone-200 transition-colors"
              title="Reiniciar"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => setIsExpanded(true)}
          className="bg-white/95 dark:bg-stone-900/95 backdrop-blur border border-stone-200 dark:border-stone-700 shadow-2xl rounded-full p-2 pl-3 flex items-center gap-2.5 cursor-pointer hover:scale-105 transition-transform"
        >
          <div className="relative">
            <div className="w-9 h-9 bg-amber-100 rounded-full flex items-center justify-center text-[#f39c12] text-lg shadow-inner">
              🐕
            </div>
            {timerRunning && (
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full animate-pulse" />
            )}
          </div>

          <div className="flex flex-col text-left">
            <span className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">Domingo VIP</span>
            <div className="flex items-center gap-1 text-stone-800 dark:text-white font-black text-xs">
              <Clock className="w-3 h-3 text-[#f39c12]" />
              <span>{formatTime(timeLeft)}</span>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleTimer();
            }}
            className="p-2 bg-stone-900 dark:bg-amber-500 text-white rounded-full hover:opacity-90 transition-opacity ml-1"
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
};
