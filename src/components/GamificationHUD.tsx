import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Zap, Shield, Crown } from 'lucide-react';
import { UserProfile } from '../types';

interface GamificationHUDProps {
  user: UserProfile;
}

export function GamificationHUD({ user }: GamificationHUDProps) {
  const levelIcons: Record<string, any> = {
    "Recruta": Shield,
    "Patrulheiro": Zap,
    "Sargente": Trophy,
    "Comandante": Crown
  };

  const levelThresholds: Record<string, number> = {
    "Recruta": 0,
    "Patrulheiro": 300,
    "Sargente": 1000,
    "Comandante": 3000
  };

  const levels = ["Recruta", "Patrulheiro", "Sargente", "Comandante"];
  const currentIdx = levels.indexOf(user.level);
  const nextLevel = levels[currentIdx + 1] || "Level Máximo";
  const currentThreshold = levelThresholds[user.level];
  const nextThreshold = levelThresholds[nextLevel] || currentThreshold + 5000;
  
  const progress = Math.min(((user.xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100, 100);

  const Icon = levelIcons[user.level] || Shield;

  return (
    <div className="flex items-center gap-4 bg-zinc-950/40 px-6 py-3 rounded-2xl border border-zinc-900 group hover:border-green-500/30 transition-all">
      <div className="relative">
        <div className="w-10 h-10 bg-green-500/5 rounded-xl border border-green-500/20 flex items-center justify-center text-green-500 shadow-[0_0_15px_rgba(34,197,94,0.1)] group-hover:shadow-[0_0_20px_rgba(34,197,94,0.2)] transition-shadow">
          <Icon size={20} />
        </div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-black animate-pulse" />
      </div>
      
      <div className="flex flex-col gap-1.5 min-w-[120px]">
        <div className="flex justify-between items-end">
          <span className="text-[10px] font-black text-white uppercase tracking-tighter line-clamp-1">{user.displayName}</span>
          <span className="text-[9px] font-bold text-green-500 font-mono tracking-tighter bg-green-500/10 px-1.5 rounded">{user.xp} XP</span>
        </div>
        
        <div className="relative">
          <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"
            />
          </div>
        </div>

        <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest text-zinc-600">
           <span>{user.level}</span>
           <span>{nextLevel}</span>
        </div>
      </div>
    </div>
  );
}
