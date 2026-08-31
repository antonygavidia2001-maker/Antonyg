import { Habit, Trophy, UserStats } from '../types';

export const STORAGE_KEY_HABITS = 'domingo_habits_v1';
export const STORAGE_KEY_STATS = 'domingo_stats_v1';
export const STORAGE_KEY_TROPHIES = 'domingo_trophies_v1';
export const STORAGE_KEY_ONBOARDING = 'domingo_onboarding_done';

export const getTodayDateString = (offsetDays = 0): string => {
  const d = new Date();
  if (offsetDays !== 0) {
    d.setDate(d.getDate() + offsetDays);
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-1',
    title: 'BEBER AGUA',
    desc: 'TOMAR 6 VASOS DE AGUA AL DÍA',
    time: '11:00',
    category: 'salud',
    frequency: 'daily',
    streak: 3,
    bestStreak: 5,
    status: 'cumplido',
    photo: null,
    history: {
      [getTodayDateString(-2)]: { status: 'cumplido' },
      [getTodayDateString(-1)]: { status: 'cumplido' },
      [getTodayDateString(0)]: { status: 'cumplido' },
    },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-2',
    title: 'PASEO CON DOMINGO',
    desc: 'CAMINAR 20 MINUTOS AL AIRE LIBRE',
    time: '17:30',
    category: 'actividad',
    frequency: 'daily',
    streak: 2,
    bestStreak: 4,
    status: 'pendiente',
    photo: null,
    history: {
      [getTodayDateString(-1)]: { status: 'cumplido' },
      [getTodayDateString(0)]: { status: 'pendiente' },
    },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-3',
    title: 'LECTURA NOCTURNA',
    desc: 'LEER AL MENOS 10 PÁGINAS',
    time: '21:30',
    category: 'mente',
    frequency: 'daily',
    streak: 1,
    bestStreak: 2,
    status: 'pendiente',
    photo: null,
    history: {
      [getTodayDateString(0)]: { status: 'pendiente' },
    },
    createdAt: new Date().toISOString(),
  },
];

export const INITIAL_TROPHIES: Trophy[] = [
  {
    id: 'first-step',
    title: 'Primer Pasito',
    description: 'Completa tu primer hábito con Domingo',
    iconName: 'paw',
    unlocked: true,
    progress: 1,
    maxProgress: 1,
  },
  {
    id: 'first-photo',
    title: 'Prueba de Vida',
    description: 'Sube tu primera foto como evidencia',
    iconName: 'camera',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'streak-3',
    title: 'Buen Chico',
    description: 'Consigue una racha de 3 días seguidos',
    iconName: 'flame',
    unlocked: true,
    progress: 3,
    maxProgress: 3,
  },
  {
    id: 'streak-7',
    title: 'Semana Imparable',
    description: 'Mantén una racha de 7 días',
    iconName: 'trophy',
    unlocked: false,
    progress: 3,
    maxProgress: 7,
  },
  {
    id: 'master-bones',
    title: 'Caja de Huesitos',
    description: 'Acumula 50 huesos por tus logros',
    iconName: 'bone',
    unlocked: false,
    progress: 25,
    maxProgress: 50,
  },
  {
    id: 'perfect-day',
    title: 'Día Perfecto',
    description: 'Completa todos tus hábitos de un día',
    iconName: 'sparkles',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
];

export const getStoredHabits = (): Habit[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_HABITS);
    if (!data) return INITIAL_HABITS;
    const parsed = JSON.parse(data);
    const today = getTodayDateString();
    
    // Ensure current day's status is aligned with history
    return parsed.map((h: Habit) => {
      const todayRecord = h.history?.[today];
      return {
        ...h,
        status: todayRecord ? todayRecord.status : (h.status || 'pendiente'),
        photo: todayRecord?.photo || h.photo || null,
        photoTimestamp: todayRecord?.timestamp || h.photoTimestamp,
      };
    });
  } catch (e) {
    console.error('Error loading habits', e);
    return INITIAL_HABITS;
  }
};

export const saveHabits = (habits: Habit[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY_HABITS, JSON.stringify(habits));
  } catch (e) {
    console.error('Error saving habits', e);
  }
};

export const getStoredTrophies = (): Trophy[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_TROPHIES);
    if (!data) return INITIAL_TROPHIES;
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_TROPHIES;
  }
};

export const saveTrophies = (trophies: Trophy[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY_TROPHIES, JSON.stringify(trophies));
  } catch (e) {
    console.error('Error saving trophies', e);
  }
};

export const calculateStats = (habits: Habit[]): UserStats => {
  const today = getTodayDateString();
  let completedTodayCount = 0;
  let totalCompletedCount = 0;
  let maxCurrentStreak = 0;
  let maxBestStreak = 0;

  habits.forEach((h) => {
    if (h.status === 'cumplido' || h.history?.[today]?.status === 'cumplido') {
      completedTodayCount++;
    }
    if (h.history) {
      Object.values(h.history).forEach((rec) => {
        if (rec.status === 'cumplido') totalCompletedCount++;
      });
    }
    if (h.streak > maxCurrentStreak) maxCurrentStreak = h.streak;
    if (h.bestStreak > maxBestStreak) maxBestStreak = h.bestStreak;
  });

  // Calculate bones: 5 bones per completed habit + 10 bones per photo proof
  let bones = 15; // starting gift
  habits.forEach((h) => {
    if (h.history) {
      Object.values(h.history).forEach((rec) => {
        if (rec.status === 'cumplido') bones += 5;
        if (rec.photo) bones += 10;
      });
    }
  });

  return {
    bones,
    completedTodayCount,
    totalCompletedCount,
    currentStreak: maxCurrentStreak || 1,
    bestStreak: Math.max(maxBestStreak, maxCurrentStreak, 3),
  };
};

export const getDomingoMessage = (completionPercentage: number, completedCount: number, totalCount: number): { text: string; mood: 'happy' | 'sitting' | 'excited' } => {
  if (totalCount === 0) {
    return {
      text: '¡Añade tu primer hábito con el botón Nuevo y empezaremos juntos! 🐾',
      mood: 'sitting',
    };
  }

  if (completionPercentage === 100) {
    return {
      text: '¡GUAUUU! 🎉 ¡Completaste todos tus hábitos de hoy! Eres el mejor humano del mundo.',
      mood: 'excited',
    };
  }

  if (completionPercentage >= 50) {
    return {
      text: `¡Vamos por buen camino! Llevas ${completedCount} de ${totalCount}. ¡No aflojes la correa! 🦴`,
      mood: 'happy',
    };
  }

  if (completedCount > 0) {
    return {
      text: '¡Buen comienzo! Recuerda subir tu foto como prueba de vida. 📸',
      mood: 'sitting',
    };
  }

  return {
    text: '¡Buenos días! Domingo está listo para acompañarte hoy. ¿Empezamos con el primer hábito? 🐕',
    mood: 'sitting',
  };
};

export const compressImage = (file: File, maxWidth = 800, quality = 0.75): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const elem = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        elem.width = width;
        elem.height = height;
        const ctx = elem.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(elem.toDataURL('image/jpeg', quality));
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};
