export type HabitStatus = 'cumplido' | 'no' | 'pendiente';

export type HabitCategory = 'salud' | 'mente' | 'productividad' | 'actividad' | 'mascota' | 'social';

export interface Habit {
  id: string;
  title: string;
  desc: string;
  time?: string;
  category?: HabitCategory;
  frequency?: 'daily' | 'weekdays' | 'weekends';
  streak: number;
  bestStreak: number;
  status: HabitStatus; // Today's status
  photo: string | null; // Today's proof of life photo (data URL)
  photoTimestamp?: string;
  history: Record<string, { status: HabitStatus; photo?: string | null; timestamp?: string }>; // YYYY-MM-DD -> status & photo
  createdAt: string;
}

export interface Trophy {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
}

export interface ChatMessage {
  id: string;
  sender: 'domingo' | 'user' | 'admin';
  text: string;
  timestamp: string;
  quickReplies?: string[];
}

export interface DirectMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'admin' | 'user';
  text: string;
  timestamp: string;
  isVIPRequest?: boolean;
}

export interface UserConversation {
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  isPremium?: boolean;
  unreadAdminCount?: number;
  unreadUserCount?: number;
  lastUpdated: string;
  messages: DirectMessage[];
}

export interface UserStats {
  bones: number; // Pet treats / rewards
  completedTodayCount: number;
  totalCompletedCount: number;
  currentStreak: number;
  bestStreak: number;
}

export interface AuthUser {
  id?: string;
  email: string;
  name?: string;
  role: 'admin' | 'user';
  avatar?: string;
  isPremium?: boolean;
  createdAt?: string;
}
