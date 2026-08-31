import React from 'react';
import { Trophy as TrophyIcon, Sparkles, Check, Lock, Flame, Award, Camera, ShieldCheck } from 'lucide-react';
import { Trophy, UserStats } from '../types';
import { DogHappyIcon, DogSittingIcon, BoneIcon, PawIcon } from '../icons/DomingoIcons';

interface TrophiesTabProps {
  trophies: Trophy[];
  stats: UserStats;
}

export const TrophiesTab: React.FC<TrophiesTabProps> = ({ trophies, stats }) => {
  const unlockedCount = trophies.filter((t) => t.unlocked).length;

  const renderTrophyIcon = (name: string) => {
    switch (name) {
      case 'paw':
        return <PawIcon className="w-6 h-6 text-[#f39c12]" />;
      case 'camera':
        return <Camera className="w-6 h-6 text-[#0a5c6e]" />;
      case 'flame':
        return <Flame className="w-6 h-6 text-orange-500" />;
      case 'trophy':
        return <TrophyIcon className="w-6 h-6 text-amber-500" />;
      case 'bone':
        return <BoneIcon className="w-6 h-6 text-[#f39c12]" />;
      default:
        return <Sparkles className="w-6 h-6 text-amber-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#eafcff] pb-28">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#eafcff]/90 backdrop-blur-md px-4 pt-4 pb-3 border-b border-[#cbf1fb]/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-[#ffd984] flex items-center justify-center shadow-xs">
            <TrophyIcon className="w-5 h-5 text-[#4a3628]" />
          </div>
          <div>
            <h2 className="font-black text-lg text-[#4a3628] leading-tight">Premios</h2>
            <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Logros y Huesitos</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-black text-[#f39c12] bg-white px-3 py-1 rounded-full border border-[#ffd984]">
            {unlockedCount} de {trophies.length} desbloqueados
          </span>
        </div>
      </div>

      <div className="px-4 pt-3 space-y-4">
        {/* Bone Bank Card */}
        <div className="bg-gradient-to-br from-[#ffd984] via-[#f39c12] to-[#e67e22] rounded-[32px] p-6 text-[#4a3628] shadow-md relative overflow-hidden">
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <span className="text-xs font-black uppercase tracking-wider bg-white/30 backdrop-blur-xs px-3 py-1 rounded-full text-[#4a3628]">
                Cuenco de Premios
              </span>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-4xl font-black">{stats.bones}</span>
                <span className="text-base font-extrabold opacity-90">Huesos ganados</span>
              </div>
              <p className="text-xs font-bold text-amber-950 mt-1 max-w-[200px]">
                Gana +5 por cada hábito y +10 por cada foto de prueba subida.
              </p>
            </div>

            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-xs">
              <DogHappyIcon className="w-16 h-16" />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-3xl p-4 border border-stone-100 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-600 fill-orange-500" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase">Racha actual</span>
              <p className="text-lg font-black text-[#4a3628]">{stats.currentStreak} días</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-4 border border-stone-100 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase">Total hábitos</span>
              <p className="text-lg font-black text-[#4a3628]">{stats.totalCompletedCount} hechos</p>
            </div>
          </div>
        </div>

        {/* Trophy Cards */}
        <div className="space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-[#4a3628] pt-1">
            Galardones Caninos
          </h3>

          {trophies.map((trophy) => {
            const isUnlocked = trophy.unlocked;
            const progressRatio = Math.min(100, Math.round((trophy.progress / trophy.maxProgress) * 100));

            return (
              <div
                key={trophy.id}
                className={`rounded-[28px] p-4 border transition-all flex items-center gap-4 ${
                  isUnlocked
                    ? 'bg-white border-[#ffd984] shadow-xs'
                    : 'bg-stone-50/80 border-stone-200 opacity-70'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${
                    isUnlocked
                      ? 'bg-[#ffd984]/40 border-[#ffd984]'
                      : 'bg-stone-200 border-stone-300 text-stone-400'
                  }`}
                >
                  {isUnlocked ? renderTrophyIcon(trophy.iconName) : <Lock className="w-5 h-5" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-sm text-[#4a3628]">{trophy.title}</h4>
                    {isUnlocked ? (
                      <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <Check className="w-3 h-3 stroke-[3]" /> ¡Conseguido!
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-stone-400">
                        {trophy.progress}/{trophy.maxProgress}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-stone-500 font-medium mt-0.5 leading-tight">
                    {trophy.description}
                  </p>

                  {!isUnlocked && (
                    <div className="w-full h-2 bg-stone-200 rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-[#f39c12] rounded-full transition-all"
                        style={{ width: `${progressRatio}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
