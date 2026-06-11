import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useCollectionStore } from '../../store/collection';
import { CardThumbnail } from '../../components/CardThumbnail';
import { formatPrice } from '../../lib/pokemon-api';
import { Colors } from '../../constants/theme';

export default function CollectionScreen() {
  const entries = useCollectionStore(s => s.entries);
  const remove = useCollectionStore(s => s.remove);
  const updateQty = useCollectionStore(s => s.updateQty);
  const totalValue = useCollectionStore(s => s.totalValue);

  const items = Object.values(entries).sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
  );

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>📦</Text>
          <Text style={styles.emptyTitle}>Coleção vazia</Text>
          <Text style={styles.emptyHint}>Busque cartas e adicione-as{'\n'}para ver o valor total do seu acervo.</Text>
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
          <Text style={styles.statLabel}>Cartas únicas</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{Object.values(entries).reduce((s, e) => s + e.quantity, 0)}</Text>
          <Text style={styles.statLabel}>Total de cópias</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: Colors.gold }]}>{formatPrice(totalValue())}</Text>
          <Text style={styles.statLabel}>Valor estimado</Text>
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
            <View style={styles.qtyRow}>
              <View style={styles.qtyControls}>
                <Pressable
                  style={styles.qtyBtn}
                  onPress={() => updateQty(item.cardId, item.quantity - 1)}
                >
                  <Text style={styles.qtyBtnText}>−</Text>
                </Pressable>
                <Text style={styles.qty}>{item.quantity}×</Text>
                <Pressable
                  style={[styles.qtyBtn, { backgroundColor: Colors.lumen, borderColor: Colors.lumen }]}
                  onPress={() => updateQty(item.cardId, item.quantity + 1)}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </Pressable>
              </View>
              <Pressable onPress={() => Alert.alert('Remover', `Remover ${item.card.name} da coleção?`, [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Remover', style: 'destructive', onPress: () => remove(item.cardId) },
              ])}>
                <Text style={styles.removeText}>Remover</Text>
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
  qtyRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, marginBottom: 8, marginTop: -2,
  },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  qtyBtnText: { color: '#fff', fontSize: 17, fontWeight: '600', lineHeight: 20 },
  qty: { color: '#fff', fontSize: 14, fontWeight: '700', minWidth: 28, textAlign: 'center' },
  removeText: { color: Colors.error, fontSize: 12, fontWeight: '500' },
});
