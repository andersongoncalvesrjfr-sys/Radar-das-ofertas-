import React from 'react';
import { Offer, SignalStatus } from '../types';
import { MessageCircle, ThumbsUp, ThumbsDown, Clock, MapPin, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface OfferCardProps {
  key?: string | number;
  offer: Offer;
  onVote: (offer: Offer, type: 'up' | 'down' | 'out') => void | Promise<void>;
  onStoreClick?: (storeId: string) => void;
}

const signalColors: Record<SignalStatus, string> = {
  green: "bg-green-500",
  yellow: "bg-yellow-500",
  grey: "bg-zinc-500"
};

const signalText: Record<SignalStatus, string> = {
  green: "Sinal Forte",
  yellow: "Sinal Oscilante",
  grey: "Sinal Perdido"
};

export function OfferCard({ offer, onVote, onStoreClick }: OfferCardProps) {
  const signalGlow = offer.signal === 'green' ? 'shadow-[0_0_15px_rgba(34,197,94,0.3)]' : 
                    offer.signal === 'yellow' ? 'shadow-[0_0_15px_rgba(234,179,8,0.2)]' : '';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden group hover:border-zinc-700 transition-all",
        signalGlow
      )}
    >
      <div className="relative aspect-video bg-zinc-800 overflow-hidden">
        {offer.photoUrl ? (
          <img 
            src={offer.photoUrl} 
            alt={offer.productName} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-20">
             <MessageCircle size={48} />
          </div>
        )}
        <div className="absolute top-3 right-3 flex items-center gap-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10">
          <div className={cn("w-2 h-2 rounded-full animate-pulse", signalColors[offer.signal])} />
          <span className="text-[10px] font-medium uppercase tracking-wider text-white/90">
            {signalText[offer.signal]}
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-lg text-white line-clamp-1">{offer.productName}</h3>
          <span className="text-xl font-black text-green-400">R$ {offer.price.toFixed(2)}</span>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 text-[10px] font-bold uppercase tracking-wider rounded border border-zinc-700">
            {offer.category}
          </span>
          <button 
            onClick={() => onStoreClick?.(offer.storeId)}
            className="flex items-center gap-1 text-zinc-500 hover:text-green-500 text-[10px] font-medium transition-colors cursor-pointer"
          >
            <MapPin size={10} />
            <span className="line-clamp-1 underline decoration-zinc-800 underline-offset-2">{offer.storeName}</span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
           <div className="flex gap-4">
              <button 
                onClick={() => onVote(offer, 'up')}
                className="flex flex-col items-center gap-1 text-zinc-400 hover:text-green-500 transition-colors group/btn"
              >
                <ThumbsUp size={18} className="group-hover/btn:scale-110 transition-transform" />
                <span className="text-[10px] font-bold uppercase tracking-tighter">Ainda tem</span>
                <span className="text-[10px] font-mono opacity-50">{offer.upVotes}</span>
              </button>
              <button 
                onClick={() => onVote(offer, 'down')}
                className="flex flex-col items-center gap-1 text-zinc-400 hover:text-red-500 transition-colors group/btn"
              >
                <ThumbsDown size={18} className="group-hover/btn:scale-110 transition-transform" />
                <span className="text-[10px] font-bold uppercase tracking-tighter">Ruim</span>
                <span className="text-[10px] font-mono opacity-50">{offer.downVotes}</span>
              </button>
           </div>

           <button 
             onClick={() => onVote(offer, 'out')}
             className="flex flex-col items-center gap-1 text-zinc-500 hover:text-orange-500 transition-colors group/btn"
           >
             <AlertTriangle size={16} className={cn("group-hover/btn:scale-110 transition-transform", (offer.reports || 0) > 0 && "text-orange-500")} />
             <span className="text-[10px] font-bold uppercase tracking-tighter">Acabou</span>
             <span className="text-[10px] font-mono opacity-50">{offer.reports || 0}/3</span>
           </button>
        </div>
      </div>
    </motion.div>
  );
}
