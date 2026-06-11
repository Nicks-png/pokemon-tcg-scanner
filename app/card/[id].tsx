import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Card } from '../../types';
import { getCardById } from '../../lib/pokemon-api';
import { PriceDisplay } from '../../components/PriceDisplay';
import { SetBadge } from '../../components/SetBadge';
import { useCollectionStore } from '../../store/collection';
import { useWishlistStore } from '../../store/wishlist';
import { getRarityColor, Colors } from '../../constants/theme';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const inCollection = useCollectionStore(s => s.has(id));
  const addToCollection = useCollectionStore(s => s.add);
  const removeFromCollection = useCollectionStore(s => s.remove);
  const inWishlist = useWishlistStore(s => s.has(id));
  const addToWishlist = useWishlistStore(s => s.add);
  const removeFromWishlist = useWishlistStore(s => s.remove);

  useEffect(() => {
    getCardById(id)
      .then(data => { setCard(data); navigation.setOptions({ title: data.name }); })
      .catch(() => setError('Falha ao carregar carta.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={Colors.glow} />
      <Text style={{ color: Colors.textMuted, marginTop: 12 }}>Carregando carta...</Text>
    </View>
  );
  if (error || !card) return (
    <View style={styles.center}>
      <Text style={{ fontSize: 40, marginBottom: 12 }}>⚠️</Text>
      <Text style={{ color: Colors.error }}>{error || 'Carta não encontrada'}</Text>
    </View>
  );

  const prices = card.tcgplayer?.prices;
  const rarityColor = getRarityColor(card.rarity);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Card image with glow */}
      <View style={styles.imageSection}>
        <View style={[styles.imageGlow, { shadowColor: rarityColor }]}>
          <Image source={{ uri: card.images.large }} style={styles.cardImage} contentFit="contain" transition={300} />
        </View>
      </View>

      <View style={styles.content}>
        {/* Name + badges */}
        <Text style={styles.cardName}>{card.name}</Text>
        <View style={styles.badgeRow}>
          <SetBadge set={card.set} />
          {card.rarity && (
            <View style={[styles.rarityBadge, { borderColor: rarityColor + '55', backgroundColor: rarityColor + '15' }]}>
              <Text style={[styles.rarityText, { color: rarityColor }]}>{card.rarity}</Text>
            </View>
          )}
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatBox label="Número" value={`#${card.number}/${card.set.printedTotal}`} />
          {card.hp && <StatBox label="HP" value={card.hp} accent={Colors.error} />}
          {card.types && <StatBox label="Tipo" value={card.types.join(' / ')} />}
        </View>

        {/* Artist */}
        {card.artist && (
          <Text style={styles.artist}>🎨 Arte por {card.artist}</Text>
        )}

        {/* Prices section */}
        <Text style={styles.sectionTitle}>💰 Preços TCGPlayer</Text>
        {prices ? (
          <>
            {prices.holofoil && <PriceDisplay label="Holofoil" prices={prices.holofoil} />}
            {prices.normal && <PriceDisplay label="Normal" prices={prices.normal} />}
            {prices.reverseHolofoil && <PriceDisplay label="Reverse Holo" prices={prices.reverseHolofoil} />}
            {!prices.holofoil && !prices.normal && !prices.reverseHolofoil && (
              <View style={styles.noPrice}>
                <Text style={{ color: Colors.textMuted, fontSize: 13 }}>Sem dados de preço disponíveis</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.noPrice}>
            <Text style={{ color: Colors.textMuted, fontSize: 13 }}>Sem dados de preço disponíveis</Text>
          </View>
        )}

        {/* Action buttons */}
        <Text style={styles.sectionTitle}>📋 Gerenciar</Text>
        <View style={styles.actionRow}>
          <Pressable
            style={[styles.actionBtn, inCollection ? styles.actionActive : styles.actionInactive]}
            onPress={() => inCollection ? removeFromCollection(card.id) : addToCollection(card)}
          >
            <Text style={styles.actionIcon}>{inCollection ? '✓' : '+'}</Text>
            <Text style={styles.actionLabel}>{inCollection ? 'Na Coleção' : 'Coleção'}</Text>
          </Pressable>

          <Pressable
            style={[styles.actionBtn, inWishlist ? styles.wishlistActive : styles.actionInactive]}
            onPress={() => inWishlist ? removeFromWishlist(card.id) : addToWishlist(card)}
          >
            <Text style={styles.actionIcon}>⭐</Text>
            <Text style={[styles.actionLabel, inWishlist && { color: Colors.gold }]}>
              {inWishlist ? 'Na Wishlist' : 'Wishlist'}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function StatBox({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <View style={statStyles.box}>
      <Text style={statStyles.label}>{label}</Text>
      <Text style={[statStyles.value, accent ? { color: accent } : {}]}>{value}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  box: {
    flex: 1, backgroundColor: Colors.card, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.border,
    paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center',
  },
  label: { color: Colors.textMuted, fontSize: 10, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4 },
  value: { color: '#fff', fontSize: 13, fontWeight: '700', textAlign: 'center' },
});

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.void },
  center: { flex: 1, backgroundColor: Colors.void, alignItems: 'center', justifyContent: 'center' },
  imageSection: {
    backgroundColor: Colors.surface,
    paddingVertical: 32,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  imageGlow: {
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 8 },
    elevation: 20,
  },
  cardImage: { width: 220, height: 308, borderRadius: 12 },
  content: { padding: 16 },
  cardName: { color: '#fff', fontSize: 24, fontWeight: '800', letterSpacing: -0.5, marginBottom: 10 },
  badgeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 14 },
  rarityBadge: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  rarityText: { fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  artist: { color: Colors.textMuted, fontSize: 12, marginBottom: 20, fontStyle: 'italic' },
  sectionTitle: { color: '#fff', fontSize: 15, fontWeight: '700', marginBottom: 12, marginTop: 8 },
  noPrice: {
    backgroundColor: Colors.card, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 16, alignItems: 'center', marginBottom: 12,
  },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionBtn: {
    flex: 1, borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 8, borderWidth: 1,
  },
  actionInactive: { backgroundColor: Colors.card, borderColor: Colors.border },
  actionActive: { backgroundColor: Colors.lumen + '22', borderColor: Colors.lumen },
  wishlistActive: { backgroundColor: Colors.gold + '15', borderColor: Colors.gold },
  actionIcon: { fontSize: 16 },
  actionLabel: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
