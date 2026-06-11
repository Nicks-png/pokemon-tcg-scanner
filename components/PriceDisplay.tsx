import { StyleSheet, Text, View } from 'react-native';
import { CardPrice } from '../types';
import { Colors } from '../constants/theme';
import { formatPrice } from '../lib/pokemon-api';

function PriceRow({ label, value }: { label: string; value?: number }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: value ? Colors.gold : Colors.textMuted }]}>
        {formatPrice(value)}
      </Text>
    </View>
  );
}

export function PriceDisplay({ label, prices }: { label: string; prices?: CardPrice }) {
  if (!prices) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{label}</Text>
      <PriceRow label="Preço de Mercado" value={prices.market} />
      <PriceRow label="Mínimo" value={prices.low} />
      <PriceRow label="Médio" value={prices.mid} />
      <PriceRow label="Máximo" value={prices.high} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 12,
  },
  title: { color: '#fff', fontSize: 15, fontWeight: '600', marginBottom: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  label: { color: Colors.textMuted, fontSize: 13 },
  value: { fontSize: 13, fontWeight: '600' },
});
