import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  MessageCircle, 
  Heart, 
  Flame, 
  Shield, 
  User, 
  Crown, 
  CheckCircle2, 
  CreditCard, 
  Zap, 
  ArrowLeft,
  Users,
  Clock,
  Check
} from 'lucide-react';
import { ChatMessage, Habit, UserStats, AuthUser, UserConversation, DirectMessage } from '../types';
import { DogSittingIcon, DogHappyIcon, DogFaceIcon, BoneIcon } from '../icons/DomingoIcons';
import { 
  ADMIN_EMAIL, 
  getStoredConversations, 
  saveStoredConversations, 
  getOrCreateUserConversation, 
  sendDirectMessage,
  toggleUserPremiumStatus
} from '../utils/directMessages';
import confetti from 'canvas-confetti';

interface ChatTabProps {
  habits: Habit[];
  stats: UserStats;
  currentUser?: AuthUser | null;
  isPremium?: boolean;
  onOpenPremiumModal?: () => void;
}

const INITIAL_DOMINGO_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'domingo',
    text: '¡Guau guau! 🐾 ¡Hola! Soy Domingo. Estoy aquí para motivarte a cumplir tus hábitos diarios y cuidarte. ¿Cómo te sientes hoy?',
    timestamp: 'Ahora',
    quickReplies: [
      '¿Cómo creo un hábito duradero?',
      'Dame motivación canina 🔥',
      '¿Para qué sirven las fotos de prueba?',
      '¡Buen chico Domingo! ❤️',
    ],
  },
];

