export const Colors = {
  void: '#07070F',
  surface: '#0F0F1A',
  card: '#16162A',
  border: '#1E1E35',
  lumen: '#6B44CC',
  glow: '#C4A8FF',
  gold: '#FFD700',
  text: '#FFFFFF',
  textMuted: '#8A8A9A',
  rare: '#4A90D9',
  uncommon: '#5FAD56',
  common: '#8A8A9A',
  error: '#FF5252',
  success: '#4CAF50',
};

export const Rarity = {
  'Common': Colors.common,
  'Uncommon': Colors.uncommon,
  'Rare': Colors.rare,
  'Rare Holo': Colors.rare,
  'Rare Ultra': Colors.gold,
  'Rare Secret': Colors.gold,
  'Rare Rainbow': '#FF6EC7',
  'Amazing Rare': '#FF6EC7',
  'Rare VMAX': Colors.lumen,
  'Rare V': Colors.lumen,
} as Record<string, string>;

export const getRarityColor = (rarity?: string): string => {
  if (!rarity) return Colors.common;
  return Rarity[rarity] ?? Colors.common;
};
