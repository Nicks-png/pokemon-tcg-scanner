import { create } from 'zustand';
import { Card, CollectionEntry } from '../types';
import {
  getCollection,
  addToCollection,
  removeFromCollection,
  updateCollectionQuantity,
} from '../lib/storage';
import { getBestPrice } from '../lib/pokemon-api';

interface CollectionStore {
  entries: Record<string, CollectionEntry>;
  loaded: boolean;
  load: () => Promise<void>;
  add: (card: Card, qty?: number) => Promise<void>;
  remove: (cardId: string) => Promise<void>;
  updateQty: (cardId: string, qty: number) => Promise<void>;
  has: (cardId: string) => boolean;
  totalValue: () => number;
}

export const useCollectionStore = create<CollectionStore>((set, get) => ({
  entries: {},
  loaded: false,

  load: async () => {
    const entries = await getCollection();
    set({ entries, loaded: true });
  },

  add: async (card, qty = 1) => {
    await addToCollection(card, qty);
    const entries = await getCollection();
    set({ entries });
  },

  remove: async (cardId) => {
    await removeFromCollection(cardId);
    const entries = await getCollection();
    set({ entries });
  },

  updateQty: async (cardId, qty) => {
    await updateCollectionQuantity(cardId, qty);
    const entries = await getCollection();
    set({ entries });
  },

  has: (cardId) => !!get().entries[cardId],

  totalValue: () => {
    return Object.values(get().entries).reduce((acc, entry) => {
      const price = getBestPrice(entry.card) ?? 0;
      return acc + price * entry.quantity;
    }, 0);
  },
}));
