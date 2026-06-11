import AsyncStorage from '@react-native-async-storage/async-storage';
import { Card, CollectionEntry, WishlistEntry } from '../types';

const COLLECTION_KEY = '@ptcg:collection';
const WISHLIST_KEY = '@ptcg:wishlist';

async function load<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

async function save(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

// --- Collection ---

export async function getCollection(): Promise<Record<string, CollectionEntry>> {
  return load<Record<string, CollectionEntry>>(COLLECTION_KEY, {});
}

export async function addToCollection(card: Card, quantity = 1): Promise<void> {
  const col = await getCollection();
  if (col[card.id]) {
    col[card.id].quantity += quantity;
  } else {
    col[card.id] = { cardId: card.id, card, quantity, addedAt: new Date().toISOString() };
  }
  await save(COLLECTION_KEY, col);
}

export async function removeFromCollection(cardId: string): Promise<void> {
  const col = await getCollection();
  delete col[cardId];
  await save(COLLECTION_KEY, col);
}

export async function updateCollectionQuantity(cardId: string, quantity: number): Promise<void> {
  const col = await getCollection();
  if (!col[cardId]) return;
  if (quantity <= 0) {
    delete col[cardId];
  } else {
    col[cardId].quantity = quantity;
  }
  await save(COLLECTION_KEY, col);
}

// --- Wishlist ---

export async function getWishlist(): Promise<Record<string, WishlistEntry>> {
  return load<Record<string, WishlistEntry>>(WISHLIST_KEY, {});
}

export async function addToWishlist(card: Card): Promise<void> {
  const wl = await getWishlist();
  if (!wl[card.id]) {
    wl[card.id] = { cardId: card.id, card, addedAt: new Date().toISOString() };
  }
  await save(WISHLIST_KEY, wl);
}

export async function removeFromWishlist(cardId: string): Promise<void> {
  const wl = await getWishlist();
  delete wl[cardId];
  await save(WISHLIST_KEY, wl);
}
