import React from 'react';
import { Trophy, Medal, Award, MapPin } from 'lucide-react';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';

interface RankingViewProps {
  profiles: UserProfile[];
}

export function RankingView({ profiles }: RankingViewProps) {
  const sortedProfiles = [...profiles].sort((a, b) => b.xp - a.xp);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center justify-center gap-2">
          <Trophy className="text-yellow-500" />
          RANKING VIÇOSA
        </h2>
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest bg-zinc-900 py-1 px-3 rounded-full inline-block">
          PRIMEIRA TEMPORADA: MAIO 2026
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 py-4 border-b border-zinc-900">
         {sortedProfiles.slice(0, 3).map((p, i) => (
           <div key={p.uid} className="flex flex-col items-center gap-2">
              <div className={cn(
                "w-16 h-16 rounded-full border-2 flex items-center justify-center relative",
                i === 0 ? "border-yellow-500 bg-yellow-500/10" : 
                i === 1 ? "border-zinc-400 bg-zinc-400/10" : "border-orange-500 bg-orange-500/10"
              )}>
                 <span className="text-xl font-black text-white">{p.displayName[0]}</span>
                 <div className={cn(
                   "absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-black",
                   i === 0 ? "bg-yellow-500" : i === 1 ? "bg-zinc-400" : "bg-orange-500"
                 )}>
                    {i === 0 ? <Trophy size={12} className="text-black" /> : <Medal size={12} className="text-black" />}
                 </div>
              </div>
              <p className="text-[10px] font-black text-white uppercase trunctate w-full text-center">{p.displayName.split(' ')[0]}</p>
              <p className="text-[9px] font-bold text-zinc-500">{p.xp} XP</p>
           </div>
         ))}
      </div>

      <div className="space-y-2">
        {sortedProfiles.map((p, index) => (
          <div 
            key={p.uid} 
            className="group flex items-center justify-between p-4 bg-zinc-900/50 rounded-xl border border-zinc-800 transition-all hover:bg-zinc-900"
          >
            <div className="flex items-center gap-4">
              <span className="w-6 text-xs font-black text-zinc-600 font-mono">
                #{index + 1}
              </span>
              <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center text-sm font-bold border border-zinc-700">
                 {p.displayName[0]}
              </div>
              <div>
                <p className="text-xs font-black text-white uppercase tracking-tight">{p.displayName}</p>
                <div className="flex items-center gap-1.5">
                   <Award size={10} className="text-green-500" />
                   <p className="text-[9px] font-bold text-zinc-500 uppercase">{p.level}</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-green-500">{p.xp}</p>
              <p className="text-[8px] font-bold text-zinc-600 uppercase">XP TOAL</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-600/10 border border-blue-500/20 p-4 rounded-xl space-y-2">
         <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Premiação da Temporada</h4>
         <p className="text-[11px] text-zinc-400 leading-relaxed">
           Top 10 patrulheiros ganham o badge <span className="text-white font-bold">"Sentinela de Viçosa"</span> e 
           privilégio de <span className="text-white font-bold">Validação Master</span> (voto triplo).
         </p>
      </div>
    </div>
  );
}
