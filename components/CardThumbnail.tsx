import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Card } from '../types';
import { formatPrice, getBestPrice } from '../lib/pokemon-api';
import { getRarityColor, Colors } from '../constants/theme';

export function CardThumbnail({ card }: { card: Card }) {
  const router = useRouter();
  const price = getBestPrice(card);
  const rarityColor = getRarityColor(card.rarity);

  return (
    <Pressable
      onPress={() => router.push(`/card/${card.id}`)}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      {/* Rarity accent strip */}
      <View style={[styles.strip, { backgroundColor: rarityColor }]} />

      <Image source={{ uri: card.images.small }} style={styles.image} contentFit="contain" transition={200} />

      <View style={styles.info}>
        <View>
          <Text style={styles.name} numberOfLines={1}>{card.name}</Text>
          <Text style={styles.set} numberOfLines={1}>{card.set.name}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.number}>#{card.number}/{card.set.printedTotal}</Text>
            {card.rarity && (
              <View style={[styles.rarityPill, { borderColor: rarityColor + '55' }]}>
                <Text style={[styles.rarityText, { color: rarityColor }]}>{card.rarity}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          {card.types && card.types.length > 0 && (
            <View style={styles.typeRow}>
              {card.types.map(t => (
                <View key={t} style={styles.typePill}>
                  <Text style={styles.typeText}>{t}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={styles.priceBox}>
            <Text style={styles.priceLabel}>Market</Text>
            <Text style={styles.price}>{formatPrice(price)}</Text>
          </View>
        </View>
      </View>

      {/* Arrow */}
      <View style={styles.arrow}>
        <Text style={{ color: Colors.textMuted, fontSize: 16 }}>›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    marginBottom: 10,
    marginHorizontal: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  strip: { width: 3, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 },
  image: { width: 72, height: 104 },
  info: { flex: 1, paddingVertical: 12, paddingLeft: 10, paddingRight: 4, justifyContent: 'space-between' },
  name: { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  set: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  number: { color: Colors.textMuted, fontSize: 11 },
  rarityPill: {
    borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1,
  },
  rarityText: { fontSize: 10, fontWeight: '600' },
  footer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 6 },
  typeRow: { flexDirection: 'row', gap: 4 },
  typePill: { backgroundColor: Colors.surface, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  typeText: { color: Colors.textMuted, fontSize: 10, fontWeight: '500' },
  priceBox: { alignItems: 'flex-end' },
  priceLabel: { color: Colors.textMuted, fontSize: 9, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase' },
  price: { color: Colors.gold, fontSize: 16, fontWeight: '800' },
  arrow: { justifyContent: 'center', paddingHorizontal: 8 },
});
