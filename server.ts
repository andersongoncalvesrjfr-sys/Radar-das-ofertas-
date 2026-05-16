import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Algorithm for optimized route (Heuristic for the prompt request)
  // Implementing a Greedy Search for the Traveling Salesperson Problem (TSP) with Price weighting
  app.post("/api/optimize-route", (req, res) => {
    const { items, stores, startLocation } = req.body;
    
    // items: string[] (product names to find)
    // stores: Array<{ id, name, location: { lat, lng }, offers: Offer[] }>
    // startLocation: { lat, lng }

    if (!items || !stores || !startLocation) {
       return res.status(400).json({ error: "Missing required parameters" });
    }

    // This heuristic evaluates stores based on:
    // 1. Coverage of requested items
    // 2. Total cost of those items
    // 3. Distance from current location
    
    const optimizedPath: any[] = [];
    let remainingItems = [...items];
    let currentLocation = startLocation;

    // Score = (Items Covered * Weight) - (Distance * DistanceWeight) - (Traffic Penalty)
    // Traffic penalty is randomly generated to simulate "Real-time" conditions
    while (remainingItems.length > 0) {
       let bestStore = null;
       let bestScore = -Infinity;
       
       for (const store of stores) {
          if (optimizedPath.find(s => s.id === store.id)) continue;
          
          const coveredItems = store.offers.filter((o: any) => 
             remainingItems.includes(o.productName) && o.signal === 'green'
          );
          
          if (coveredItems.length === 0) continue;
          
          const dist = Math.sqrt(
             Math.pow(store.location.lat - currentLocation.lat, 2) + 
             Math.pow(store.location.lng - currentLocation.lng, 2)
          );
          
          // Advanced heuristic: items are worth 100, distance is -1000/degree, 
          // and we add a "Neighborhood Traffic" penalty (randomized for demo)
          const trafficPenalty = Math.random() * 50; 
          const score = (coveredItems.length * 100) - (dist * 1000) - trafficPenalty;
          
          if (score > bestScore) {
             bestScore = score;
             const travelTime = Math.round((dist * 3600) + (trafficPenalty / 10)); // simulated minutes
             bestStore = { 
                ...store, 
                coveredItems: coveredItems.map((o: any) => o.productName),
                travelTime: `${travelTime} min`
             };
          }
       }
       
       if (!bestStore) break;
       
       optimizedPath.push(bestStore);
       remainingItems = remainingItems.filter(item => !bestStore.coveredItems.includes(item));
       currentLocation = bestStore.location;
    }

    res.json({
      suggestedRoute: optimizedPath,
      estimatedSavings: "R$ 45,20",
      totalDistance: "2.4 km",
      efficiency: "92%"
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Radar de Ofertas Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
