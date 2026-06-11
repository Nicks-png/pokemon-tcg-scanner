import { useState, useCallback } from 'react';
import {
  ActivityIndicator, FlatList, Keyboard,
  Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Card } from '../../types';
import { searchCards } from '../../lib/pokemon-api';
import { CardThumbnail } from '../../components/CardThumbnail';
import { Colors } from '../../constants/theme';

const POPULAR = ['Charizard', 'Pikachu', 'Mewtwo', 'Umbreon', 'Rayquaza', 'Lugia'];

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = useCallback(async (q?: string) => {
    const term = (q ?? query).trim();
    if (!term) return;
    Keyboard.dismiss();
    setQuery(term);
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const { data } = await searchCards(term);
      setCards(data);
    } catch {
      setError('Falha ao buscar cartas. Verifique sua conexão.');
      setCards([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const EmptyState = () => (
    <View style={styles.emptyWrap}>
      {/* Hero Banner */}
      <View style={styles.heroBanner}>
        <Text style={styles.heroEmoji}>⚡</Text>
        <Text style={styles.heroTitle}>Pokémon TCG</Text>
        <Text style={styles.heroSub}>Avalie cartas · Preços de mercado · Sua coleção</Text>
      </View>

      {/* Popular searches */}
      <Text style={styles.sectionLabel}>Buscas populares</Text>
      <View style={styles.chipWrap}>
        {POPULAR.map(name => (
          <Pressable key={name} onPress={() => handleSearch(name)} style={styles.chip}>
            <Text style={styles.chipText}>{name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.input}
            placeholder="Nome da carta, ex: Charizard..."
            placeholderTextColor={Colors.textMuted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => { setQuery(''); setCards([]); setSearched(false); }}>
              <Text style={styles.clearIcon}>✕</Text>
            </Pressable>
          )}
        </View>
        <Pressable onPress={() => handleSearch()} style={styles.searchBtn}>
          <Text style={styles.searchBtnText}>Buscar</Text>
        </Pressable>
      </View>

      {/* Results count */}
      {!loading && cards.length > 0 && (
        <Text style={styles.resultCount}>{cards.length} resultado{cards.length !== 1 ? 's' : ''} para "{query}"</Text>
      )}

      {loading && (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.glow} />
          <Text style={styles.loadingText}>Buscando cartas...</Text>
        </View>
      )}

      {!loading && error ? (
        <View style={styles.errorWrap}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {!loading && searched && cards.length === 0 && !error && (
        <View style={styles.notFoundWrap}>
          <Text style={styles.notFoundEmoji}>🃏</Text>
          <Text style={styles.notFoundTitle}>Nenhuma carta encontrada</Text>
          <Text style={styles.notFoundSub}>Tente outro nome ou verifique a ortografia</Text>
        </View>
      )}

      {!loading && !searched && <EmptyState />}

      {!loading && cards.length > 0 && (
        <FlatList
          data={cards}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <CardThumbnail card={item} />}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.void },
  searchWrap: {
    flexDirection: 'row', gap: 10, paddingHorizontal: 16,
    paddingTop: 16, paddingBottom: 12,
  },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: 14,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 14, height: 48,
  },
  searchIcon: { fontSize: 15, marginRight: 8 },
  input: { flex: 1, color: '#fff', fontSize: 14 },
  clearIcon: { color: Colors.textMuted, fontSize: 14, paddingLeft: 8 },
  searchBtn: {
    backgroundColor: Colors.lumen, borderRadius: 14,
    paddingHorizontal: 18, height: 48,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.lumen, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  searchBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  resultCount: { color: Colors.textMuted, fontSize: 12, paddingHorizontal: 16, marginBottom: 8 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: Colors.textMuted, fontSize: 14 },
  errorWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  errorEmoji: { fontSize: 40 },
  errorText: { color: Colors.error, fontSize: 14, textAlign: 'center' },
  notFoundWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  notFoundEmoji: { fontSize: 52, marginBottom: 8 },
  notFoundTitle: { color: '#fff', fontSize: 17, fontWeight: '600' },
  notFoundSub: { color: Colors.textMuted, fontSize: 13 },
  emptyWrap: { flex: 1 },
  heroBanner: {
    margin: 16, borderRadius: 20, padding: 28,
    backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center',
    shadowColor: Colors.lumen, shadowOpacity: 0.15, shadowRadius: 20, shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  heroEmoji: { fontSize: 48, marginBottom: 12 },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  heroSub: { color: Colors.textMuted, fontSize: 13, marginTop: 6, textAlign: 'center', lineHeight: 20 },
  sectionLabel: { color: Colors.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', paddingHorizontal: 16, marginBottom: 10 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 8 },
  chip: {
    backgroundColor: Colors.card, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8,
    borderWidth: 1, borderColor: Colors.border,
  },
  chipText: { color: Colors.glow, fontSize: 13, fontWeight: '500' },
});
