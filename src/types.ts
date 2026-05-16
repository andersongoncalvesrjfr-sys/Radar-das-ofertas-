export type Category = 'Alimentação' | 'Bebidas' | 'Higiene' | 'Outros';
export type Neighborhood = 'Centro' | 'UFV' | 'Ramos' | 'João Brás' | 'Clélia' | 'Outros';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  xp: number;
  level: string;
  createdAt: any;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  neighborhood: Neighborhood;
  location: { lat: number; lng: number };
}

export type SignalStatus = 'green' | 'yellow' | 'grey';

export interface Offer {
  id: string;
  storeId: string;
  storeName: string;
  productName: string;
  price: number;
  category: Category;
  neighborhood: Neighborhood;
  photoUrl?: string;
  creatorId: string;
  createdAt: any;
  expiresAt: any;
  signal: SignalStatus;
  upVotes: number;
  downVotes: number;
  reports: number;
}

export interface UserVote {
  offerId: string;
  userId: string;
  vote: 'up' | 'down' | 'out';
  createdAt: any;
}
