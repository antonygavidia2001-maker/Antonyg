import React, { useState } from 'react';
import { Sparkles, Bot, RefreshCw, Lightbulb, TrendingUp, Zap } from 'lucide-react';
import { Habit } from '../types';

interface AIAssistantModuleProps {
  habits?: Habit[];
  streak?: number;
}

export const AIAssistantModule: React.FC<AIAssistantModuleProps> = ({ habits = [], streak = 1 }) => {
  const [advice, setAdvice] = useState(
    '¡Hola! Domingo IA está analizando tu constancia y ritmo biológico...'
  );
  const [loading, setLoading] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<'habits' | 'energy' | 'discipline'>('habits');

  const getAIAdvice = () => {
    setLoading(true);
    setTimeout(() => {
      const tipsByTopic = {
        habits: [
          'Basado en tu ritmo, te conviene agrupar hábitos similares (habit stacking): realiza tu momento de lectura inmediatamente después de beber tu café matutino.',
          'Detecto que tienes mayor constancia en las mañanas. Ajustemos las alarmas prioritarias antes de las 9:00 AM para asegurar tu racha.',
          '¡Excelente progreso! Para evitar la fatiga mental, reduce a micro-sesiones de 10 minutos los hábitos de alta demanda cognitiva.',
          'Si un hábito te cuesta más de 3 días seguidos, Domingo sugiere reducir la fricción inicial a solo 2 minutos.',
        ],
        energy: [
          'Tu pico de energía detectado es entre las 10:00 AM y 12:00 PM. Aprovecha esa ventana para tu hábito principal.',
          'Hidratación clave: Beber 300ml de agua al despertar activa tu metabolismo y reduce la procrastinación en un 24%.',
          'Toma micro-pausas activas de 2 minutos estirando el cuerpo tras 45 minutos de concentración.',
        ],
        discipline: [
          'La regla de nunca fallar dos días seguidos: Si hoy no pudiste hacer la versión completa de tu hábito, haz una mini versión de 1 minuto.',
          'Tu racha actual de ' + streak + ' días está en zona de consolidación neuronal. ¡No bajes la guardia!',
          'Recompénsate: Dale un huesito 🦴 a Domingo cada vez que completes tu hábito más difícil.',
        ],
      };

      const pool = tipsByTopic[selectedTopic];
      setAdvice(pool[Math.floor(Math.random() * pool.length)]);
      setLoading(false);
    }, 800);
  };

  return (
    <section className="bg-gradient-to-br from-amber-50 via-orange-50/60 to-amber-100/40 border border-amber-200/90 p-5 rounded-[28px] shadow-sm relative overflow-hidden text-left">
      <div className="absolute top-0 right-0 w-24 h-24 bg-amber-300/20 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-black text-[#4a3628] text-sm flex items-center gap-1.5">
              Asesoría de Hábitos IA <span className="bg-amber-400 text-[#4a3628] text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">VIP</span>
            </h3>
            <p className="text-[10px] text-amber-800/80 font-bold">Coaching inteligente adaptativo por Domingo</p>
          </div>
        </div>

        {/* Topic Pills */}
        <div className="flex gap-1 bg-white/70 p-1 rounded-xl border border-amber-200/60">
          <button
            onClick={() => setSelectedTopic('habits')}
            className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all ${
              selectedTopic === 'habits' ? 'bg-[#f39c12] text-white shadow-xs' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Hábitos
          </button>
          <button
            onClick={() => setSelectedTopic('energy')}
            className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all ${
              selectedTopic === 'energy' ? 'bg-[#f39c12] text-white shadow-xs' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Energía
          </button>
          <button
            onClick={() => setSelectedTopic('discipline')}
            className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all ${
              selectedTopic === 'discipline' ? 'bg-[#f39c12] text-white shadow-xs' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Mente
          </button>
        </div>
      </div>

      <div className="bg-white/85 backdrop-blur-sm p-3.5 rounded-2xl border border-amber-200/60 mb-3 shadow-2xs">
        <p className="text-xs text-stone-700 leading-relaxed font-medium">
          {loading ? (
            <span className="flex items-center gap-2 text-amber-700 font-bold animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Domingo IA generando estrategia personalizada...
            </span>
          ) : (
            advice
          )}
        </p>
      </div>

      <button
        onClick={getAIAdvice}
        disabled={loading}
        className="w-full bg-[#4a3628] hover:bg-[#34251c] active:scale-[0.98] text-white text-xs font-black py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
      >
        <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
        <span>Obtener Recomendación en Tiempo Real</span>
      </button>
    </section>
  );
};
