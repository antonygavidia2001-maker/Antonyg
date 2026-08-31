import React, { useState } from 'react';
import { X, Sparkles, Clock, Tag, Check } from 'lucide-react';
import { HabitCategory } from '../types';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (habit: {
    title: string;
    desc: string;
    time: string;
    category: HabitCategory;
    frequency: 'daily' | 'weekdays' | 'weekends';
  }) => void;
}

const PRESET_IDEAS = [
  { title: 'BEBER AGUA', desc: 'Tomar al menos 6 vasos de agua fresca al día', category: 'salud' as HabitCategory, time: '10:00' },
  { title: 'PASEO AL AIRE LIBRE', desc: 'Caminar 20 minutos para despejar la mente', category: 'actividad' as HabitCategory, time: '17:00' },
  { title: 'LECTURA 15 MIN', desc: 'Leer un capítulo antes de dormir', category: 'mente' as HabitCategory, time: '21:30' },
  { title: 'ESTIRAMIENTOS', desc: '5 minutos de estiramientos matutinos', category: 'salud' as HabitCategory, time: '08:00' },
  { title: 'SIN PANTALLAS EN LA CAMA', desc: 'Dejar el móvil 30 min antes de dormir', category: 'mente' as HabitCategory, time: '22:30' },
  { title: 'AGRADECIMIENTO', desc: 'Escribir 3 cosas buenas del día', category: 'mente' as HabitCategory, time: '20:00' },
];

export const AddHabitModal: React.FC<AddHabitModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [time, setTime] = useState('09:00');
  const [category, setCategory] = useState<HabitCategory>('salud');
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'weekends'>('daily');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title: title.trim().toUpperCase(),
      desc: desc.trim() || 'Construyendo hábito diario con Domingo',
      time,
      category,
      frequency,
    });

    // Reset
    setTitle('');
    setDesc('');
    setTime('09:00');
    setCategory('salud');
    onClose();
  };

  const applyPreset = (preset: typeof PRESET_IDEAS[0]) => {
    setTitle(preset.title);
    setDesc(preset.desc);
    setCategory(preset.category);
    setTime(preset.time);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[32px] p-6 w-full max-w-md relative shadow-2xl my-auto animate-in fade-in zoom-in-95 duration-200">
        <button
          id="close-add-habit-btn"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <div className="w-9 h-9 rounded-2xl bg-[#ffd984] flex items-center justify-center text-[#4a3628]">
            <Sparkles className="w-5 h-5 text-[#4a3628]" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-[#4a3628]">Nuevo hábito</h3>
            <p className="text-xs text-stone-500 font-medium">Domingo te ayudará a cumplirlo</p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="mt-4 mb-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">Ideas rápidas:</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
            {PRESET_IDEAS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                id={`preset-btn-${idx}`}
                onClick={() => applyPreset(p)}
                className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold bg-[#eafcff] text-[#0a5c6e] hover:bg-[#cbf1fb] transition-colors shrink-0 border border-[#cbf1fb]"
              >
                + {p.title}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3628] mb-1.5">
              Nombre del hábito *
            </label>
            <input
              id="habit-title-input"
              type="text"
              required
              placeholder="Ej: Beber agua, Meditar, Estudiar..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-[#4a3628] placeholder:text-stone-400 font-bold focus:outline-none focus:ring-2 focus:ring-[#f39c12] focus:bg-white text-sm transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3628] mb-1.5">
              Descripción o meta
            </label>
            <textarea
              id="habit-desc-input"
              rows={2}
              placeholder="¿Qué necesitas hacer exactamente para cumplirlo?"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-[#4a3628] placeholder:text-stone-400 font-medium focus:outline-none focus:ring-2 focus:ring-[#f39c12] focus:bg-white text-sm resize-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3628] mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-500" /> Hora de alarma
              </label>
              <input
                id="habit-time-input"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-[#4a3628] font-bold focus:outline-none focus:ring-2 focus:ring-[#f39c12] text-sm"
              />
              <span className="text-[10px] text-amber-700 font-bold flex items-center gap-0.5 mt-1">
                🔔 Aviso automático de Domingo
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3628] mb-1.5 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-stone-500" /> Categoría
              </label>
              <select
                id="habit-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as HabitCategory)}
                className="w-full px-3 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-[#4a3628] font-bold focus:outline-none focus:ring-2 focus:ring-[#f39c12] text-sm"
              >
                <option value="salud">💧 Salud</option>
                <option value="actividad">🏃 Actividad</option>
                <option value="mente">🧠 Mente</option>
                <option value="productividad">⚡ Productividad</option>
                <option value="mascota">🐕 Mascota</option>
                <option value="social">💬 Social</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3628] mb-1.5">
              Frecuencia
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                id="freq-daily"
                onClick={() => setFrequency('daily')}
                className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all ${
                  frequency === 'daily'
                    ? 'bg-[#ffd984] text-[#4a3628] border-[#f39c12] shadow-xs'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                Todos los días
              </button>
              <button
                type="button"
                id="freq-weekdays"
                onClick={() => setFrequency('weekdays')}
                className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all ${
                  frequency === 'weekdays'
                    ? 'bg-[#ffd984] text-[#4a3628] border-[#f39c12] shadow-xs'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                Lunes a Viernes
              </button>
              <button
                type="button"
                id="freq-weekends"
                onClick={() => setFrequency('weekends')}
                className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all ${
                  frequency === 'weekends'
                    ? 'bg-[#ffd984] text-[#4a3628] border-[#f39c12] shadow-xs'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                Fines de semana
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              id="submit-habit-btn"
              className="w-full bg-[#f39c12] hover:bg-[#e08e0b] text-white font-extrabold text-base py-3.5 rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <Check className="w-5 h-5" /> Crear hábito
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
