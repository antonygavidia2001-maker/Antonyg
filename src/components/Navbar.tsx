import React from 'react';
import { Home, Calendar, MessageCircle, Trophy, User, Shield } from 'lucide-react';
import { AuthUser } from '../types';

export type AppView = 'onboarding' | 'home' | 'calendar' | 'chat' | 'trophies' | 'auth';

interface NavbarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  currentUser?: AuthUser | null;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onChangeView, currentUser }) => {
  const tabs: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Hoy', icon: <Home className="w-5 h-5" /> },
    { id: 'calendar', label: 'Calendario', icon: <Calendar className="w-5 h-5" /> },
    { id: 'chat', label: 'Domingo', icon: <MessageCircle className="w-5 h-5" /> },
    { id: 'trophies', label: 'Premios', icon: <Trophy className="w-5 h-5" /> },
    { 
      id: 'auth', 
      label: currentUser?.role === 'admin' ? 'Admin' : currentUser ? 'Perfil' : 'Cuenta', 
      icon: currentUser?.role === 'admin' ? <Shield className="w-5 h-5 text-red-500" /> : <User className="w-5 h-5" /> 
    },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 max-w-md w-full bg-white/95 backdrop-blur-lg border-t border-stone-100 flex justify-around items-center py-2.5 pb-5 z-40 shadow-lg">
      {tabs.map((tab) => {
        const isActive = currentView === tab.id;
        return (
          <button
            key={tab.id}
            id={`nav-tab-${tab.id}`}
            onClick={() => onChangeView(tab.id)}
            className={`flex flex-col items-center justify-center relative py-1 px-2.5 rounded-2xl transition-all cursor-pointer ${
              isActive ? 'text-[#f39c12]' : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <div className={`transition-transform ${isActive ? 'scale-110' : ''}`}>
              {tab.icon}
            </div>
            <span className={`text-[10px] mt-1 font-extrabold ${isActive ? 'text-[#4a3628]' : 'text-stone-400'}`}>
              {tab.label}
            </span>
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#f39c12] absolute -top-1" />
            )}
          </button>
        );
      })}
    </nav>
  );
};

