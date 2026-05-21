// app/(tabs)/explore.tsx
// ─────────────────────────────────────────────────────────────────────────────
// ExploreScreen — usa useGames() de hooks/igdb.ts
// Toda a lógica de fetch, filtro e favoritos está no hook.
// ─────────────────────────────────────────────────────────────────────────────

import { ThemedText } from '@/components/ui/themed-text';
import { GENRE_FILTERS, type ExploreGame, type GenreFilter, useGames } from '@/hooks/igdb';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ── Helpers ───────────────────────────────────────────────────────────────────

const GENRE_PT: Record<string, string> = {
  'Action':             'Ação',
  'Adventure':          'Aventura',
  'Role-playing (RPG)': 'RPG',
  'Shooter':            'Tiro',
  'Strategy':           'Estratégia',
  'Simulator':          'Simulação',
  'MOBA':               'MOBA',
};

const tr          = (g: string) => GENRE_PT[g] ?? g;
const SAFE_URL_RE = /^https:\/\/(www\.)?(igdb\.com|gamerpower\.com)\//;

function safeOpen(url: unknown): void {
  if (typeof url !== 'string' || !SAFE_URL_RE.test(url)) return;
  Linking.openURL(url);
}

// ── Card de jogo ──────────────────────────────────────────────────────────────

const GameCard = React.memo(function GameCard({
  item,
  isFavorite,
  onFavorite,
}: {
  item:       ExploreGame;
  isFavorite: boolean;
  onFavorite: (id: number) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => safeOpen(item.url)}
      activeOpacity={0.85}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={{ fontSize: 28 }}>🎮</Text>
        </View>
      )}

      <View style={styles.genreBadge}>
        <Text style={styles.genreBadgeText}>{tr(item.genre)}</Text>
      </View>

      <View style={styles.info}>
        <ThemedText type="defaultSemiBold" style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </ThemedText>

        <View style={styles.cardMeta}>
          {item.rating > 0 && (
            <Text style={styles.ratingTag}>⭐ {(item.rating / 20).toFixed(1)}</Text>
          )}
          {item.hypes > 0 && (
            <Text style={styles.hypesTag}>🔥 {item.hypes}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.favButton, isFavorite && styles.favButtonActive]}
          onPress={() => onFavorite(item.id)}
        >
          <Text style={styles.favButtonText}>
            {isFavorite ? '⭐ Favoritado' : '☆ Favoritar'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.igdbButton} onPress={() => safeOpen(item.url)}>
          <Text style={styles.igdbButtonText}>▶ Ver no IGDB</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

// ── Tela principal ────────────────────────────────────────────────────────────

export default function ExploreScreen() {
  const router = useRouter();
  const {
    filteredGames,
    loading,
    favorites,
    search,
    selectedGenre,
    favoritesOnly,
    handleSearch,
    handleGenre,
    toggleFavorite,
    toggleFavoritesFilter,
    refresh,
  } = useGames();

  const renderItem = ({ item }: { item: ExploreGame }) => (
    <GameCard
      item={item}
      isFavorite={favorites.includes(item.id)}
      onFavorite={toggleFavorite}
    />
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        {/* Cabeçalho */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/')}>
            <Text style={styles.backButton}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.mainTitle}>Seção de Jogos</Text>
          <Text style={styles.subtitle}>
            {loading ? 'Carregando...' : `${filteredGames.length} jogos exibidos`}
          </Text>
        </View>

        {/* Busca */}
        <View style={styles.searchRow}>
          <Text style={styles.searchIcon}>🔎</Text>
          <TextInput
            placeholder="Buscar jogo..."
            placeholderTextColor="#9d4edd"
            value={search}
            onChangeText={handleSearch}
            style={styles.search}
          />
        </View>

        {/* Favoritos */}
        <TouchableOpacity
          style={[styles.favFilterButton, favoritesOnly && styles.favFilterButtonActive]}
          onPress={toggleFavoritesFilter}
        >
          <Text style={styles.favFilterText}>
            {favoritesOnly ? '⭐ Mostrando Favoritos' : '☆ Ver Favoritos'}
          </Text>
        </TouchableOpacity>

        {/* Filtros de gênero */}
        <FlatList
          data={GENRE_FILTERS as unknown as GenreFilter[]}
          horizontal
          keyExtractor={item => item}
          showsHorizontalScrollIndicator={false}
          style={styles.genreList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.genreChip, selectedGenre === item && styles.genreChipActive]}
              onPress={() => handleGenre(item)}
            >
              <Text style={[styles.genreChipText, selectedGenre === item && styles.genreChipTextActive]}>
                {item === 'Todos' ? 'Todos' : tr(item)}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Lista */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#c77dff" />
            <Text style={styles.loadingText}>Buscando Jogos...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredGames}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.list}
            refreshing={loading}
            onRefresh={refresh}
            renderItem={renderItem}
            extraData={favorites}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={styles.emptyText}>Nenhum jogo encontrado.</Text>
                <Text style={styles.emptySubText}>Tente outro termo ou filtro.</Text>
              </View>
            }
            removeClippedSubviews
            maxToRenderPerBatch={10}
            windowSize={5}
            initialNumToRender={10}
            getItemLayout={(_, index) => ({ length: 144, offset: 144 * index, index })}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

