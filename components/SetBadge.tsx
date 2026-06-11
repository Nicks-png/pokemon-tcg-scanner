import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { CardSet } from '../types';
import { Colors } from '../constants/theme';

export function SetBadge({ set }: { set: CardSet }) {
  return (
    <View style={styles.container}>
      <Image source={{ uri: set.images.symbol }} style={styles.icon} contentFit="contain" />
      <Text style={styles.label}>{set.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  icon: { width: 18, height: 18, marginRight: 6 },
  label: { color: Colors.glow, fontSize: 12, fontWeight: '500' },
});
