import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Lock, 
  Shield, 
  User, 
  LogOut, 
  ArrowRight, 
  X, 
  Check, 
  Sparkles, 
  Users, 
  BarChart3, 
  Camera, 
  Bone, 
  Award, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  KeyRound,
  Layers,
  MessageSquare,
  Crown,
  Send
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AuthUser, Habit, UserStats, UserConversation } from '../types';
import { getStoredConversations, sendDirectMessage, toggleUserPremiumStatus } from '../utils/directMessages';

export const ADMIN_EMAIL = 'antonygavidia2001@gmail.com';
export const STORAGE_KEY_AUTH = 'domingo_auth_user_v1';

interface AppAuthSystemProps {
  currentUser: AuthUser | null;
  onLogin: (user: AuthUser) => void;
  onLogout: () => void;
  onClose?: () => void;
  habits?: Habit[];
  stats?: UserStats;
}

interface MockAppUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  habitsCount: number;
  completedToday: number;
  streak: number;
  bones: number;
  lastActive: string;
}

const INITIAL_MOCK_USERS: MockAppUser[] = [
  {
    id: 'u-1',
    email: 'antonygavidia2001@gmail.com',
    name: 'Antony Gavidia (Admin)',
    role: 'admin',
    habitsCount: 6,
    completedToday: 5,
    streak: 14,
    bones: 140,
    lastActive: 'Ahora mismo',
  },
  {
    id: 'u-2',
    email: 'maria.salud@gmail.com',
    name: 'María Gómez',
    role: 'user',
    habitsCount: 4,
    completedToday: 3,
    streak: 7,
    bones: 75,
    lastActive: 'Hace 15 min',
  },
  {
    id: 'u-3',
    email: 'carlos.fitness@outlook.com',
    name: 'Carlos Ruiz',
    role: 'user',
    habitsCount: 5,
    completedToday: 4,
    streak: 11,
    bones: 110,
    lastActive: 'Hace 1 hora',
  },
  {
    id: 'u-4',
    email: 'lucia.mindful@gmail.com',
    name: 'Lucía Morales',
    role: 'user',
    habitsCount: 3,
    completedToday: 2,
    streak: 4,
    bones: 45,
    lastActive: 'Hace 3 horas',
  },
];