// ── Estilos ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea:          { flex: 1, backgroundColor: '#120024' },
  container:         { flex: 1, paddingHorizontal: 20, paddingTop: 16, backgroundColor: '#120024' },

  header:            { marginBottom: 16 },
  backButton:        { color: '#c77dff', fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  mainTitle:         { color: '#c77dff', fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
  subtitle:          { color: '#9d4edd', fontSize: 12, marginTop: 4, textAlign: 'center' },

  searchRow:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e0040', borderRadius: 10, borderWidth: 1, borderColor: '#3c096c', paddingHorizontal: 10, marginBottom: 10 },
  searchIcon:        { fontSize: 16, marginRight: 6 },
  search:            { flex: 1, paddingVertical: 10, color: '#e0aaff', fontSize: 14 },

  favFilterButton:       { alignSelf: 'flex-start', backgroundColor: '#1e0040', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 10, borderWidth: 1, borderColor: '#3c096c' },
  favFilterButtonActive: { backgroundColor: '#7b2cbf', borderColor: '#c77dff' },
  favFilterText:         { color: '#e0aaff', fontSize: 12, fontWeight: 'bold' },

  genreList:         { marginBottom: 10, height: 40, flexGrow: 0 },
  genreChip:         { backgroundColor: '#1e0040', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8, borderWidth: 1, borderColor: '#3c096c' },
  genreChipActive:   { backgroundColor: '#7b2cbf', borderColor: '#c77dff' },
  genreChipText:     { color: '#9d4edd', fontSize: 12 },
  genreChipTextActive: { color: '#fff', fontWeight: 'bold' },

  loadingContainer:  { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText:       { color: '#9d4edd', fontSize: 14, fontWeight: 'bold' },

  list:              { paddingBottom: 20 },

  card:              { flexDirection: 'row', backgroundColor: '#240046', marginBottom: 14, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#3c096c', elevation: 6, shadowColor: '#9d4edd', shadowOpacity: 0.3, shadowRadius: 6, width: '100%' },
  image:             { width: 110, height: 130 },
  imagePlaceholder:  { backgroundColor: '#1e0040', justifyContent: 'center', alignItems: 'center' },
  genreBadge:        { position: 'absolute', top: 6, left: 6, backgroundColor: '#7b2cbf', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  genreBadgeText:    { color: '#fff', fontSize: 9, fontWeight: 'bold' },

  info:              { flex: 1, padding: 10, justifyContent: 'space-between' },
  cardTitle:         { color: '#e0aaff', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  cardMeta:          { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  ratingTag:         { color: '#f4d03f', fontSize: 11 },
  hypesTag:          { color: '#ff6b6b', fontSize: 11 },

  favButton:         { backgroundColor: '#1e0040', borderRadius: 6, paddingVertical: 4, paddingHorizontal: 8, alignSelf: 'flex-start', marginBottom: 6, borderWidth: 1, borderColor: '#3c096c' },
  favButtonActive:   { backgroundColor: '#7b2cbf', borderColor: '#c77dff' },
  favButtonText:     { color: '#e0aaff', fontSize: 11, fontWeight: 'bold' },
  igdbButton:        { backgroundColor: '#7b2cbf', borderRadius: 6, paddingVertical: 5, paddingHorizontal: 10, alignSelf: 'flex-start' },
  igdbButtonText:    { color: '#fff', fontSize: 11, fontWeight: 'bold' },

  emptyContainer:    { alignItems: 'center', marginTop: 60, gap: 8 },
  emptyEmoji:        { fontSize: 40 },
  emptyText:         { color: '#e0aaff', fontSize: 16, fontWeight: 'bold' },
  emptySubText:      { color: '#9d4edd', fontSize: 13 },
});