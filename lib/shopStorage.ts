// Utilitaires pour gérer les boutiques en localStorage
// Note: En production, utilise un vrai système d'encryption

export interface Shop {
  id: string;
  name: string;
  domain: string;
  accessToken: string;
  currency: string;
  email?: string;
  createdAt: string;
}

const STORAGE_KEY = 'shopify_shops';

// Simple encryption (pour démo - utilise crypto-js en prod)
const encode = (str: string): string => {
  return btoa(encodeURIComponent(str));
};

const decode = (str: string): string => {
  return decodeURIComponent(atob(str));
};

export const getShops = (): Shop[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const decoded = decode(stored);
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Erreur lecture shops:', error);
    return [];
  }
};

export const saveShop = (shop: Omit<Shop, 'id' | 'createdAt'>): Shop => {
  const shops = getShops();
  
  const newShop: Shop = {
    ...shop,
    id: `shop_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  
  shops.push(newShop);
  
  const encoded = encode(JSON.stringify(shops));
  localStorage.setItem(STORAGE_KEY, encoded);
  
  return newShop;
};

export const updateShop = (id: string, updates: Partial<Shop>): void => {
  const shops = getShops();
  const index = shops.findIndex(s => s.id === id);
  
  if (index !== -1) {
    shops[index] = { ...shops[index], ...updates };
    const encoded = encode(JSON.stringify(shops));
    localStorage.setItem(STORAGE_KEY, encoded);
  }
};

export const deleteShop = (id: string): void => {
  const shops = getShops();
  const filtered = shops.filter(s => s.id !== id);
  
  const encoded = encode(JSON.stringify(filtered));
  localStorage.setItem(STORAGE_KEY, encoded);
};

export const getShopById = (id: string): Shop | undefined => {
  const shops = getShops();
  return shops.find(s => s.id === id);
};
