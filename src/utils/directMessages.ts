import { DirectMessage, UserConversation, AuthUser } from '../types';

export const ADMIN_EMAIL = 'antonygavidia2001@gmail.com';
export const STORAGE_KEY_CONVERSATIONS = 'domingo_admin_conversations_v1';

const INITIAL_CONVERSATIONS: UserConversation[] = [
  {
    userId: 'maria.salud@gmail.com',
    userName: 'María Gómez',
    userEmail: 'maria.salud@gmail.com',
    userAvatar: '🧘‍♀️',
    isPremium: false,
    unreadAdminCount: 1,
    unreadUserCount: 0,
    lastUpdated: 'Hace 10 min',
    messages: [
      {
        id: 'msg-m-1',
        senderId: 'maria.salud@gmail.com',
        senderName: 'María Gómez',
        senderRole: 'user',
        text: '¡Hola Antony! Quiero activar la suscripción VIP Anual de Domingo para acceder a la asesoría IA y al sensor de cámara. ¿Por qué medio te realizo el pago?',
        timestamp: '10:24 AM',
        isVIPRequest: true,
      },
    ],
  },
  {
    userId: 'carlos.fitness@outlook.com',
    userName: 'Carlos Ruiz',
    userEmail: 'carlos.fitness@outlook.com',
    userAvatar: '🏃‍♂️',
    isPremium: true,
    unreadAdminCount: 0,
    unreadUserCount: 0,
    lastUpdated: 'Ayer',
    messages: [
      {
        id: 'msg-c-1',
        senderId: 'carlos.fitness@outlook.com',
        senderName: 'Carlos Ruiz',
        senderRole: 'user',
        text: 'Hola Administrador, ya te transferí para el plan mensual VIP. ¡Muchas gracias por la app!',
        timestamp: 'Ayer 04:15 PM',
        isVIPRequest: true,
      },
      {
        id: 'msg-c-2',
        senderId: ADMIN_EMAIL,
        senderName: 'Antony Gavidia (Admin)',
        senderRole: 'admin',
        text: '¡Confirmado Carlos! Ya tienes tu cuenta VIP activada con sensor de cámara y widget de Domingo. ¡A seguir con la racha!',
        timestamp: 'Ayer 04:20 PM',
      },
    ],
  },
  {
    userId: 'lucia.mindful@gmail.com',
    userName: 'Lucía Morales',
    userEmail: 'lucia.mindful@gmail.com',
    userAvatar: '🌸',
    isPremium: false,
    unreadAdminCount: 0,
    unreadUserCount: 0,
    lastUpdated: 'Hace 2 días',
    messages: [
      {
        id: 'msg-l-1',
        senderId: 'lucia.mindful@gmail.com',
        senderName: 'Lucía Morales',
        senderRole: 'user',
        text: 'Hola, tengo una consulta sobre cómo registrar los hábitos de meditación los fines de semana.',
        timestamp: 'Hace 2 días',
      },
      {
        id: 'msg-l-2',
        senderId: ADMIN_EMAIL,
        senderName: 'Antony Gavidia (Admin)',
        senderRole: 'admin',
        text: '¡Hola Lucía! Puedes configurar la frecuencia como "Fines de semana" o "Diario" al crear el hábito. ¡Cualquier duda me avisas por aquí!',
        timestamp: 'Hace 2 días',
      },
    ],
  },
];

export function getStoredConversations(): UserConversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONVERSATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CONVERSATIONS, JSON.stringify(INITIAL_CONVERSATIONS));
      return INITIAL_CONVERSATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_CONVERSATIONS;
  }
}

export function saveStoredConversations(conversations: UserConversation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CONVERSATIONS, JSON.stringify(conversations));
    window.dispatchEvent(new CustomEvent('domingo_conversations_updated', { detail: conversations }));
  } catch (err) {
    console.error('Failed to save conversations', err);
  }
}

