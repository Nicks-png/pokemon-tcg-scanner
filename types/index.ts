export interface CardPrice {
  low?: number;
  mid?: number;
  high?: number;
  market?: number;
  directLow?: number;
}

export interface CardPrices {
  normal?: CardPrice;
  holofoil?: CardPrice;
  reverseHolofoil?: CardPrice;
  '1stEditionHolofoil'?: CardPrice;
}

export interface CardSet {
  id: string;
  name: string;
  series: string;
  printedTotal: number;
  total: number;
  releaseDate: string;
  images: {
    symbol: string;
    logo: string;
  };
}

export interface Card {
  id: string;
  name: string;
  supertype: string;
  subtypes?: string[];
  hp?: string;
  types?: string[];
  number: string;
  artist?: string;
  rarity?: string;
  set: CardSet;
  images: {
    small: string;
    large: string;
  };
  tcgplayer?: {
    url: string;
    updatedAt: string;
    prices?: CardPrices;
  };
  cardmarket?: {
    url: string;
    updatedAt: string;
    prices?: {
      averageSellPrice?: number;
      lowPrice?: number;
      trendPrice?: number;
      germanProLow?: number;
      suggestedPrice?: number;
      reverseHoloSell?: number;
      reverseHoloLow?: number;
      reverseHoloTrend?: number;
      lowPriceExPlus?: number;
      avg1?: number;
      avg7?: number;
      avg30?: number;
      reverseHoloAvg1?: number;
      reverseHoloAvg7?: number;
      reverseHoloAvg30?: number;
    };
  };
  nationalPokedexNumbers?: number[];
  legalities?: Record<string, string>;
}

export interface CollectionEntry {
  cardId: string;
  card: Card;
  quantity: number;
  addedAt: string;
}

export interface WishlistEntry {
  cardId: string;
  card: Card;
  addedAt: string;
}

export interface SearchFilters {
  name?: string;
  setId?: string;
  types?: string[];
  rarity?: string;
}
