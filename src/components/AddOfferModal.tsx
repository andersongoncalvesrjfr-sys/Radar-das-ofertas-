import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Camera, MapPin, Tag, Plus } from 'lucide-react';
import { Store } from '../types';

interface AddOfferModalProps {
  onClose: () => void;
  stores: Store[];
  onSubmit: (data: any) => void;
}

export function AddOfferModal({ onClose, stores, onSubmit }: AddOfferModalProps) {
  const [formData, setFormData] = useState({
    productName: '',
    price: '',
    category: 'Alimentação',
    storeId: '',
    photoUrl: ''
  });

  const handleStoreChange = (storeId: string) => {
    const store = stores.find(s => s.id === storeId);
    setFormData({
      ...formData,
      storeId,
      neighborhood: store ? (store.neighborhood || 'Outros') : 'Outros'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Plus className="text-green-500" /> Nova Oferta no Radar
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500">
            <X size={20} />
          </button>
        </div>

        <form className="p-6 space-y-4" onSubmit={(e) => {
          e.preventDefault();
          if (!formData.storeId) return alert('Selecione um estabelecimento');
          onSubmit(formData);
        }}>
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Produto</label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
              <input 
                autoFocus
                required
                type="text"
                placeholder="Ex: Arroz Tio João 5kg"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-green-500 transition-colors"
                value={formData.productName}
                onChange={e => setFormData({...formData, productName: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Categoria</label>
              <select 
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-green-500 transition-colors appearance-none"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
              >
                <option value="Alimentação">Alimentação</option>
                <option value="Bebidas">Bebidas</option>
                <option value="Higiene">Higiene</option>
                <option value="Outros">Outros</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Preço (R$)</label>
              <input 
                required
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-green-500 transition-colors"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Estabelecimento</label>
              <select 
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-green-500 transition-colors appearance-none"
                value={formData.storeId}
                onChange={e => handleStoreChange(e.target.value)}
              >
                <option value="">Selecionar...</option>
                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Bairro (Automático)</label>
              <div className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-zinc-400 font-bold">
                 {(formData as any).neighborhood || 'Selecione a loja'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5">URL da Foto (Opcional)</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Camera className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                <input 
                  type="url"
                  placeholder="https://exemplo.com/foto.jpg"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-green-500 transition-colors text-sm"
                  value={formData.photoUrl}
                  onChange={e => setFormData({...formData, photoUrl: e.target.value})}
                />
              </div>
              <button 
                type="button"
                onClick={() => {
                  const items = ['grocery', 'beer', 'shampoo', 'snack', 'coke', 'meat'];
                  const rand = items[Math.floor(Math.random() * items.length)];
                  setFormData({...formData, photoUrl: `https://source.unsplash.com/featured/?${rand}`});
                }}
                className="px-4 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-[10px] font-bold uppercase border border-zinc-700 transition-colors"
              >
                Simular
              </button>
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit"
              className="w-full bg-green-500 hover:bg-green-600 text-black font-bold py-4 rounded-xl transition-all shadow-lg shadow-green-500/20 active:scale-95"
            >
              ATIVAR SINAL NO RADAR (+50 XP)
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
