import React, { useState } from 'react';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
  Check, X, Camera, Sparkles, Image as ImageIcon, Flame
} from 'lucide-react';
import { Habit } from '../types';
import { getTodayDateString } from '../utils/storage';
import { DogFaceIcon, BoneIcon } from '../icons/DomingoIcons';

interface CalendarTabProps {
  habits: Habit[];
}

export const CalendarTab: React.FC<CalendarTabProps> = ({ habits }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(getTodayDateString());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7; // Monday as 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Helper to format date string YYYY-MM-DD
  const formatDateString = (y: number, m: number, d: number) => {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };

  // Calculate day completion status
  const getDayStatus = (dateStr: string) => {
    let completed = 0;
    let total = 0;
    let hasPhoto = false;

    habits.forEach((h) => {
      const record = h.history?.[dateStr];
      if (record) {
        total++;
        if (record.status === 'cumplido') completed++;
        if (record.photo) hasPhoto = true;
      }
    });

    if (total === 0) return { count: 0, total: 0, hasPhoto: false, isAll: false };
    return {
      count: completed,
      total,
      hasPhoto,
      isAll: completed === total && total > 0,
    };
  };

  // Gather photos for all days or selected day
  const selectedDayHabits = habits.map((h) => {
    const record = h.history?.[selectedDateStr];
    return {
      habit: h,
      status: record?.status || (selectedDateStr === getTodayDateString() ? h.status : 'pendiente'),
      photo: record?.photo || (selectedDateStr === getTodayDateString() ? h.photo : null),
    };
  });

  const allPhotos = habits.flatMap((h) => {
    const photos: { habitTitle: string; date: string; photoUrl: string }[] = [];
    if (h.history) {
      Object.entries(h.history).forEach(([date, rec]: [string, { status?: string; photo?: string | null; timestamp?: string }]) => {
        if (rec && rec.photo) {
          photos.push({ habitTitle: h.title, date, photoUrl: rec.photo });
        }
      });
    }
    return photos;
  });

  return (
    <div className="min-h-screen bg-[#eafcff] pb-28">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#eafcff]/90 backdrop-blur-md px-4 pt-4 pb-3 border-b border-[#cbf1fb]/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-[#ffd984] flex items-center justify-center shadow-xs">
              <CalendarIcon className="w-5 h-5 text-[#4a3628]" />
            </div>
            <div>
              <h2 className="font-black text-lg text-[#4a3628] leading-tight">Calendario</h2>
              <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Historial y Evidencias</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-black text-[#0a5c6e] bg-white px-3 py-1 rounded-full border border-[#cbf1fb]">
              {allPhotos.length} fotos guardadas
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 pt-3 space-y-4">
        {/* Month Navigation Card */}
        <div className="bg-white rounded-[32px] p-5 shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-lg text-[#4a3628] capitalize">
              {monthNames[month]} {year}
            </h3>
            <div className="flex items-center gap-1">
              <button
                id="prev-month-btn"
                onClick={prevMonth}
                className="p-2 text-stone-500 hover:text-stone-800 rounded-full hover:bg-stone-100 transition-colors"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                id="next-month-btn"
                onClick={nextMonth}
                className="p-2 text-stone-500 hover:text-stone-800 rounded-full hover:bg-stone-100 transition-colors"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day, idx) => (
              <span key={idx} className="text-[11px] font-black text-stone-400 uppercase">
                {day}
              </span>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayIndex }).map((_, idx) => (
              <div key={`empty-${idx}`} className="aspect-square" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNumber = idx + 1;
              const dateStr = formatDateString(year, month, dayNumber);
              const isSelected = dateStr === selectedDateStr;
              const isToday = dateStr === getTodayDateString();
              const dayStatus = getDayStatus(dateStr);

              return (
                <button
                  key={dayNumber}
                  id={`cal-day-${dateStr}`}
                  onClick={() => setSelectedDateStr(dateStr)}
                  className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#f39c12] text-white shadow-sm scale-105 z-10'
                      : isToday
                      ? 'bg-[#ffd984]/50 text-[#4a3628] border border-[#f39c12]'
                      : 'bg-stone-50 hover:bg-stone-100 text-[#4a3628]'
                  }`}
                >
                  <span>{dayNumber}</span>
                  {/* Status indicator dot / badge */}
                  {dayStatus.count > 0 && (
                    <div className="flex items-center gap-0.5 mt-0.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected
                            ? 'bg-white'
                            : dayStatus.isAll
                            ? 'bg-[#4cd964]'
                            : 'bg-[#f39c12]'
                        }`}
                      />
                      {dayStatus.hasPhoto && (
                        <span className={`text-[8px] ${isSelected ? 'text-white' : 'text-[#0a5c6e]'}`}>📸</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <div className="bg-white rounded-[32px] p-5 shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-3 border-b border-stone-100 pb-2">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-stone-400">Día Seleccionado</span>
              <h4 className="font-black text-base text-[#4a3628]">
                {new Date(selectedDateStr + 'T00:00:00').toLocaleDateString('es-ES', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </h4>
            </div>
            {selectedDateStr === getTodayDateString() && (
              <span className="text-[11px] font-black bg-[#ffd984] text-[#4a3628] px-2.5 py-0.5 rounded-full">
                Hoy
              </span>
            )}
          </div>

          {/* List of habits for this day */}
          <div className="space-y-2.5">
            {selectedDayHabits.map(({ habit, status, photo }) => (
              <div
                key={habit.id}
                className="p-3 rounded-2xl bg-stone-50 flex items-center justify-between border border-stone-100"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                      status === 'cumplido'
                        ? 'bg-[#4cd964] text-white'
                        : status === 'no'
                        ? 'bg-[#ff4757] text-white'
                        : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    {status === 'cumplido' ? <Check className="w-4 h-4 stroke-[3]" /> : status === 'no' ? <X className="w-4 h-4 stroke-[3]" /> : '·'}
                  </div>
                  <div>
                    <h5 className="font-black text-xs text-[#4a3628] uppercase">{habit.title}</h5>
                    <span className="text-[10px] font-bold text-stone-500">{habit.time || 'Cualquier hora'}</span>
                  </div>
                </div>

                {photo && (
                  <img
                    src={photo}
                    alt="Prueba"
                    className="w-10 h-10 object-cover rounded-xl border border-[#cbf1fb] shrink-0"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Photo Proof Album / Scrapbook */}
        {allPhotos.length > 0 && (
          <div className="bg-white rounded-[32px] p-5 shadow-sm border border-stone-100">
            <h4 className="font-black text-base text-[#4a3628] flex items-center gap-2 mb-3">
              <Camera className="w-4 h-4 text-[#f39c12]" />
              <span>Álbum de Pruebas de Vida</span>
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              {allPhotos.map((item, idx) => (
                <div key={idx} className="relative rounded-2xl overflow-hidden aspect-square border border-stone-100 group">
                  <img src={item.photoUrl} alt={item.habitTitle} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-end p-2.5 text-white">
                    <p className="text-[11px] font-black uppercase truncate">{item.habitTitle}</p>
                    <p className="text-[9px] text-stone-300 font-mono">{item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
