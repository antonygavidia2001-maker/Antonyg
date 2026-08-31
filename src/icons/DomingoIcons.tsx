import React from 'react';

export const DogSittingIcon: React.FC<{ className?: string }> = ({ className = "w-48 h-48" }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Body */}
    <path d="M40 70 C40 50, 80 50, 80 70 L85 95 C85 105, 35 105, 35 95 Z" fill="#FDE08B"/>
    {/* Paws */}
    <ellipse cx="45" cy="100" rx="12" ry="8" fill="#FDE08B" stroke="#E2B15B" strokeWidth="2"/>
    <ellipse cx="75" cy="100" rx="12" ry="8" fill="#FDE08B" stroke="#E2B15B" strokeWidth="2"/>
    <path d="M40 100 Q45 95 50 100" stroke="#E2B15B" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <path d="M70 100 Q75 95 80 100" stroke="#E2B15B" strokeWidth="2" fill="none" strokeLinecap="round"/>
    {/* Tail wag */}
    <path d="M83 82 Q98 75 94 65 Q90 60 85 70" fill="#F3C363" stroke="#E2B15B" strokeWidth="1.5" strokeLinecap="round" />
    {/* Head */}
    <ellipse cx="60" cy="50" rx="35" ry="30" fill="#FDE08B"/>
    {/* Ears */}
    <path d="M28 40 C15 30, 15 65, 28 75 Z" fill="#F3C363"/>
    <path d="M92 40 C105 30, 105 65, 92 75 Z" fill="#F3C363"/>
    {/* Forehead patch */}
    <path d="M50 25 Q60 15 70 25 Q60 20 50 25 Z" fill="#F3C363"/>
    {/* Eyes */}
    <ellipse cx="46" cy="45" rx="7" ry="10" fill="#3B261D"/>
    <ellipse cx="74" cy="45" rx="7" ry="10" fill="#3B261D"/>
    <circle cx="44" cy="42" r="3" fill="white"/>
    <circle cx="72" cy="42" r="3" fill="white"/>
    <circle cx="47" cy="48" r="1.5" fill="white"/>
    <circle cx="75" cy="48" r="1.5" fill="white"/>
    {/* Cheeks */}
    <ellipse cx="34" cy="55" rx="8" ry="5" fill="#FF8A8A" opacity="0.6"/>
    <ellipse cx="86" cy="55" rx="8" ry="5" fill="#FF8A8A" opacity="0.6"/>
    {/* Snout */}
    <ellipse cx="60" cy="58" rx="14" ry="10" fill="#FFF3CD"/>
    <ellipse cx="60" cy="55" rx="8" ry="5" fill="#3B261D"/>
    <path d="M52 62 Q60 72 68 62" stroke="#3B261D" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    {/* Tongue */}
    <path d="M55 66 Q60 76 65 66 Z" fill="#FF7B7B"/>
  </svg>
);

export const DogFaceIcon: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="50" rx="35" ry="30" fill="#FDE08B"/>
    <path d="M20 40 C5 30, 5 65, 20 75 Z" fill="#F3C363"/>
    <path d="M80 40 C95 30, 95 65, 80 75 Z" fill="#F3C363"/>
    <ellipse cx="38" cy="45" rx="6" ry="8" fill="#3B261D"/>
    <ellipse cx="62" cy="45" rx="6" ry="8" fill="#3B261D"/>
    <circle cx="36" cy="42" r="2.5" fill="white"/>
    <circle cx="60" cy="42" r="2.5" fill="white"/>
    <ellipse cx="50" cy="58" rx="12" ry="8" fill="#FFF3CD"/>
    <ellipse cx="50" cy="55" rx="6" ry="4" fill="#3B261D"/>
    <path d="M44 60 Q50 68 56 60" stroke="#3B261D" strokeWidth="2" fill="none" strokeLinecap="round"/>
  </svg>
);

export const DogHappyIcon: React.FC<{ className?: string }> = ({ className = "w-16 h-16" }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 70 C40 50, 80 50, 80 70 L85 95 C85 105, 35 105, 35 95 Z" fill="#FDE08B"/>
    <ellipse cx="45" cy="100" rx="12" ry="8" fill="#FDE08B" stroke="#E2B15B" strokeWidth="2"/>
    <ellipse cx="75" cy="100" rx="12" ry="8" fill="#FDE08B" stroke="#E2B15B" strokeWidth="2"/>
    {/* Wagging tail with motion arcs */}
    <path d="M84 78 Q106 65 98 50 Q92 48 88 64" fill="#F3C363" stroke="#E2B15B" strokeWidth="1.5" />
    <path d="M102 45 Q108 42 106 36" stroke="#f39c12" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="60" cy="48" rx="36" ry="30" fill="#FDE08B"/>
    {/* Upward happy ears */}
    <path d="M26 35 C12 20, 10 55, 24 65 Z" fill="#F3C363"/>
    <path d="M94 35 C108 20, 110 55, 96 65 Z" fill="#F3C363"/>
    {/* Happy curved eyes ^ ^ */}
    <path d="M38 45 Q44 36 50 45" stroke="#3B261D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <path d="M70 45 Q76 36 82 45" stroke="#3B261D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    {/* Cheeks */}
    <ellipse cx="32" cy="52" rx="7" ry="5" fill="#FF8A8A" opacity="0.8"/>
    <ellipse cx="88" cy="52" rx="7" ry="5" fill="#FF8A8A" opacity="0.8"/>
    {/* Snout & big happy open mouth */}
    <ellipse cx="60" cy="56" rx="14" ry="9" fill="#FFF3CD"/>
    <ellipse cx="60" cy="53" rx="7" ry="4.5" fill="#3B261D"/>
    <path d="M50 58 Q60 74 70 58 Z" fill="#FF6B6B" stroke="#3B261D" strokeWidth="2" />
    <path d="M56 64 Q60 70 64 64" stroke="#FFF" strokeWidth="2" fill="none" />
  </svg>
);

export const BoneIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.5 4.5a2.121 2.121 0 0 0-3 0l-1.06 1.06a6.03 6.03 0 0 0-4.88 0L9.5 4.5a2.121 2.121 0 0 0-3 3l1.06 1.06a6.03 6.03 0 0 0 0 4.88L6.5 14.5a2.121 2.121 0 1 0 3 3l1.06-1.06a6.03 6.03 0 0 0 4.88 0l1.06 1.06a2.121 2.121 0 0 0 3-3l-1.06-1.06a6.03 6.03 0 0 0 0-4.88l1.06-1.06a2.121 2.121 0 0 0 0-3z" fill="#f39c12"/>
  </svg>
);

export const PawIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="7" cy="6" rx="2.5" ry="3.5" />
    <ellipse cx="12" cy="4" rx="2.5" ry="3.5" />
    <ellipse cx="17" cy="6" rx="2.5" ry="3.5" />
    <ellipse cx="4" cy="11" rx="2" ry="3" />
    <ellipse cx="20" cy="11" rx="2" ry="3" />
    <path d="M6 14 C6 11, 18 11, 18 14 C18 18, 15 21, 12 21 C9 21, 6 18, 6 14 Z" />
  </svg>
);
