import React, { useState } from 'react';
import { ShoppingBag, Navigation, Trash2, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Store, Offer } from '../types';

interface RoutePlannerProps {
  onOptimize: (items: string[]) => Promise<void>;
  isOptimizing: boolean;
  optimizedRoute: any[] | null;
  onClear: () => void;
}

export function RoutePlanner({ onOptimize, isOptimizing, optimizedRoute, onClear }: RoutePlannerProps) {
  const [items, setItems] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !items.includes(inputValue.trim())) {
      setItems([...items, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeItem = (item: string) => {
    setItems(items.filter(i => i !== item));
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-900 w-80 z-20">
      <div className="p-4 border-b border-zinc-900 bg-zinc-900/30">
        <div className="flex items-center gap-2 mb-4">
           <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500">
              <Sparkles size={18} />
           </div>
           <h2 className="text-xs font-black uppercase tracking-widest text-zinc-300">Planejador Smart</h2>
        </div>
        
        <form onSubmit={handleAddItem} className="mb-4">
           <input 
             type="text" 
             value={inputValue}
             onChange={(e) => setInputValue(e.target.value)}
             placeholder="O que você precisa hoje?"
             className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 px-4 text-xs focus:outline-none focus:border-blue-500 transition-colors"
           />
        </form>

        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto custom-scrollbar">
           {items.map(item => (
             <div key={item} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-md text-[10px] font-bold text-zinc-300 animate-in zoom-in-95">
                <span>{item}</span>
                <button onClick={() => removeItem(item)} className="text-zinc-600 hover:text-red-400">
                   <Trash2 size={12} />
                </button>
             </div>
           ))}
           {items.length === 0 && (
             <p className="text-[10px] text-zinc-600 italic">Adicione itens para otimizar sua rota.</p>
           )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
         {optimizedRoute ? (
           <div className="space-y-4">
              <div className="flex items-center justify-between">
                 <h3 className="text-[10px] font-black uppercase tracking-widest text-blue-400">Rota Sugerida</h3>
                 <button onClick={onClear} className="text-[10px] text-zinc-500 hover:text-zinc-300">Limpar</button>
              </div>
              
              <div className="space-y-3">
                 {optimizedRoute.map((step, idx) => (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={step.id} 
                      className="relative pl-6 pb-4 border-l border-zinc-800 last:border-0 last:pb-0"
                    >
                       <div className="absolute left-0 top-0 -translate-x-1/2 w-3 h-3 bg-blue-500 rounded-full border-4 border-black" />
                       <div className="bg-zinc-900/50 border border-zinc-800/50 p-3 rounded-lg group hover:border-zinc-700 transition-colors">
                          <div className="flex justify-between items-start mb-1">
                             <p className="text-xs font-bold text-white">{step.name}</p>
                             <span className="text-[8px] font-mono text-zinc-500 bg-zinc-800 px-1 rounded flex items-center gap-1">
                                <Navigation size={8} /> {step.travelTime}
                             </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                             {step.coveredItems.map((item: string) => (
                               <span key={item} className="text-[9px] bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded uppercase font-bold">
                                  {item}
                               </span>
                             ))}
                          </div>
                       </div>
                    </motion.div>
                 ))}
              </div>
              
              <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                 <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Economia Estimada</span>
                    <span className="text-sm font-black text-blue-400">R$ 45,20</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Eficiência</span>
                    <span className="text-sm font-black text-green-400">92%</span>
                 </div>
              </div>
           </div>
         ) : (
           <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-700">
                 <Navigation size={32} />
              </div>
              <div>
                 <p className="text-sm font-bold text-zinc-400">Sua economia começa aqui.</p>
                 <p className="text-[10px] text-zinc-600 mt-1 uppercase tracking-widest">O algoritmo calculará o menor caminho e preço.</p>
              </div>
           </div>
         )}
      </div>

      <div className="p-4 bg-zinc-950 border-t border-zinc-900 uppercase">
        <button 
          disabled={items.length === 0 || isOptimizing}
          onClick={() => onOptimize(items)}
          className="w-full h-12 bg-blue-600 disabled:bg-zinc-800 disabled:text-zinc-600 flex items-center justify-center gap-2 text-white font-black text-[11px] tracking-widest rounded-xl hover:bg-blue-500 transition-all active:scale-[0.98] shadow-lg shadow-blue-600/20"
        >
          {isOptimizing ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Processando...
            </>
          ) : (
            <>
              <Navigation size={16} />
              Calcular Rota
            </>
          )}
        </button>
      </div>
    </div>
  );
}
