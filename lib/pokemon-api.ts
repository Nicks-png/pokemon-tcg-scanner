import { Card, CardSet } from '../types';

const BASE_URL = 'https://api.pokemontcg.io/v2';
const API_KEY = process.env.EXPO_PUBLIC_POKEMON_TCG_API_KEY ?? '';

const headers: Record<string, string> = API_KEY ? { 'X-Api-Key': API_KEY } : {};

async function fetchApi<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, { headers });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function searchCards(query: string, page = 1, pageSize = 20): Promise<{ data: Card[]; totalCount: number }> {
  const q = encodeURIComponent(`name:"${query}*"`);
  const res = await fetchApi<{ data: Card[]; totalCount: number }>(
    `/cards?q=${q}&page=${page}&pageSize=${pageSize}&orderBy=name`
  );
  return res;
}

export async function getCardById(id: string): Promise<Card> {
  const res = await fetchApi<{ data: Card }>(`/cards/${id}`);
  return res.data;
}

export async function searchCardsByQuery(q: string, page = 1, pageSize = 20): Promise<{ data: Card[]; totalCount: number }> {
  const res = await fetchApi<{ data: Card[]; totalCount: number }>(
    `/cards?q=${encodeURIComponent(q)}&page=${page}&pageSize=${pageSize}&orderBy=name`
  );
  return res;
}

export async function getSets(): Promise<CardSet[]> {
  const res = await fetchApi<{ data: CardSet[] }>('/sets?orderBy=-releaseDate&pageSize=250');
  return res.data;
}

export async function getCardsBySet(setId: string, page = 1, pageSize = 20): Promise<{ data: Card[]; totalCount: number }> {
  const q = encodeURIComponent(`set.id:${setId}`);
  const res = await fetchApi<{ data: Card[]; totalCount: number }>(
    `/cards?q=${q}&page=${page}&pageSize=${pageSize}&orderBy=number`
  );
  return res;
}

export function getBestPrice(card: Card): number | null {
  const prices = card.tcgplayer?.prices;
  if (!prices) return null;
  const variants = Object.values(prices);
  const markets = variants.map(v => v?.market).filter((v): v is number => v != null);
  if (markets.length === 0) return null;
  return Math.max(...markets);
}

export function formatPrice(price: number | null | undefined): string {
  if (price == null) return '—';
  return `$${price.toFixed(2)}`;
}
