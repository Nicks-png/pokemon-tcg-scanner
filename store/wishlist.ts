import { create } from 'zustand';
import { Card, WishlistEntry } from '../types';
import { getWishlist, addToWishlist, removeFromWishlist } from '../lib/storage';
import { getBestPrice } from '../lib/pokemon-api';

interface WishlistStore {
  entries: Record<string, WishlistEntry>;
  loaded: boolean;
  load: () => Promise<void>;
  add: (card: Card) => Promise<void>;
  remove: (cardId: string) => Promise<void>;
  has: (cardId: string) => boolean;
  totalEstimated: () => number;
}

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  entries: {},
  loaded: false,

  load: async () => {
    const entries = await getWishlist();
    set({ entries, loaded: true });
  },

  add: async (card) => {
    await addToWishlist(card);
    const entries = await getWishlist();
    set({ entries });
  },

  remove: async (cardId) => {
    await removeFromWishlist(cardId);
    const entries = await getWishlist();
    set({ entries });
  },

  has: (cardId) => !!get().entries[cardId],

  totalEstimated: () => {
    return Object.values(get().entries).reduce((acc, entry) => {
      return acc + (getBestPrice(entry.card) ?? 0);
    }, 0);
  },
}));
