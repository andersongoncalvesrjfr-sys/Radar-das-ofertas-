/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut,
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp, 
  query, 
  where, 
  orderBy,
  handleFirestoreError,
  OperationType,
  limit
} from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { UserProfile, Store, Offer, SignalStatus, Category, Neighborhood } from './types';
import { MapView } from './components/Map';
import { OfferCard } from './components/OfferCard';
import { RankingView } from './components/RankingView';
import { AddOfferModal } from './components/AddOfferModal';
import { RoutePlanner } from './components/RoutePlanner';
import { Radar, Navigation, List, Bell, Shield, LogIn, LogOut, Search, Plus, Sparkles, X, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { GamificationHUD } from './components/GamificationHUD';
import { StoreHistory } from './components/StoreHistory';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'map' | 'list' | 'ranking'>('map');
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<'All' | Neighborhood>('All');
  const [isRoutePlannerOpen, setIsRoutePlannerOpen] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState<any[] | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [notifications, setNotifications] = useState<string[]>([]);

  const heatmapData = useMemo(() => ({
    type: 'FeatureCollection',
    features: stores.map(store => ({
      type: 'Feature',
      properties: {
        id: store.id,
        name: store.name,
        isSelected: selectedStore?.id === store.id,
        offerCount: offers.filter(o => o.storeId === store.id && o.signal !== 'grey').length
      },
      geometry: {
        type: 'Point',
        coordinates: [store.location.lng, store.location.lat]
      }
    }))
  }), [stores, offers, selectedStore]);

  // Auth & Profile Listener
  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const userDoc = doc(db, 'users', u.uid);
        const snap = await getDoc(userDoc);
        if (!snap.exists()) {
          const newProfile = {
            uid: u.uid,
            displayName: u.displayName || 'Anônimo',
            email: u.email || '',
            xp: 0,
            level: 'Recruta',
            createdAt: serverTimestamp()
          };
          await setDoc(userDoc, newProfile);
          setProfile(newProfile as any);
        } else {
          setProfile(snap.data() as UserProfile);
        }
      } else {
        setProfile(null);
      }
    });
  }, []);

  // Real-time Stores & Offers
  useEffect(() => {
    if (!user) return;
    
    const qStores = query(collection(db, 'stores'), orderBy('name'));
    const unsubStores = onSnapshot(qStores, async (snap) => {
      setStores(snap.docs.map(d => ({ id: d.id, ...d.data() } as Store)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'stores'));

    const qOffers = query(collection(db, 'offers'), orderBy('createdAt', 'desc'));
    const unsubOffers = onSnapshot(qOffers, async (snap) => {
      setOffers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Offer)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'offers'));

    const qProfiles = query(collection(db, 'users'), limit(50));
    const unsubProfiles = onSnapshot(qProfiles, (snap) => {
      setProfiles(snap.docs.map(doc => doc.data() as UserProfile));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'users'));

    return () => {
      unsubStores();
      unsubOffers();
      unsubProfiles();
    };
  }, [user]);

  // Geolocation & Geofencing
  useEffect(() => {
    if (!navigator.geolocation) return;
    
    const watchId = navigator.geolocation.watchPosition((pos) => {
      const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setUserLocation(loc);

      offers.forEach(offer => {
        const store = stores.find(s => s.id === offer.storeId);
        if (store) {
          const dist = getDistance(loc, store.location);
          if (dist < 500 && offer.signal === 'green') {
            const exp = offer.expiresAt instanceof Date ? offer.expiresAt : (offer.expiresAt as any).toDate();
            const timeRemaining = exp.getTime() - Date.now();
            if (timeRemaining > 0 && timeRemaining < 30 * 60 * 1000) {
               triggerNotification(`⚡ Rápido! ${offer.productName} no ${offer.storeName} expira em breve!`);
            }
          }
        }
      });
    }, (err) => console.error(err), { enableHighAccuracy: true });

    const interval = setInterval(() => {
       const now = Date.now();
       offers.forEach(async (offer) => {
          if (offer.signal === 'grey') return;
          const exp = offer.expiresAt instanceof Date ? offer.expiresAt : (offer.expiresAt as any).toDate();
          if (exp.getTime() < now) {
             const offerDoc = doc(db, 'offers', offer.id);
             try {
                await updateDoc(offerDoc, { signal: 'grey' });
             } catch (e) {}
          }
       });
    }, 60000);

    return () => {
       navigator.geolocation.clearWatch(watchId);
       clearInterval(interval);
    };
  }, [offers, stores]);

  const getDistance = (p1: any, p2: any) => {
    const R = 6371e3;
    const φ1 = p1.lat * Math.PI/180;
    const φ2 = p2.lat * Math.PI/180;
    const Δφ = (p2.lat-p1.lat) * Math.PI/180;
    const Δλ = (p2.lng-p1.lng) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; 
  };

  const triggerNotification = (msg: string) => {
     setNotifications(prev => [msg, ...prev].slice(0, 5));
  };

  const filteredOffers = useMemo(() => {
    return offers.filter(o => {
      const matchCategory = selectedCategory === 'All' || o.category === selectedCategory;
      const matchNeighborhood = selectedNeighborhood === 'All' || o.neighborhood === selectedNeighborhood;
      return matchCategory && matchNeighborhood;
    });
  }, [offers, selectedCategory, selectedNeighborhood]);

  const awardXP = async (amount: number) => {
    if (!user || !profile) return;
    const newXP = profile.xp + amount;
    let newLevel = profile.level;
    if (newXP > 3000) newLevel = "Comandante";
    else if (newXP > 1000) newLevel = "Sargente";
    else if (newXP > 300) newLevel = "Patrulheiro";

    const userDoc = doc(db, 'users', user.uid);
    await updateDoc(userDoc, { xp: newXP, level: newLevel });
    setProfile({ ...profile, xp: newXP, level: newLevel });
  };

  const handleOptimize = async (items: string[]) => {
     setIsOptimizing(true);
     try {
        const response = await fetch('/api/optimize-route', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({
              items,
              stores: stores.map(s => ({
                 ...s,
                 offers: offers.filter(o => o.storeId === s.id)
              })),
              startLocation: userLocation || { lat: -22.9068, lng: -43.1729 }
           })
        });
        const data = await response.json();
        if (data.suggestedRoute) {
           setOptimizedRoute(data.suggestedRoute);
           triggerNotification('Rota otimizada calculada!');
        }
     } catch (err) {
        console.error(err);
        triggerNotification('Erro ao calcular rota.');
     } finally {
        setIsOptimizing(false);
     }
  };

  const handleAddOffer = async (data: any) => {
    if (!user) return;
    const store = stores.find(s => s.id === data.storeId);
    try {
      await addDoc(collection(db, 'offers'), {
        ...data,
        price: parseFloat(data.price),
        storeName: store?.name || 'Loja Desconhecida',
        creatorId: user.uid,
        createdAt: serverTimestamp(),
        expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2h
        signal: 'green',
        upVotes: 0,
        downVotes: 0,
        reports: 0
      });
      awardXP(50);
      setIsModalOpen(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'offers');
    }
  };

  const handleVote = async (offer: Offer, type: 'up' | 'down' | 'out') => {
    if (!user) return;
    const offerDoc = doc(db, 'offers', offer.id);
    const verificationDoc = doc(db, 'offers', offer.id, 'verifications', user.uid);

    try {
      if (userLocation) {
         const store = stores.find(s => s.id === offer.storeId);
         if (store) {
            const dist = getDistance(userLocation, store.location);
            if (dist > 50) {
               triggerNotification('Aproxime-se da loja para validar!');
               return;
            }
         }
      } else {
         triggerNotification('Localização necessária!');
         return;
      }

      const vSnap = await getDoc(verificationDoc);
      if (vSnap.exists()) {
        triggerNotification('Você já validou esta oferta!');
        return;
      }

      const updates: any = {};
      if (type === 'up') {
        updates.upVotes = (offer.upVotes || 0) + 1;
        if (offer.signal === 'yellow') updates.signal = 'green';
        const currentExp = offer.expiresAt instanceof Date ? offer.expiresAt : (offer.expiresAt as any).toDate();
        updates.expiresAt = new Date(Math.min(currentExp.getTime() + 30*60000, Date.now() + 120*60000));
      }
      if (type === 'down') {
        updates.downVotes = (offer.downVotes || 0) + 1;
        if ((offer.upVotes || 0) < ((offer.downVotes || 0) + 1) + 2) updates.signal = 'yellow';
      }
      if (type === 'out') {
        updates.reports = (offer.reports || 0) + 1;
        if (updates.reports >= 3) updates.signal = 'grey';
      }
      
      await setDoc(verificationDoc, {
        offerId: offer.id,
        userId: user.uid,
        vote: type,
        createdAt: serverTimestamp()
      });
      
      await updateDoc(offerDoc, updates);
      awardXP(type === 'out' ? 20 : type === 'up' ? 10 : 5);
      triggerNotification(`Contribuição enviada!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `offers/${offer.id}`);
    }
  };

  const handleRadarScan = () => {
    if (navigator.geolocation) {
      triggerNotification('Sincronizando com o satélite...');
      
      navigator.geolocation.getCurrentPosition((pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        
        setTimeout(() => {
           // Filter active offers within 5km for a more realistic "nearby" scan
           const nearbyActive = offers.filter(o => {
              if (o.signal === 'grey') return false;
              const store = stores.find(s => s.id === o.storeId);
              if (!store) return false;
              return getDistance(loc, store.location) < 5000; // 5km radius
           }).length;
           
           triggerNotification(`${nearbyActive} ofertas ativas encontradas na área atual.`);
        }, 1200);
      }, (err) => {
        triggerNotification('Erro ao acessar GPS.');
      });
    } else {
      triggerNotification('Geolocalização indisponível.');
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black p-6 relative overflow-hidden text-center">
        <Radar className="text-green-500 mb-8 animate-pulse" size={60} />
        <h1 className="text-4xl font-black text-white mb-4 uppercase tracking-tighter">Radar de Ofertas</h1>
        <p className="text-zinc-400 mb-8 max-w-sm">Economia inteligente e colaborativa em tempo real para Viçosa.</p>
        <button 
          onClick={() => signInWithPopup(auth, googleProvider)}
          className="bg-white text-black font-black py-4 px-10 rounded-2xl flex items-center gap-3 active:scale-95 transition-all"
        >
          <LogIn size={20} /> Entrar com Google
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-black text-white overflow-hidden">
      <header className="h-16 p-4 flex items-center justify-between border-b border-zinc-900 bg-black/50 backdrop-blur-md z-50">
        <div className="flex items-center gap-2">
           <Radar className="text-green-500" size={24} />
           <span className="font-black uppercase tracking-tighter text-sm">Radar Viçosa</span>
        </div>
        <div className="flex items-center gap-4">
           {profile && <GamificationHUD user={profile} />}
           <button 
             onClick={() => signOut(auth)}
             className="w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-500 hover:text-red-500 hover:bg-zinc-800 transition-colors"
             title="Sair"
           >
             <LogOut size={16} />
           </button>
        </div>
      </header>

      <main className="flex-1 relative flex">
         <div className={cn("flex-1", activeTab !== 'map' && "hidden lg:block")}>
           <MapView 
             stores={stores} 
             onStoreSelect={setSelectedStore} 
             selectedStore={selectedStore} 
             userLocation={userLocation} 
             optimizedRoute={optimizedRoute} 
             showHeatmap={showHeatmap} 
             onToggleHeatmap={() => setShowHeatmap(!showHeatmap)}
             onRadarScan={handleRadarScan}
             heatmapData={heatmapData}
           />
         </div>

         <AnimatePresence>
            {isRoutePlannerOpen && (
              <motion.div initial={{ x: -400 }} animate={{ x: 0 }} exit={{ x: -400 }} className="absolute left-0 top-0 bottom-0 z-40 w-96 hidden lg:block">
                <RoutePlanner onOptimize={handleOptimize} isOptimizing={isOptimizing} optimizedRoute={optimizedRoute} onClear={() => setOptimizedRoute(null)} />
              </motion.div>
            )}
         </AnimatePresence>

         <aside className={cn("w-full lg:w-96 flex flex-col bg-zinc-950 border-l border-zinc-900 z-30 transition-transform", activeTab === 'map' && "translate-y-full lg:translate-y-0")}>
            {selectedStore ? (
              <StoreHistory 
                store={selectedStore} 
                offers={offers} 
                onClose={() => setSelectedStore(null)} 
              />
            ) : activeTab === 'ranking' ? (
              <RankingView profiles={profiles} />
            ) : (
              <>
                <div className="p-4 border-b border-zinc-900 flex flex-col gap-3">
                   <div className="flex items-center gap-2">
                     <div className="relative flex-1">
                       <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                       <input type="text" placeholder="Buscar..." className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 pl-10 pr-4 text-xs" />
                     </div>
                     <button onClick={() => setIsRoutePlannerOpen(!isRoutePlannerOpen)} className={cn("w-10 h-10 rounded-lg flex items-center justify-center border", isRoutePlannerOpen ? "bg-blue-600 border-blue-500" : "bg-zinc-900 border-zinc-800")}>
                        <Sparkles size={20} />
                     </button>
                   </div>
                   <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                      {['All', 'Centro', 'UFV', 'Ramos', 'João Brás'].map(b => (
                        <button key={b} onClick={() => setSelectedNeighborhood(b as any)} className={cn("px-3 py-1 rounded-full text-[10px] font-bold uppercase whitespace-nowrap", selectedNeighborhood === b ? "bg-blue-600" : "bg-zinc-900")}>
                           {b}
                        </button>
                      ))}
                   </div>
                   <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                      {['All', 'Alimentação', 'Bebidas', 'Higiene', 'Outros'].map(c => (
                        <button key={c} onClick={() => setSelectedCategory(c as any)} className={cn("px-3 py-1 rounded-full text-[10px] font-bold uppercase whitespace-nowrap", selectedCategory === c ? "bg-green-600" : "bg-zinc-900")}>
                           {c}
                        </button>
                      ))}
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-600 uppercase">Mapa de Calor</span>
                      <button onClick={() => setShowHeatmap(!showHeatmap)} className={cn("w-10 h-5 rounded-full relative transition-colors", showHeatmap ? "bg-green-500" : "bg-zinc-800")}>
                         <div className={cn("absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-all", showHeatmap && "translate-x-5")} />
                      </button>
                   </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                   {filteredOffers.map(o => (
                     <OfferCard 
                       key={o.id} 
                       offer={o} 
                       onVote={handleVote} 
                       onStoreClick={(id) => {
                         const store = stores.find(s => s.id === id);
                         if (store) setSelectedStore(store);
                       }}
                     />
                   ))}
                </div>
              </>
            )}
            <div className="p-4 bg-zinc-900/50">
               <button onClick={() => setIsModalOpen(true)} className="w-full h-14 bg-green-500 text-black font-black uppercase rounded-xl flex items-center justify-center gap-2">
                  <Plus size={20} /> Oferta
               </button>
            </div>
         </aside>
      </main>

      <nav className="h-20 bg-zinc-950 border-t border-zinc-900 flex lg:hidden items-center justify-around px-6 z-50">
        <button onClick={() => setActiveTab('map')} className={cn("flex flex-col items-center gap-1", activeTab === 'map' ? "text-green-500" : "text-zinc-500")}>
           <Navigation size={22} /> <span className="text-[10px] font-bold">RADAR</span>
        </button>
        <button onClick={() => setIsModalOpen(true)} className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center -translate-y-6 border-4 border-black text-black shadow-xl">
           <Plus size={28} />
        </button>
        <button onClick={() => setActiveTab('list')} className={cn("flex flex-col items-center gap-1", activeTab === 'list' ? "text-green-500" : "text-zinc-500")}>
           <List size={22} /> <span className="text-[10px] font-bold">LISTA</span>
        </button>
        <button onClick={() => setActiveTab('ranking')} className={cn("flex flex-col items-center gap-1", activeTab === 'ranking' ? "text-green-500" : "text-zinc-500")}>
           <Trophy size={22} /> <span className="text-[10px] font-bold">RANKING</span>
        </button>
      </nav>

      <AnimatePresence>
        {isModalOpen && (
          <AddOfferModal 
            onClose={() => setIsModalOpen(false)} 
            stores={stores} 
            onSubmit={handleAddOffer} 
          />
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {notifications.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed top-20 right-4 z-[100] w-64 space-y-2">
            {notifications.map((n, i) => (
              <div key={i} className="bg-zinc-900 border-l-4 border-green-500 p-3 rounded shadow-2xl text-[10px] font-bold text-white uppercase">
                {n}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
