import React from 'react';
import { DogSittingIcon, PawIcon } from '../icons/DomingoIcons';
import { Sparkles, ArrowRight, ShieldCheck, Camera } from 'lucide-react';

interface OnboardingProps {
  onStart: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#cbf1fb] via-[#e5f8fc] to-[#f7f6ed] flex flex-col items-center justify-between p-6 text-center select-none">
      {/* Top Tag */}
      <div className="pt-4 flex items-center gap-1.5 bg-white/70 backdrop-blur-xs px-4 py-1.5 rounded-full shadow-xs border border-white/60 text-xs font-black text-[#4a3628]">
        <PawIcon className="w-4 h-4 text-[#f39c12]" />
        <span>Racha & Hábitos Diarios</span>
      </div>

      {/* Hero Mascot Circle */}
      <div className="my-auto flex flex-col items-center">
        <div className="w-64 h-64 bg-[#ffd984] rounded-full mb-6 flex items-center justify-center relative overflow-hidden shadow-inner border-4 border-white/60">
          <DogSittingIcon className="w-56 h-56 translate-y-4" />
        </div>

        <h1 className="text-[2.6rem] font-black text-[#4a3628] mb-3 leading-tight tracking-tight">
          Domingo y<br />Hábitos
        </h1>
        
        <p className="text-[#5a483a] text-base mb-6 font-medium px-4 max-w-sm leading-relaxed">
          ¡Guau guau! 🐾 Soy <strong>Domingo</strong>, tu fiel compañero para construir hábitos paso a paso, registrar tus fotos de prueba y ganar premios.
        </p>

        {/* Feature Highlights */}
        <div className="grid grid-cols-3 gap-2 w-full max-w-xs mb-4">
          <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-2.5 shadow-xs border border-white/60 text-center">
            <span className="text-lg">✅</span>
            <p className="text-[11px] font-extrabold text-[#4a3628] mt-1">Sí / No</p>
          </div>
          <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-2.5 shadow-xs border border-white/60 text-center">
            <span className="text-lg">📸</span>
            <p className="text-[11px] font-extrabold text-[#4a3628] mt-1">Pruebas</p>
          </div>
          <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-2.5 shadow-xs border border-white/60 text-center">
            <span className="text-lg">🦴</span>
            <p className="text-[11px] font-extrabold text-[#4a3628] mt-1">Huesitos</p>
          </div>
        </div>
      </div>

      {/* Start Button */}
      <div className="w-full max-w-sm pb-4">
        <button
          id="enter-app-btn"
          onClick={onStart}
          className="w-full bg-[#f39c12] hover:bg-[#e08e0b] text-[#4a3628] font-black text-lg py-4 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <span>Entrar a la app</span>
          <ArrowRight className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
