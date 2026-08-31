import React, { useState, useEffect, useRef } from 'react';
import { Habit, HabitCategory, HabitStatus, Trophy, AuthUser } from './types';
import {
  getStoredHabits,
  saveHabits,
  getStoredTrophies,
  saveTrophies,
  calculateStats,
  getTodayDateString,
  STORAGE_KEY_ONBOARDING,
} from './utils/storage';
import { Onboarding } from './components/Onboarding';
import { HomeTab } from './components/HomeTab';
import { CalendarTab } from './components/CalendarTab';
import { ChatTab } from './components/ChatTab';
import { TrophiesTab } from './components/TrophiesTab';
import { Navbar, AppView } from './components/Navbar';
import { AddHabitModal } from './components/AddHabitModal';
import { EditHabitModal } from './components/EditHabitModal';
import { CameraProofModal } from './components/CameraProofModal';
import AppAuthSystem, { STORAGE_KEY_AUTH, ADMIN_EMAIL } from './components/AppAuthSystem';
import { NotificationToast } from './components/NotificationToast';
import { NotificationSettingsModal } from './components/NotificationSettingsModal';
import { PremiumPaymentModal } from './components/PremiumPaymentModal';
import { FloatingDogWidget } from './components/FloatingDogWidget';
import {
  NotificationSettings,
  getNotificationSettings,
  saveNotificationSettings,
  playReminderChime,
  sendBrowserNotification,
  getNotifiedHabitsToday,
  markHabitAsNotifiedToday,
} from './utils/notifications';
import confetti from 'canvas-confetti';

const STORAGE_KEY_PREMIUM = 'domingo_is_premium';