export const ChatTab: React.FC<ChatTabProps> = ({ 
  habits, 
  stats, 
  currentUser,
  isPremium = false,
  onOpenPremiumModal 
}) => {
  const [activeChannel, setActiveChannel] = useState<'domingo' | 'admin'>('domingo');
  
  // Domingo Bot State
  const [domingoMessages, setDomingoMessages] = useState<ChatMessage[]>(INITIAL_DOMINGO_MESSAGES);
  const [domingoInput, setDomingoInput] = useState('');
  const [isDomingoTyping, setIsDomingoTyping] = useState(false);

  // Admin Direct Messaging State
  const [conversations, setConversations] = useState<UserConversation[]>(() => getStoredConversations());
  const [selectedUserEmail, setSelectedUserEmail] = useState<string | null>(null);
  const [directInput, setDirectInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const isAdmin = currentUser?.role === 'admin' || currentUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  // Keep conversations synchronized
  useEffect(() => {
    const handleUpdate = () => {
      setConversations(getStoredConversations());
    };
    window.addEventListener('domingo_conversations_updated', handleUpdate);
    return () => window.removeEventListener('domingo_conversations_updated', handleUpdate);
  }, []);

  // For regular user, auto-select their own conversation with admin
  useEffect(() => {
    if (!isAdmin) {
      const userConv = getOrCreateUserConversation({
        email: currentUser?.email,
        name: currentUser?.name,
        avatar: currentUser?.avatar,
      });
      setSelectedUserEmail(userConv.userEmail);
    } else if (!selectedUserEmail && conversations.length > 0) {
      setSelectedUserEmail(conversations[0].userEmail);
    }
  }, [isAdmin, currentUser, conversations, selectedUserEmail]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [domingoMessages, conversations, isDomingoTyping, activeChannel, selectedUserEmail]);

  // --- Domingo AI Bot Logic ---
  const generateDomingoReply = (userText: string): string => {
    const lower = userText.toLowerCase();

    if (lower.includes('hábito') || lower.includes('duradero') || lower.includes('consejo')) {
      return '¡Guau! 🐕 El truco de los hábitos es empezar pequeño (como un cachorrito). Por ejemplo: no intentes correr una maratón el primer día, empieza caminando 10 minutos y sube tu foto. ¡La constancia supera a la intensidad!';
    }
    if (lower.includes('motivacion') || lower.includes('motivación') || lower.includes('ánimo') || lower.includes('fuego')) {
      return `¡Guau guau! 🔥 Tienes una racha de ${stats.currentStreak} días y has acumulado ${stats.bones} huesos. ¡Eres imparable! Si completas tus hábitos hoy, te prometo mover la cola de felicidad. 🐶✨`;
    }
    if (lower.includes('foto') || lower.includes('prueba') || lower.includes('vida')) {
      return '📸 ¡La "Prueba de Vida" es mágica! Al sacarte una foto bebiendo agua, leyendo o paseando, tu cerebro registra el logro visualmente y además ganas +10 huesos de premio. ¡Es tu álbum de victorias!';
    }
    if (lower.includes('vip') || lower.includes('pago') || lower.includes('premium') || lower.includes('admin')) {
      return '✨ Para activar tu membresía VIP Premium o consultar formas de pago, puedes cambiar a la pestaña "Mensajes con Administrador" y escribirle directamente a Antony. ¡Él te atenderá con gusto!';
    }
    if (lower.includes('buen chico') || lower.includes('lindo') || lower.includes('te quiero') || lower.includes('amor')) {
      return '¡Woof! *mueve la cola emocionado y da saltitos* 🥰🐾 ¡Gracias! Tú también eres un humano extraordinario. ¡Vamos a conquistar el día juntos!';
    }
    if (lower.includes('agua') || lower.includes('beber')) {
      return '💧 ¡El agua es vida! Ten una botella siempre a la vista en tu escritorio. Cada sorbo cuenta para mantenerte con energía como un perrito en el parque.';
    }

    const randomReplies = [
      '¡Guau! Me alegra charlar contigo. Recuerda que cada pequeño paso que das hoy construye la persona que quieres ser mañana. 🐾',
      '¡Oído atento! 🐶 ¿Has revisado tu lista de hoy? Aún podemos marcar otro hábito antes de que caiga la noche.',
      '¡Woof! *se sienta junto a ti y te da la patita* 🐾 ¡Estoy muy orgulloso de tu esfuerzo diario!',
      '¡Guau! Los hábitos se construyen día a día. Si alguna vez fallas un día, ¡no te preocupes! Lo importante es no fallar dos veces seguidas.',
    ];
    return randomReplies[Math.floor(Math.random() * randomReplies.length)];
  };

  const handleSendDomingoMessage = (text: string) => {
    if (!text.trim()) return;

    const newMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setDomingoMessages((prev) => [...prev, newMsg]);
    setDomingoInput('');
    setIsDomingoTyping(true);

    setTimeout(() => {
      setIsDomingoTyping(false);
      const replyText = generateDomingoReply(text);
      const botMsg: ChatMessage = {
        id: `domingo-${Date.now()}`,
        sender: 'domingo',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setDomingoMessages((prev) => [...prev, botMsg]);
    }, 700);
  };

  // --- Admin / Direct Messaging Logic ---
  const handleSendDirect = (textToSend?: string) => {
    const text = (textToSend || directInput).trim();
    if (!text) return;

    const targetEmail = selectedUserEmail || (currentUser?.email || 'mi_usuario@habitpet.com');
    const senderRole = isAdmin ? 'admin' : 'user';
    const senderName = isAdmin ? 'Antony Gavidia (Admin)' : (currentUser?.name || 'Mi Usuario');
    const senderId = isAdmin ? ADMIN_EMAIL : targetEmail;

    const isVIP = text.toLowerCase().includes('vip') || text.toLowerCase().includes('pago') || text.toLowerCase().includes('activar');

    sendDirectMessage(
      targetEmail,
      {
        id: senderId,
        name: senderName,
        role: senderRole,
      },
      text,
      isVIP
    );

    setDirectInput('');
    setConversations(getStoredConversations());
  };

  const handleToggleVIPForUser = (userEmail: string, currentStatus?: boolean) => {
    const updated = toggleUserPremiumStatus(userEmail, !currentStatus);
    setConversations(updated);
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
  };

  const currentConversation = conversations.find(
    (c) => c.userEmail.toLowerCase() === (selectedUserEmail || '').toLowerCase()
  ) || (isAdmin ? conversations[0] : getOrCreateUserConversation({ email: currentUser?.email, name: currentUser?.name }));

  const totalAdminUnread = conversations.reduce((acc, c) => acc + (c.unreadAdminCount || 0), 0);

  return (
    <div className="min-h-screen bg-[#eafcff] flex flex-col pb-24 text-left">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-[#eafcff]/95 backdrop-blur-md px-4 pt-3 pb-2 border-b border-[#cbf1fb]/50 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-[#ffd984] flex items-center justify-center shadow-xs">
              {activeChannel === 'domingo' ? (
                <DogHappyIcon className="w-8 h-8" />
              ) : (
                <div className="text-xl">👨‍💻</div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-black text-lg text-[#4a3628] leading-tight">
                  {activeChannel === 'domingo' ? 'Chat con Domingo' : (isAdmin ? 'Bandeja de Mensajes (Admin)' : 'Chat con Administrador')}
                </h2>
                {activeChannel === 'admin' && !isAdmin && (
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Antony En línea
                  </span>
                )}
              </div>
              <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                {activeChannel === 'domingo' ? 'Motivación y hábitos diarios' : (isAdmin ? 'Atención y activación VIP a usuarios' : 'Contacto directo para pagos y soporte')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isPremium && (
              <span className="bg-amber-100 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-300 flex items-center gap-0.5">
                <Crown className="w-3 h-3 text-amber-600" /> VIP
              </span>
            )}
            <div className="flex items-center gap-1 text-xs font-black text-amber-900 bg-[#ffd984]/60 px-2.5 py-1 rounded-full border border-[#ffd984]">
              <BoneIcon className="w-3.5 h-3.5" />
              <span>{stats.bones} 🦴</span>
            </div>
          </div>
        </div>

        {/* Channel Selector Toggle */}
        <div className="flex bg-white/80 p-1 rounded-2xl border border-[#cbf1fb] gap-1 shadow-2xs">
          <button
            onClick={() => setActiveChannel('domingo')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeChannel === 'domingo'
                ? 'bg-[#f39c12] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <DogFaceIcon className="w-4 h-4" />
            <span>Domingo IA</span>
          </button>

          <button
            onClick={() => setActiveChannel('admin')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all relative cursor-pointer ${
              activeChannel === 'admin'
                ? 'bg-[#4a3628] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAdmin ? 'Mensajes Usuarios' : 'Administrador (Antony)'}</span>
            {isAdmin && totalAdminUnread > 0 && (
              <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full">
                {totalAdminUnread}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* --- CANAL 1: DOMINGO IA BOT --- */}
      {activeChannel === 'domingo' && (
        <>
          <div className="flex-1 p-4 space-y-3 overflow-y-auto">
            {domingoMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-end gap-2 max-w-[85%]">
                  {msg.sender === 'domingo' && (
                    <div className="w-7 h-7 rounded-full bg-[#ffd984] flex items-center justify-center shrink-0 mb-1">
                      <DogFaceIcon className="w-5 h-5" />
                    </div>
                  )}

                  <div
                    className={`p-4 rounded-3xl text-sm font-medium leading-relaxed shadow-xs ${
                      msg.sender === 'user'
                        ? 'bg-[#f39c12] text-white rounded-br-xs'
                        : 'bg-white text-[#4a3628] rounded-bl-xs border border-[#cbf1fb]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>

                <span className="text-[9px] font-bold text-stone-400 mt-1 px-2">
                  {msg.timestamp}
                </span>

                {/* Quick replies */}
                {msg.quickReplies && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-sm pl-9">
                    {msg.quickReplies.map((reply, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSendDomingoMessage(reply)}
                        className="text-xs font-bold px-3 py-1.5 rounded-full bg-white hover:bg-[#ffd984]/40 text-[#0a5c6e] border border-[#cbf1fb] shadow-2xs transition-all active:scale-95 text-left cursor-pointer"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isDomingoTyping && (
              <div className="flex items-center gap-2 text-stone-400 pl-2">
                <div className="w-7 h-7 rounded-full bg-[#ffd984] flex items-center justify-center">
                  <DogFaceIcon className="w-5 h-5" />
                </div>
                <div className="bg-white px-3.5 py-2 rounded-full border border-[#cbf1fb] text-xs font-bold flex items-center gap-1">
                  <span>Domingo está escribiendo</span>
                  <span className="animate-bounce">🐾</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Domingo Input Bar */}
          <div className="p-3 bg-white border-t border-stone-100 sticky bottom-16 z-10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendDomingoMessage(domingoInput);
              }}
              className="flex items-center gap-2 max-w-md mx-auto"
            >
              <input
                id="chat-domingo-input"
                type="text"
                placeholder="Pregúntale a Domingo o cuéntale tu día..."
                value={domingoInput}
                onChange={(e) => setDomingoInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-stone-50 border border-stone-200 rounded-full text-xs font-bold text-[#4a3628] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#f39c12] focus:bg-white"
              />
              <button
                id="send-domingo-btn"
                type="submit"
                disabled={!domingoInput.trim()}
                className="w-11 h-11 rounded-full bg-[#f39c12] disabled:opacity-40 hover:bg-[#e08e0b] text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </>
      )}

      {/* --- CANAL 2: MENSAJES CON EL ADMINISTRADOR --- */}
      {activeChannel === 'admin' && (
        <div className="flex-1 flex flex-col">
          {/* If Admin: User Selector List */}
          {isAdmin && (
            <div className="bg-white border-b border-stone-200 p-2.5 overflow-x-auto flex gap-2 shrink-0">
              {conversations.map((conv) => (
                <button
                  key={conv.userEmail}
                  onClick={() => setSelectedUserEmail(conv.userEmail)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-2xl border text-left shrink-0 transition-all cursor-pointer ${
                    selectedUserEmail?.toLowerCase() === conv.userEmail.toLowerCase()
                      ? 'bg-amber-50 border-[#f39c12] shadow-xs'
                      : 'bg-stone-50 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-[#eafcff] border flex items-center justify-center text-sm font-bold shrink-0">
                    {conv.userAvatar || '👤'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-black text-[#4a3628] max-w-[100px] truncate">{conv.userName}</span>
                      {conv.isPremium && (
                        <span className="text-[8px] bg-amber-400 text-stone-900 font-black px-1 rounded-full">VIP</span>
                      )}
                    </div>
                    <span className="text-[10px] text-stone-400 truncate max-w-[110px] block">{conv.userEmail}</span>
                  </div>
                  {conv.unreadAdminCount ? (
                    <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full ml-1">
                      {conv.unreadAdminCount}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          )}

          {/* Active Conversation Details Banner */}
          {currentConversation && (
            <div className="bg-amber-50/70 border-b border-amber-200/80 px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white border border-amber-200 flex items-center justify-center text-sm shadow-2xs">
                  {isAdmin ? (currentConversation.userAvatar || '👤') : '👨‍💻'}
                </div>
                <div>
                  <h4 className="text-xs font-black text-[#4a3628] flex items-center gap-1">
                    <span>{isAdmin ? currentConversation.userName : 'Antony Gavidia (Administrador)'}</span>
                    {isAdmin && currentConversation.isPremium && (
                      <span className="bg-amber-400 text-stone-900 text-[9px] font-black px-1.5 py-0.2 rounded-full">VIP ACTIVO</span>
                    )}
                  </h4>
                  <p className="text-[10px] text-stone-500">{isAdmin ? currentConversation.userEmail : ADMIN_EMAIL}</p>
                </div>
              </div>

              {/* Admin Action: Toggle VIP for this user */}
              {isAdmin ? (
                <button
                  onClick={() => handleToggleVIPForUser(currentConversation.userEmail, currentConversation.isPremium)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-all cursor-pointer ${
                    currentConversation.isPremium
                      ? 'bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300'
                      : 'bg-[#f39c12] text-white hover:bg-[#e08e0b] shadow-xs'
                  }`}
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>{currentConversation.isPremium ? 'Quitar VIP' : 'Activar VIP ✓'}</span>
                </button>
              ) : (
                onOpenPremiumModal && (
                  <button
                    onClick={onOpenPremiumModal}
                    className="bg-[#f39c12] hover:bg-[#e08e0b] text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Crown className="w-3 h-3" /> Ver Planes VIP
                  </button>
                )
              )}
            </div>
          )}

          {/* Messages Feed */}
          <div className="flex-1 p-4 space-y-3 overflow-y-auto">
            {currentConversation?.messages && currentConversation.messages.length > 0 ? (
              currentConversation.messages.map((msg) => {
                const isMine = isAdmin ? msg.senderRole === 'admin' : msg.senderRole === 'user';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-end gap-2 max-w-[88%]">
                      {!isMine && (
                        <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center shrink-0 mb-1 text-xs font-bold border border-amber-200">
                          {msg.senderRole === 'admin' ? '👨‍💻' : '👤'}
                        </div>
                      )}

                      <div
                        className={`p-3.5 rounded-3xl text-xs font-medium leading-relaxed shadow-xs ${
                          isMine
                            ? 'bg-[#4a3628] text-white rounded-br-xs'
                            : 'bg-white text-[#4a3628] rounded-bl-xs border border-stone-200'
                        } ${msg.isVIPRequest ? 'border-2 border-amber-400 ring-2 ring-amber-200/50' : ''}`}
                      >
                        {msg.isVIPRequest && (
                          <div className="flex items-center gap-1 text-[10px] font-black text-amber-500 mb-1 uppercase tracking-wider">
                            <Sparkles className="w-3 h-3" /> Solicitud de Membresía VIP
                          </div>
                        )}
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-stone-400 mt-1 px-2">
                      <span>{msg.senderName}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center text-stone-400 space-y-2">
                <MessageCircle className="w-8 h-8 text-stone-300" />
                <p className="text-xs font-bold">No hay mensajes previos.</p>
                <p className="text-[11px] text-stone-400 max-w-xs">
                  Escribe un mensaje para coordinar la activación de tu membresía VIP o resolver dudas.
                </p>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Reply Suggestions */}
          <div className="px-3 py-1.5 bg-stone-50 border-t border-stone-100 flex gap-1.5 overflow-x-auto">
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => handleSendDirect('¡Hola! Pago recibido y verificado. Acabo de activarte la membresía VIP en tu cuenta. ¡Disfrútala!')}
                  className="px-2.5 py-1 bg-white border border-stone-200 rounded-full text-[10px] font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300 shrink-0 cursor-pointer"
                >
                  ✓ Pago recibido y VIP activado
                </button>
                <button
                  type="button"
                  onClick={() => handleSendDirect('Hola, puedes realizar el pago por transferencia bancaria, Yape o PayPal a antonygavidia2001@gmail.com')}
                  className="px-2.5 py-1 bg-white border border-stone-200 rounded-full text-[10px] font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300 shrink-0 cursor-pointer"
                >
                  💳 Enviar datos de pago
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleSendDirect('Hola Antony, deseo activar el plan VIP Anual de Domingo ($2.99/mes). ¿Por qué medio te transfiero?')}
                  className="px-2.5 py-1 bg-white border border-stone-200 rounded-full text-[10px] font-bold text-[#0a5c6e] hover:bg-amber-50 hover:border-amber-300 shrink-0 cursor-pointer"
                >
                  ⭐ Solicitar VIP Anual
                </button>
                <button
                  type="button"
                  onClick={() => handleSendDirect('Hola Antony, ¿qué métodos de pago tienes disponibles (Yape, transferencia, PayPal)?')}
                  className="px-2.5 py-1 bg-white border border-stone-200 rounded-full text-[10px] font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300 shrink-0 cursor-pointer"
                >
                  💳 Consultar métodos de pago
                </button>
              </>
            )}
          </div>

          {/* Direct Input Bar */}
          <div className="p-3 bg-white border-t border-stone-200 sticky bottom-16 z-10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendDirect();
              }}
              className="flex items-center gap-2 max-w-md mx-auto"
            >
              <input
                id="chat-direct-input"
                type="text"
                placeholder={isAdmin ? `Escribe una respuesta a ${currentConversation?.userName || 'usuario'}...` : 'Escribe un mensaje a Antony (Admin)...'}
                value={directInput}
                onChange={(e) => setDirectInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-stone-50 border border-stone-200 rounded-full text-xs font-bold text-[#4a3628] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#f39c12] focus:bg-white"
              />
              <button
                id="send-direct-btn"
                type="submit"
                disabled={!directInput.trim()}
                className="w-11 h-11 rounded-full bg-[#4a3628] disabled:opacity-40 hover:bg-[#34251c] text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4 text-amber-400" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