export default function AppAuthSystem({
  currentUser,
  onLogin,
  onLogout,
  onClose,
  habits = [],
  stats,
}: AppAuthSystemProps) {
  // --- ESTADOS ---
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [adminTab, setAdminTab] = useState<'stats' | 'users' | 'messages' | 'proofs'>('messages');
  const [mockUsers, setMockUsers] = useState<MockAppUser[]>(INITIAL_MOCK_USERS);
  const [conversations, setConversations] = useState<UserConversation[]>(() => getStoredConversations());
  const [selectedConvEmail, setSelectedConvEmail] = useState<string | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    const handleUpdate = () => setConversations(getStoredConversations());
    window.addEventListener('domingo_conversations_updated', handleUpdate);
    return () => window.removeEventListener('domingo_conversations_updated', handleUpdate);
  }, []);

  useEffect(() => {
    if (conversations.length > 0 && !selectedConvEmail) {
      setSelectedConvEmail(conversations[0].userEmail);
    }
  }, [conversations, selectedConvEmail]);

  useEffect(() => {
    if (successToast) {
      const t = setTimeout(() => setSuccessToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [successToast]);

  // --- LÓGICA DE AUTENTICACIÓN ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError('Por favor, llena todos los campos.');
      return;
    }

    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Por favor, ingresa un correo electrónico válido.');
      return;
    }

    if (password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    // Verificamos si el correo ingresado es el del administrador único
    const isAdmin = cleanEmail === ADMIN_EMAIL.toLowerCase();
    const role: 'admin' | 'user' = isAdmin ? 'admin' : 'user';

    const loggedUser: AuthUser = {
      id: `usr-${Date.now()}`,
      email: cleanEmail,
      name: name.trim() || (isAdmin ? 'Antony (Admin)' : cleanEmail.split('@')[0]),
      role,
      avatar: isAdmin ? '👑' : '🐾',
      createdAt: new Date().toISOString(),
    };

    onLogin(loggedUser);
    setSuccessToast(isAdmin ? '¡Bienvenido Antony! Modo Administrador activado.' : `¡Bienvenido de vuelta, ${loggedUser.name}!`);

    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.6 },
        colors: isAdmin ? ['#ef4444', '#f59e0b', '#10b981'] : ['#f39c12', '#4cd964', '#ffd984'],
      });
    } catch {
      // ignore
    }
  };

  const handleGrantBonus = (userId: string, amount: number) => {
    setMockUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, bones: u.bones + amount } : u))
    );
    setSuccessToast(`+${amount} huesos otorgados al usuario con éxito.`);
  };

  const handleQuickAdminLogin = () => {
    setEmail(ADMIN_EMAIL);
    setPassword('admin1234');
  };

  // --- 1. PANEL DE ADMINISTRADOR (Solo para Antony) ---
  const renderAdminDashboard = () => (
    <div className="bg-white p-6 rounded-[32px] shadow-2xl w-full max-w-md border-t-8 border-red-500 relative animate-in fade-in zoom-in-95 duration-200">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Header Admin */}
      <div className="flex justify-center mb-3">
        <div className="bg-red-100 p-3.5 rounded-full text-red-500 shadow-inner">
          <Shield className="w-9 h-9" />
        </div>
      </div>
      <div className="text-center mb-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-200 text-red-700 text-xs font-black rounded-full mb-1.5">
          <Sparkles className="w-3.5 h-3.5 text-red-500" /> Super Administrador
        </div>
        <h2 className="text-2xl font-black text-gray-800">Panel de Administrador</h2>
        <p className="text-xs text-gray-500 font-medium">{currentUser?.email}</p>
      </div>

      {/* Admin Nav Tabs */}
      <div className="grid grid-cols-4 bg-stone-100 p-1 rounded-2xl mb-4 text-[11px] font-black gap-0.5">
        <button
          onClick={() => setAdminTab('messages')}
          className={`py-2 rounded-xl flex items-center justify-center gap-1 transition-all ${
            adminTab === 'messages' ? 'bg-white text-gray-800 shadow-xs' : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <MessageSquare className="w-3 h-3 text-amber-500" /> Mensajes
        </button>
        <button
          onClick={() => setAdminTab('users')}
          className={`py-2 rounded-xl flex items-center justify-center gap-1 transition-all ${
            adminTab === 'users' ? 'bg-white text-gray-800 shadow-xs' : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Users className="w-3 h-3 text-blue-500" /> Usuarios
        </button>
        <button
          onClick={() => setAdminTab('stats')}
          className={`py-2 rounded-xl flex items-center justify-center gap-1 transition-all ${
            adminTab === 'stats' ? 'bg-white text-gray-800 shadow-xs' : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <BarChart3 className="w-3 h-3 text-red-500" /> Métricas
        </button>
        <button
          onClick={() => setAdminTab('proofs')}
          className={`py-2 rounded-xl flex items-center justify-center gap-1 transition-all ${
            adminTab === 'proofs' ? 'bg-white text-gray-800 shadow-xs' : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Camera className="w-3 h-3 text-emerald-500" /> Pruebas
        </button>
      </div>

      {/* Admin Content View */}
      {adminTab === 'messages' && (
        <div className="space-y-3 mb-5 text-left">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {conversations.map((conv) => (
              <button
                key={conv.userEmail}
                onClick={() => setSelectedConvEmail(conv.userEmail)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black shrink-0 transition-all ${
                  selectedConvEmail?.toLowerCase() === conv.userEmail.toLowerCase()
                    ? 'bg-amber-100 border-amber-400 text-amber-900 shadow-2xs'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                <span>{conv.userName}</span>
                {conv.isPremium && <span className="ml-1 text-[9px] bg-amber-400 text-stone-900 px-1 rounded-full">VIP</span>}
              </button>
            ))}
          </div>

          {/* Active Conversation Detail */}
          {(() => {
            const activeConv = conversations.find(
              (c) => c.userEmail.toLowerCase() === (selectedConvEmail || '').toLowerCase()
            ) || conversations[0];

            if (!activeConv) return <p className="text-xs text-stone-400">Sin mensajes.</p>;

            return (
              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                  <div>
                    <p className="text-xs font-black text-stone-800">{activeConv.userName}</p>
                    <p className="text-[10px] text-stone-400">{activeConv.userEmail}</p>
                  </div>
                  <button
                    onClick={() => {
                      const updated = toggleUserPremiumStatus(activeConv.userEmail, !activeConv.isPremium);
                      setConversations(updated);
                      setSuccessToast(activeConv.isPremium ? 'VIP desactivado' : '¡VIP Activado para el usuario!');
                      try {
                        confetti({ particleCount: 40, spread: 50 });
                      } catch {
                        // ignore
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 ${
                      activeConv.isPremium
                        ? 'bg-amber-200 text-amber-900 hover:bg-amber-300'
                        : 'bg-[#f39c12] text-white hover:bg-[#e08e0b]'
                    }`}
                  >
                    <Crown className="w-3 h-3" />
                    <span>{activeConv.isPremium ? 'Quitar VIP' : 'Activar VIP ✓'}</span>
                  </button>
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {activeConv.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-2 rounded-xl text-[11px] leading-snug ${
                        m.senderRole === 'admin'
                          ? 'bg-[#4a3628] text-white ml-6 text-right'
                          : 'bg-white border border-stone-200 text-stone-800 mr-6'
                      }`}
                    >
                      <p>{m.text}</p>
                      <span className="text-[8px] opacity-70 block mt-0.5">{m.timestamp}</span>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!adminReplyText.trim()) return;
                    sendDirectMessage(
                      activeConv.userEmail,
                      { id: ADMIN_EMAIL, name: 'Antony Gavidia (Admin)', role: 'admin' },
                      adminReplyText.trim()
                    );
                    setAdminReplyText('');
                    setConversations(getStoredConversations());
                    setSuccessToast('Respuesta enviada al usuario.');
                  }}
                  className="flex gap-1.5 pt-1"
                >
                  <input
                    type="text"
                    value={adminReplyText}
                    onChange={(e) => setAdminReplyText(e.target.value)}
                    placeholder="Escribir respuesta al usuario..."
                    className="flex-1 px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <button
                    type="submit"
                    disabled={!adminReplyText.trim()}
                    className="px-3 py-1.5 bg-[#4a3628] hover:bg-[#34251c] text-white rounded-xl text-xs font-bold shrink-0 disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            );
          })()}
        </div>
      )}

      {/* Admin Content View */}
      {adminTab === 'stats' && (
        <div className="space-y-3 mb-6">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-stone-50 border border-stone-200 p-3.5 rounded-2xl">
              <span className="text-[10px] uppercase font-black text-stone-400">Total Usuarios</span>
              <p className="text-2xl font-black text-stone-800 mt-0.5">1,248</p>
              <span className="text-[10px] text-emerald-600 font-bold">+18% esta semana</span>
            </div>
            <div className="bg-stone-50 border border-stone-200 p-3.5 rounded-2xl">
              <span className="text-[10px] uppercase font-black text-stone-400">Hábitos Activos</span>
              <p className="text-2xl font-black text-stone-800 mt-0.5">{habits.length + 3842}</p>
              <span className="text-[10px] text-blue-600 font-bold">94.2% tasa de éxito</span>
            </div>
            <div className="bg-stone-50 border border-stone-200 p-3.5 rounded-2xl">
              <span className="text-[10px] uppercase font-black text-stone-400">Fotos de Vida</span>
              <p className="text-2xl font-black text-stone-800 mt-0.5">856</p>
              <span className="text-[10px] text-amber-600 font-bold">Verificadas con Domingo</span>
            </div>
            <div className="bg-stone-50 border border-stone-200 p-3.5 rounded-2xl">
              <span className="text-[10px] uppercase font-black text-stone-400">Huesos Emitidos</span>
              <p className="text-2xl font-black text-[#f39c12] mt-0.5">{stats?.bones ? stats.bones + 12400 : 12450} 🦴</p>
              <span className="text-[10px] text-stone-500 font-bold">Recompensas dadas</span>
            </div>
          </div>

          <div className="bg-red-50 border border-red-100 p-3.5 rounded-2xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-xs font-black text-red-900">Estado del Sistema Operativo</p>
              <p className="text-[10px] text-red-700 font-medium">IA de Domingo activa y sincronizada en tiempo real.</p>
            </div>
          </div>
        </div>
      )}

      {adminTab === 'users' && (
        <div className="space-y-2 mb-6 max-h-60 overflow-y-auto pr-1">
          {mockUsers.map((user) => (
            <div key={user.id} className="bg-stone-50 border border-stone-200 p-3 rounded-2xl flex items-center justify-between">
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-stone-800">{user.name}</span>
                  {user.role === 'admin' && (
                    <span className="text-[9px] bg-red-100 text-red-700 px-1.5 py-0.2 rounded-full font-black">Admin</span>
                  )}
                </div>
                <p className="text-[10px] text-stone-400 truncate max-w-[170px]">{user.email}</p>
                <div className="flex gap-2 mt-1 text-[10px] text-stone-500 font-bold">
                  <span>🔥 {user.streak} días</span>
                  <span>🦴 {user.bones} huesos</span>
                </div>
              </div>
              <button
                onClick={() => handleGrantBonus(user.id, 20)}
                className="px-2.5 py-1.5 bg-[#ffd984] hover:bg-[#f39c12] hover:text-white text-[#4a3628] rounded-xl text-[10px] font-black transition-colors"
                title="Regalar 20 huesos"
              >
                +20 🦴
              </button>
            </div>
          ))}
        </div>
      )}

      {adminTab === 'proofs' && (
        <div className="space-y-2 mb-6">
          <p className="text-xs text-stone-500 text-left font-bold">Últimas fotos de vida subidas:</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { title: 'Vaso de agua', time: '10:30', img: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=300&auto=format&fit=crop&q=80' },
              { title: 'Paseo perro', time: '09:15', img: 'https://images.unsplash.com/photo-1534361960057-19889db98a1e?w=300&auto=format&fit=crop&q=80' },
              { title: 'Lectura', time: 'Ayer', img: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&auto=format&fit=crop&q=80' },
            ].map((p, idx) => (
              <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-stone-200 group">
                <img src={p.img} alt={p.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-1.5 text-white">
                  <span className="text-[9px] font-black leading-tight truncate">{p.title}</span>
                  <span className="text-[8px] text-[#ffd984]">{p.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Actions */}
      <div className="space-y-2">
        {onClose && (
          <button
            onClick={onClose}
            className="w-full bg-[#f39c12] hover:bg-[#e08e0b] text-white font-black py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Check className="w-4 h-4" /> Volver a la App y Hábitos
          </button>
        )}
        <button
          onClick={onLogout}
          className="w-full bg-stone-100 hover:bg-red-50 hover:text-red-600 text-stone-600 font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Cerrar Sesión de Administrador
        </button>
      </div>
    </div>
  );

  // --- 2. PANEL DE PERFIL DE USUARIO ESTÁNDAR ---
  const renderUserProfile = () => (
    <div className="bg-white p-6 rounded-[32px] shadow-2xl w-full max-w-md border-t-8 border-[#4cd964] relative animate-in fade-in zoom-in-95 duration-200">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      <div className="flex justify-center mb-3">
        <div className="w-16 h-16 rounded-full bg-[#eafcff] border-2 border-[#0a5c6e]/20 flex items-center justify-center text-3xl shadow-inner">
          {currentUser?.avatar || '🐾'}
        </div>
      </div>

      <div className="text-center mb-5">
        <div className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black rounded-full mb-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Cuenta Verificada
        </div>
        <h2 className="text-xl font-black text-[#4a3628]">{currentUser?.name || 'Mi Perfil'}</h2>
        <p className="text-xs text-stone-400 font-medium">{currentUser?.email}</p>
      </div>

      {/* User Progress Stats Card */}
      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 mb-5 space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-stone-200/80">
          <span className="text-xs font-bold text-stone-500">Huesos acumulados</span>
          <span className="text-sm font-black text-[#f39c12]">{stats?.bones || 25} 🦴</span>
        </div>
        <div className="flex justify-between items-center pb-2 border-b border-stone-200/80">
          <span className="text-xs font-bold text-stone-500">Racha actual</span>
          <span className="text-sm font-black text-[#e08e0b]">🔥 {stats?.currentStreak || 1} días</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-stone-500">Hábitos registrados</span>
          <span className="text-sm font-black text-stone-700">{habits.length} activos</span>
        </div>
      </div>

      <div className="space-y-2">
        {onClose && (
          <button
            onClick={onClose}
            className="w-full bg-[#4cd964] hover:bg-[#3ec455] text-white font-black py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Check className="w-4 h-4" /> Continuar mis Hábitos
          </button>
        )}
        <button
          onClick={onLogout}
          className="w-full bg-stone-100 hover:bg-red-50 hover:text-red-600 text-stone-600 font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Cerrar Sesión
        </button>
      </div>
    </div>
  );

  // --- 3. FORMULARIO DE INICIO DE SESIÓN / REGISTRO ---
  const renderAuthForm = () => (
    <div className="bg-white p-7 rounded-[32px] shadow-2xl w-full max-w-md border-2 border-stone-100 relative animate-in fade-in zoom-in-95 duration-200">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Header Form */}
      <div className="text-center mb-5">
        <div className="w-12 h-12 rounded-2xl bg-[#ffd984] text-[#4a3628] flex items-center justify-center mx-auto mb-2 text-2xl shadow-xs">
          🐕
        </div>
        <h2 className="text-2xl font-black text-[#4a3628]">
          {isLoginMode ? 'Iniciar Sesión' : 'Crear Cuenta'}
        </h2>
        <p className="text-xs text-stone-400 mt-0.5">
          {isLoginMode
            ? 'Guarda tu progreso y acompaña a Domingo'
            : 'Comienza tu viaje de hábitos con Domingo'}
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-xs font-bold text-red-600 text-left">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
        {!isLoginMode && (
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-stone-500 mb-1">
              Tu Nombre
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Antony"
                className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-bold text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#f39c12] focus:bg-white transition-colors"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-stone-500 mb-1">
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@correo.com"
              required
              className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-bold text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#f39c12] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-stone-500 mb-1">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-bold text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#f39c12] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-[#f39c12] hover:bg-[#e08e0b] text-white font-black py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-transform active:scale-[0.98] cursor-pointer mt-2"
        >
          <span>{isLoginMode ? 'Entrar a mi Cuenta' : 'Registrarme'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Quick Admin Shortcut Helper */}
      <div className="mt-4 pt-4 border-t border-stone-100 text-center">
        <button
          type="button"
          onClick={handleQuickAdminLogin}
          className="text-[11px] text-red-600 hover:text-red-800 font-black inline-flex items-center gap-1 hover:underline"
        >
          <Shield className="w-3 h-3 text-red-500" /> Rellenar como Administrador (Antony)
        </button>
      </div>

      {/* Toggle Login / Register */}
      <div className="mt-3 text-center">
        <button
          type="button"
          onClick={() => {
            setIsLoginMode(!isLoginMode);
            setError('');
          }}
          className="text-xs text-stone-500 hover:text-stone-800 font-bold"
        >
          {isLoginMode
            ? '¿No tienes cuenta? Regístrate aquí'
            : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full flex flex-col items-center justify-center">
      {successToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[120] bg-stone-900 text-white px-4 py-2.5 rounded-full text-xs font-bold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <Sparkles className="w-4 h-4 text-[#ffd984]" />
          <span>{successToast}</span>
        </div>
      )}

      {currentUser ? (
        currentUser.role === 'admin' ? renderAdminDashboard() : renderUserProfile()
      ) : (
        renderAuthForm()
      )}
    </div>
  );
}