export default function HabitApp() {
  const [currentView, setCurrentView] = useState<AppView>(() => {
    const onboardingDone = localStorage.getItem(STORAGE_KEY_ONBOARDING);
    return onboardingDone === 'true' ? 'home' : 'onboarding';
  });

  const [habits, setHabits] = useState<Habit[]>(() => getStoredHabits());
  const [trophies, setTrophies] = useState<Trophy[]>(() => getStoredTrophies());

  // User Authentication State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AUTH);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure admin role if email matches ADMIN_EMAIL
        if (parsed.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          return { ...parsed, role: 'admin' };
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  // VIP / Premium State & Focus Mode
  const [isPremium, setIsPremium] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREMIUM);
    return saved === 'true';
  });
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [focusModeActive, setFocusModeActive] = useState<boolean>(false);

  // Local Notifications State
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() =>
    getNotificationSettings()
  );
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [activeNotificationHabit, setActiveNotificationHabit] = useState<Habit | null>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeCameraFor, setActiveCameraFor] = useState<Habit | null>(null);
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Sync to localStorage
  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveTrophies(trophies);
  }, [trophies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREMIUM, isPremium ? 'true' : 'false');
  }, [isPremium]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    }
  }, [currentUser]);

  const handleToggleAdminPremium = () => {
    setIsPremium((prev) => !prev);
  };

  // Periodic Local Habit Reminders Checker (every 10s)
  useEffect(() => {
    if (!notificationSettings.enabled) return;

    const checkHabitReminders = () => {
      const now = new Date();
      const currentHH = String(now.getHours()).padStart(2, '0');
      const currentMM = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentHH}:${currentMM}`;
      const todayStr = getTodayDateString();

      const notifiedMap = getNotifiedHabitsToday(todayStr);

      // Find any pending habit whose time equals now and hasn't notified yet today
      const dueHabits = habits.filter((h) => {
        if (h.status === 'cumplido') return false; // Already done
        if (!h.time) return false;
        if (notifiedMap[h.id]) return false; // Already notified today
        return h.time === currentTimeStr;
      });

      if (dueHabits.length > 0) {
        const targetHabit = dueHabits[0];

        // Mark as notified today
        markHabitAsNotifiedToday(todayStr, targetHabit.id);

        // 1. Play sound chime if sound enabled
        if (notificationSettings.soundEnabled) {
          playReminderChime();
        }

        // 2. Fire browser notification
        sendBrowserNotification(`🐾 ¡Es hora de: ${targetHabit.title}!`, {
          body: targetHabit.desc || `Domingo te recuerda completar tu hábito de las ${targetHabit.time}.`,
          tag: `habit-${targetHabit.id}`,
        });

        // 3. Show in-app interactive banner
        setActiveNotificationHabit(targetHabit);
      }
    };

    // Run immediate check and then every 10 seconds
    checkHabitReminders();
    const interval = setInterval(checkHabitReminders, 10000);

    return () => clearInterval(interval);
  }, [habits, notificationSettings]);

  const handleLoginUser = (user: AuthUser) => {
    setCurrentUser(user);
  };

  const handleLogoutUser = () => {
    setCurrentUser(null);
    if (currentView === 'auth') {
      setCurrentView('home');
    }
  };

  const handleTriggerTestReminder = (habitTitle?: string) => {
    const fallbackHabit = habits[0] || {
      id: 'demo-test',
      title: habitTitle || 'BEBER AGUA',
      desc: 'Tomar al menos 6 vasos de agua fresca al día',
      time: '11:00',
      category: 'salud',
      frequency: 'daily',
      streak: 2,
      bestStreak: 4,
      status: 'pendiente',
      photo: null,
      history: {},
      createdAt: new Date().toISOString(),
    };
    setActiveNotificationHabit(fallbackHabit);
  };

  const handleDismissNotification = () => {
    setActiveNotificationHabit(null);
  };

  const handleCompleteFromNotification = (habit: Habit) => {
    handleUpdateHabitStatus(habit.id, 'cumplido');
    setActiveNotificationHabit(null);
  };

  const handleTakePhotoFromNotification = (habit: Habit) => {
    setActiveNotificationHabit(null);
    setActiveCameraFor(habit);
  };

  const stats = calculateStats(habits);

  const handleStartApp = () => {
    localStorage.setItem(STORAGE_KEY_ONBOARDING, 'true');
    setCurrentView('home');
  };

  const handleUpdateHabitStatus = (id: string, newStatus: HabitStatus) => {
    const today = getTodayDateString();

    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          const wasCompleted = h.status === 'cumplido';
          const isNowCompleted = newStatus === 'cumplido';
          let newStreak = h.streak;

          if (isNowCompleted && !wasCompleted) {
            newStreak = h.streak + 1;
            // Confetti celebration
            try {
              confetti({
                particleCount: 35,
                spread: 50,
                origin: { y: 0.7 },
                colors: ['#4cd964', '#ffd984', '#f39c12'],
              });
            } catch (e) {
              // ignore
            }
          } else if (newStatus === 'no' && wasCompleted) {
            newStreak = Math.max(0, h.streak - 1);
          }

          const currentHistory = h.history || {};
          const existingDayRecord = currentHistory[today] || {};

          return {
            ...h,
            status: newStatus,
            streak: newStreak,
            bestStreak: Math.max(h.bestStreak || 0, newStreak),
            history: {
              ...currentHistory,
              [today]: {
                ...existingDayRecord,
                status: newStatus,
                photo: existingDayRecord.photo || h.photo || null,
              },
            },
          };
        }
        return h;
      })
    );

    // Update trophies progress
    updateTrophies();
  };

  const handleConfirmProofPhoto = (photoDataUrl: string) => {
    if (!activeCameraFor) return;
    const today = getTodayDateString();

    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === activeCameraFor.id) {
          const currentHistory = h.history || {};
          const existingDayRecord = currentHistory[today] || {};
          const newStreak = h.status === 'cumplido' ? h.streak : h.streak + 1;

          return {
            ...h,
            status: 'cumplido',
            photo: photoDataUrl,
            photoTimestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            streak: newStreak,
            bestStreak: Math.max(h.bestStreak || 0, newStreak),
            history: {
              ...currentHistory,
              [today]: {
                ...existingDayRecord,
                status: 'cumplido',
                photo: photoDataUrl,
                timestamp: new Date().toISOString(),
              },
            },
          };
        }
        return h;
      })
    );

    // Unlock photo trophy
    setTrophies((prev) =>
      prev.map((t) => {
        if (t.id === 'first-photo') {
          return { ...t, unlocked: true, progress: 1 };
        }
        return t;
      })
    );

    setActiveCameraFor(null);
  };

  const handleAddNewHabit = (data: {
    title: string;
    desc: string;
    time: string;
    category: HabitCategory;
    frequency: 'daily' | 'weekdays' | 'weekends';
  }) => {
    const today = getTodayDateString();
    const newHabit: Habit = {
      id: `habit-${Date.now()}`,
      title: data.title,
      desc: data.desc,
      time: data.time,
      category: data.category,
      frequency: data.frequency,
      streak: 0,
      bestStreak: 0,
      status: 'pendiente',
      photo: null,
      history: {
        [today]: { status: 'pendiente' },
      },
      createdAt: new Date().toISOString(),
    };

    setHabits((prev) => [newHabit, ...prev]);
  };

  const handleSaveEditHabit = (data: {
    id: string;
    title: string;
    desc: string;
    time: string;
    category: HabitCategory;
  }) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === data.id
          ? {
              ...h,
              title: data.title,
              desc: data.desc,
              time: data.time,
              category: data.category,
            }
          : h
      )
    );
  };

  const handleDeleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const updateTrophies = () => {
    const today = getTodayDateString();
    const completedToday = habits.filter((h) => h.status === 'cumplido').length;
    const allDone = completedToday === habits.length && habits.length > 0;

    setTrophies((prev) =>
      prev.map((t) => {
        if (t.id === 'first-step' && stats.totalCompletedCount >= 1) {
          return { ...t, unlocked: true, progress: 1 };
        }
        if (t.id === 'perfect-day' && allDone) {
          return { ...t, unlocked: true, progress: 1 };
        }
        if (t.id === 'master-bones') {
          return {
            ...t,
            progress: Math.min(50, stats.bones),
            unlocked: stats.bones >= 50,
          };
        }
        if (t.id === 'streak-7') {
          return {
            ...t,
            progress: Math.min(7, stats.currentStreak),
            unlocked: stats.currentStreak >= 7,
          };
        }
        return t;
      })
    );
  };

  return (
    <div className="font-sans antialiased text-[#4a3628] bg-stone-200 min-h-screen flex justify-center selection:bg-[#ffd984]">
      {/* Mobile-Frame Container */}
      <div className="w-full max-w-md bg-white min-h-screen relative shadow-2xl overflow-x-hidden flex flex-col">
        {currentView === 'onboarding' && <Onboarding onStart={handleStartApp} />}

        {currentView === 'home' && (
          <HomeTab
            habits={habits}
            stats={stats}
            currentUser={currentUser}
            notificationsEnabled={notificationSettings.enabled}
            isPremium={isPremium}
            focusModeActive={focusModeActive}
            setFocusModeActive={setFocusModeActive}
            onUpdateHabitStatus={handleUpdateHabitStatus}
            onOpenAddHabit={() => setIsAddingHabit(true)}
            onOpenEditHabit={(h) => setEditingHabit(h)}
            onOpenProofModal={(h) => setActiveCameraFor(h)}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenNotifications={() => setIsNotificationModalOpen(true)}
            onOpenPremiumModal={() => setShowPaymentModal(true)}
            onToggleAdminPremium={handleToggleAdminPremium}
            onOpenQuickTimer={() => {
              const pendingHabit = habits.find((h) => h.status !== 'cumplido') || habits[0];
              if (pendingHabit) {
                setActiveCameraFor(pendingHabit);
              } else if (habits.length > 0) {
                setActiveCameraFor(habits[0]);
              } else {
                setIsAddingHabit(true);
              }
            }}
          />
        )}

        {currentView === 'calendar' && <CalendarTab habits={habits} />}

        {currentView === 'chat' && (
          <ChatTab
            habits={habits}
            stats={stats}
            currentUser={currentUser}
            isPremium={isPremium}
            onOpenPremiumModal={() => setShowPaymentModal(true)}
          />
        )}

        {currentView === 'trophies' && <TrophiesTab trophies={trophies} stats={stats} />}

        {currentView === 'auth' && (
          <div className="min-h-screen bg-stone-100 p-4 pb-28 flex items-center justify-center">
            <AppAuthSystem
              currentUser={currentUser}
              onLogin={handleLoginUser}
              onLogout={handleLogoutUser}
              habits={habits}
              stats={stats}
            />
          </div>
        )}

        {/* Global Bottom Navigation */}
        {currentView !== 'onboarding' && (
          <Navbar 
            currentView={currentView} 
            onChangeView={(v) => setCurrentView(v)} 
            currentUser={currentUser}
          />
        )}

        {/* Auth Modal when opened from top bar */}
        {isAuthModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[110] flex items-center justify-center p-4 overflow-y-auto">
            <AppAuthSystem
              currentUser={currentUser}
              onLogin={(usr) => {
                handleLoginUser(usr);
                setIsAuthModalOpen(false);
              }}
              onLogout={() => {
                handleLogoutUser();
                setIsAuthModalOpen(false);
              }}
              onClose={() => setIsAuthModalOpen(false)}
              habits={habits}
              stats={stats}
            />
          </div>
        )}


        {/* Active Local Notification Toast Alert */}
        {activeNotificationHabit && (
          <NotificationToast
            habit={activeNotificationHabit}
            onComplete={handleCompleteFromNotification}
            onTakePhoto={handleTakePhotoFromNotification}
            onDismiss={handleDismissNotification}
          />
        )}

        {/* Notification Settings Modal */}
        <NotificationSettingsModal
          isOpen={isNotificationModalOpen}
          onClose={() => setIsNotificationModalOpen(false)}
          settings={notificationSettings}
          onUpdateSettings={(newSettings) => setNotificationSettings(newSettings)}
          habits={habits}
          onTriggerTestNotification={handleTriggerTestReminder}
        />

        {/* Add Habit Modal */}
        <AddHabitModal
          isOpen={isAddingHabit}
          onClose={() => setIsAddingHabit(false)}
          onAdd={handleAddNewHabit}
        />

        {/* Edit Habit Modal */}
        <EditHabitModal
          isOpen={!!editingHabit}
          habit={editingHabit}
          onClose={() => setEditingHabit(null)}
          onSave={handleSaveEditHabit}
          onDelete={handleDeleteHabit}
        />

        {/* Floating Dog Pomodoro Widget (VIP) */}
        {isPremium && (
          <FloatingDogWidget
            focusModeActive={focusModeActive}
            setFocusModeActive={setFocusModeActive}
          />
        )}

        {/* Premium VIP Payment / Upgrade Modal */}
        {showPaymentModal && (
          <PremiumPaymentModal
            onClose={() => setShowPaymentModal(false)}
            onSuccess={() => {
              setIsPremium(true);
              setShowPaymentModal(false);
            }}
            isAdmin={currentUser?.role === 'admin' || currentUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()}
            currentUser={currentUser}
            onOpenChatWithAdmin={() => setCurrentView('chat')}
          />
        )}

        {/* Camera / Photo Proof of Life Modal */}
        <CameraProofModal
          isOpen={!!activeCameraFor}
          habitTitle={activeCameraFor?.title || ''}
          onClose={() => setActiveCameraFor(null)}
          onConfirmPhoto={handleConfirmProofPhoto}
        />
      </div>
    </div>
  );
}