export function getOrCreateUserConversation(user: { email?: string; name?: string; avatar?: string }): UserConversation {
  const conversations = getStoredConversations();
  const targetEmail = (user.email || 'mi_usuario@habitpet.com').toLowerCase();

  const existing = conversations.find(
    (c) => c.userEmail.toLowerCase() === targetEmail || c.userId.toLowerCase() === targetEmail
  );

  if (existing) {
    return existing;
  }

  const newConv: UserConversation = {
    userId: targetEmail,
    userName: user.name || 'Mi Usuario',
    userEmail: targetEmail,
    userAvatar: user.avatar || '🐾',
    isPremium: false,
    unreadAdminCount: 0,
    unreadUserCount: 0,
    lastUpdated: 'Ahora',
    messages: [
      {
        id: `welcome-${Date.now()}`,
        senderId: ADMIN_EMAIL,
        senderName: 'Antony Gavidia (Admin)',
        senderRole: 'admin',
        text: `¡Hola ${user.name || 'amigo'}! Soy Antony, el creador y administrador de Domingo. Puedes escribirme directamente por aquí para coordinar el pago y activación de tu membresía VIP Premium, resolver cualquier duda o sugerir nuevas funciones.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ],
  };

  const updated = [newConv, ...conversations];
  saveStoredConversations(updated);
  return newConv;
}

export function sendDirectMessage(
  targetUserEmail: string,
  sender: { id: string; name: string; role: 'admin' | 'user' },
  text: string,
  isVIPRequest: boolean = false
): UserConversation {
  const conversations = getStoredConversations();
  const emailLower = targetUserEmail.toLowerCase();

  let targetIndex = conversations.findIndex(
    (c) => c.userEmail.toLowerCase() === emailLower || c.userId.toLowerCase() === emailLower
  );

  let targetConv: UserConversation;

  if (targetIndex === -1) {
    targetConv = {
      userId: emailLower,
      userName: sender.role === 'user' ? sender.name : 'Usuario',
      userEmail: emailLower,
      userAvatar: '🐾',
      isPremium: false,
      unreadAdminCount: sender.role === 'user' ? 1 : 0,
      unreadUserCount: sender.role === 'admin' ? 1 : 0,
      lastUpdated: 'Ahora',
      messages: [],
    };
    conversations.unshift(targetConv);
    targetIndex = 0;
  } else {
    targetConv = { ...conversations[targetIndex] };
  }

  const newMsg: DirectMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    senderId: sender.id,
    senderName: sender.name,
    senderRole: sender.role,
    text: text.trim(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    isVIPRequest,
  };

  targetConv.messages = [...targetConv.messages, newMsg];
  targetConv.lastUpdated = 'Ahora';
  if (sender.role === 'user') {
    targetConv.unreadAdminCount = (targetConv.unreadAdminCount || 0) + 1;
  } else {
    targetConv.unreadUserCount = (targetConv.unreadUserCount || 0) + 1;
  }

  conversations[targetIndex] = targetConv;
  saveStoredConversations(conversations);

  return targetConv;
}

export function toggleUserPremiumStatus(targetUserEmail: string, isPremium: boolean): UserConversation[] {
  const conversations = getStoredConversations();
  const emailLower = targetUserEmail.toLowerCase();

  const updated = conversations.map((conv) => {
    if (conv.userEmail.toLowerCase() === emailLower || conv.userId.toLowerCase() === emailLower) {
      return {
        ...conv,
        isPremium,
        messages: [
          ...conv.messages,
          {
            id: `sys-vip-${Date.now()}`,
            senderId: ADMIN_EMAIL,
            senderName: 'Antony Gavidia (Admin)',
            senderRole: 'admin' as const,
            text: isPremium
              ? '✨ ¡Felicidades! He activado tu membresía VIP Premium en tu cuenta. Ya tienes acceso inmediato a la Asesoría IA, el Sensor de Movimiento por cámara y el Widget Pomodoro de Domingo.'
              : 'Se ha desactivado la membresía VIP para tu cuenta.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      };
    }
    return conv;
  });

  saveStoredConversations(updated);
  return updated;
}
