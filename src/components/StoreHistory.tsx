import React from 'react';
import { Store, Offer } from '../types';
import { History, X, Clock, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface StoreHistoryProps {
  store: Store;
  offers: Offer[];
  onClose: () => void;
}

export function StoreHistory({ store, offers, onClose }: StoreHistoryProps) {
  const pastOffers = offers
    .filter(o => o.storeId === store.id && o.signal === 'grey')
    .sort((a, b) => {
      const dateA = a.expiresAt instanceof Date ? a.expiresAt : (a.expiresAt as any).toDate();
      const dateB = b.expiresAt instanceof Date ? b.expiresAt : (b.expiresAt as any).toDate();
      return dateB.getTime() - dateA.getTime();
    });

  const activeOffersCount = offers.filter(o => o.storeId === store.id && o.signal !== 'grey').length;

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-l border-zinc-900 shadow-2xl">
      <div className="p-4 border-b border-zinc-900 flex items-center justify-between bg-zinc-900/50">
        <div>
          <h2 className="text-sm font-black uppercase text-white tracking-widest">{store.name}</h2>
          <p className="text-[10px] text-zinc-500 font-bold uppercase">{store.neighborhood} • {store.address}</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
          <X size={18} className="text-zinc-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-6">
        {/* Active Stats */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800 text-center">
            <span className="block text-[8px] font-black text-zinc-600 uppercase mb-1">Ofertas Ativas</span>
            <span className="text-xl font-black text-green-500">{activeOffersCount}</span>
          </div>
          <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800 text-center">
            <span className="block text-[8px] font-black text-zinc-600 uppercase mb-1">Total Histórico</span>
            <span className="text-xl font-black text-blue-500">{pastOffers.length + activeOffersCount}</span>
          </div>
        </div>

        {/* History List */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <History size={16} className="text-zinc-500" />
            <h3 className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Histórico de Ofertas</h3>
          </div>

          {pastOffers.length === 0 ? (
            <div className="text-center py-10 px-4 border-2 border-dashed border-zinc-900 rounded-xl">
              <Clock size={32} className="mx-auto text-zinc-800 mb-2" />
              <p className="text-[10px] text-zinc-600 font-bold uppercase">Nenhum histórico encontrado</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pastOffers.map(offer => {
                const expiredDate = offer.expiresAt instanceof Date ? offer.expiresAt : (offer.expiresAt as any).toDate();
                return (
                  <div key={offer.id} className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3 hover:bg-zinc-900 transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-black text-zinc-300 group-hover:text-white transition-colors">{offer.productName}</span>
                      <span className="text-xs font-black text-zinc-500">R$ {offer.price.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Tag size={10} className="text-zinc-600" />
                        <span className="text-[8px] font-bold text-zinc-600 uppercase">{offer.category}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={10} className="text-red-500/50" />
                        <span className="text-[8px] font-bold text-red-500/50 uppercase">
                          Expirou em {expiredDate.toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
