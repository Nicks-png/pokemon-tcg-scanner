import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useWishlistStore } from '../../store/wishlist';
import { CardThumbnail } from '../../components/CardThumbnail';
import { formatPrice } from '../../lib/pokemon-api';
import { Colors } from '../../constants/theme';

export default function WishlistScreen() {
  const entries = useWishlistStore(s => s.entries);
  const remove = useWishlistStore(s => s.remove);
  const totalEstimated = useWishlistStore(s => s.totalEstimated);

  const items = Object.values(entries).sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
  );

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>⭐</Text>
          <Text style={styles.emptyTitle}>Wishlist vazia</Text>
          <Text style={styles.emptyHint}>Adicione cartas que você quer comprar{'\n'}para estimar o custo total da lista.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Stats header */}
      <View style={styles.statsHeader}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{items.length}</Text>
          <Text style={styles.statLabel}>Cartas na lista</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: Colors.gold }]}>{formatPrice(totalEstimated())}</Text>
          <Text style={styles.statLabel}>Custo estimado</Text>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={i => i.cardId}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View>
            <CardThumbnail card={item.card} />
            <View style={styles.removeRow}>
              <Pressable onPress={() => Alert.alert('Remover', `Remover ${item.card.name} da wishlist?`, [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Remover', style: 'destructive', onPress: () => remove(item.cardId) },
              ])}>
                <Text style={styles.removeText}>✕ Remover da wishlist</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.void },
  empty: { flex: 1, backgroundColor: Colors.void, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyCard: {
    backgroundColor: Colors.card, borderRadius: 20, borderWidth: 1,
    borderColor: Colors.border, padding: 36, alignItems: 'center', width: '100%',
  },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptyHint: { color: Colors.textMuted, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  statsHeader: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderColor: Colors.border,
    paddingVertical: 16, paddingHorizontal: 8,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: '#fff', fontSize: 20, fontWeight: '800' },
  statLabel: { color: Colors.textMuted, fontSize: 10, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.border, marginVertical: 4 },
  removeRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 20, marginBottom: 8, marginTop: -2 },
  removeText: { color: Colors.error, fontSize: 12, fontWeight: '500' },
});
