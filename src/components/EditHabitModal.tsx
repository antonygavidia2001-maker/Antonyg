import React, { useState, useEffect } from 'react';
import { X, Trash2, Check, Clock, Tag } from 'lucide-react';
import { Habit, HabitCategory } from '../types';

interface EditHabitModalProps {
  isOpen: boolean;
  habit: Habit | null;
  onClose: () => void;
  onSave: (updated: { id: string; title: string; desc: string; time: string; category: HabitCategory }) => void;
  onDelete: (id: string) => void;
}

export const EditHabitModal: React.FC<EditHabitModalProps> = ({
  isOpen,
  habit,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [time, setTime] = useState('09:00');
  const [category, setCategory] = useState<HabitCategory>('salud');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (habit) {
      setTitle(habit.title);
      setDesc(habit.desc);
      setTime(habit.time || '09:00');
      setCategory(habit.category || 'salud');
      setConfirmDelete(false);
    }
  }, [habit, isOpen]);

  if (!isOpen || !habit) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: habit.id,
      title: title.trim().toUpperCase(),
      desc: desc.trim(),
      time,
      category,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[32px] p-6 w-full max-w-md relative shadow-2xl my-auto animate-in fade-in zoom-in-95 duration-200">
        <button
          id="close-edit-habit-btn"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-extrabold text-[#4a3628] mb-1">Editar hábito</h3>
        <p className="text-xs text-stone-500 font-medium mb-4">Modifica los detalles de tu meta diaria</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3628] mb-1.5">
              Título
            </label>
            <input
              id="edit-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-[#4a3628] font-bold focus:outline-none focus:ring-2 focus:ring-[#f39c12] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3628] mb-1.5">
              Descripción
            </label>
            <textarea
              id="edit-desc-input"
              rows={2}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-[#4a3628] font-medium focus:outline-none focus:ring-2 focus:ring-[#f39c12] text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3628] mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-500" /> Hora de alarma
              </label>
              <input
                id="edit-time-input"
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
                id="edit-category-select"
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

          <div className="pt-2 flex gap-2">
            <button
              type="submit"
              id="save-edit-habit-btn"
              className="flex-1 bg-[#f39c12] hover:bg-[#e08e0b] text-white font-extrabold text-sm py-3.5 rounded-full shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
            >
              <Check className="w-4 h-4" /> Guardar cambios
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                id="delete-habit-trigger-btn"
                onClick={() => setConfirmDelete(true)}
                className="p-3.5 rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                title="Eliminar hábito"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                id="confirm-delete-habit-btn"
                onClick={() => {
                  onDelete(habit.id);
                  onClose();
                }}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-3.5 rounded-full font-bold text-xs flex items-center gap-1 transition-all"
              >
                ¿Seguro? Eliminar
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
