// Notification service with Web Notifications API + Web Audio chime + In-App reminders

export interface NotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  permission: NotificationPermission | 'unsupported';
  remindMinutesBefore: number; // 0 = at exact time, 5 = 5 min before
  lastNotifiedDate: string; // YYYY-MM-DD
}

export const NOTIFICATION_SETTINGS_KEY = 'domingo_notifications_settings_v1';
export const NOTIFIED_HABITS_KEY = 'domingo_notified_habits_v1';

export const getNotificationSettings = (): NotificationSettings => {
  try {
    const saved = localStorage.getItem(NOTIFICATION_SETTINGS_KEY);
    const hasNotification = typeof window !== 'undefined' && 'Notification' in window;
    const defaultPermission: NotificationPermission | 'unsupported' = hasNotification 
      ? Notification.permission 
      : 'unsupported';

    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        permission: defaultPermission,
      };
    }

    return {
      enabled: true,
      soundEnabled: true,
      permission: defaultPermission,
      remindMinutesBefore: 0,
      lastNotifiedDate: new Date().toISOString().split('T')[0],
    };
  } catch {
    return {
      enabled: true,
      soundEnabled: true,
      permission: 'default',
      remindMinutesBefore: 0,
      lastNotifiedDate: new Date().toISOString().split('T')[0],
    };
  }
};

export const saveNotificationSettings = (settings: NotificationSettings) => {
  try {
    localStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Error saving notification settings', e);
  }
};

export const requestNotificationPermission = async (): Promise<NotificationPermission | 'unsupported'> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  try {
    const permission = await Notification.requestPermission();
    const settings = getNotificationSettings();
    saveNotificationSettings({
      ...settings,
      permission,
      enabled: permission === 'granted',
    });
    return permission;
  } catch (error) {
    console.warn('Error requesting notification permission', error);
    return 'default';
  }
};

// Friendly synthesizer chime using Web Audio API for cross-device sound feedback
export const playReminderChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    
    // Notes: C5 -> G5 -> C6 happy bell chime
    const notes = [523.25, 659.25, 783.99, 1046.50];
    const now = ctx.currentTime;

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.12);

      gain.gain.setValueAtTime(0.18, now + index * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.12 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + index * 0.12);
      osc.stop(now + index * 0.12 + 0.4);
    });
  } catch {
    // ignore audio block
  }
};

// Send browser level notification
export const sendBrowserNotification = (title: string, options: { body: string; tag?: string; icon?: string }) => {
  if (typeof window === 'undefined' || !('Notification' in window)) return null;

  if (Notification.permission === 'granted') {
    try {
      const notification = new Notification(title, {
        body: options.body,
        icon: options.icon || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=128&auto=format&fit=crop&q=80',
        tag: options.tag || 'domingo-reminder',
        badge: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=64&auto=format&fit=crop&q=80',
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      return notification;
    } catch (e) {
      console.warn('Browser notification error', e);
      return null;
    }
  }
  return null;
};

// Check if a habit has already been reminded today for a specific time
export const getNotifiedHabitsToday = (todayStr: string): Record<string, boolean> => {
  try {
    const raw = localStorage.getItem(NOTIFIED_HABITS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed.date === todayStr && parsed.habits) {
      return parsed.habits;
    }
    return {};
  } catch {
    return {};
  }
};

export const markHabitAsNotifiedToday = (todayStr: string, habitId: string) => {
  try {
    const current = getNotifiedHabitsToday(todayStr);
    current[habitId] = true;
    localStorage.setItem(NOTIFIED_HABITS_KEY, JSON.stringify({ date: todayStr, habits: current }));
  } catch {
    // ignore
  }
};
