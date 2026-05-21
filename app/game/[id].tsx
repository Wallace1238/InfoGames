// app/game/[id].tsx
import { fetchGameById } from '@/hooks/igdb';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Dimensions, Linking,
  Platform, ScrollView, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: W } = Dimensions.get('window');

const GENRE_PT: Record<string, string> = {
  'Action': 'Ação', 'Adventure': 'Aventura', 'Role-playing (RPG)': 'RPG',
  'Strategy': 'Estratégia', 'Shooter': 'Tiro', 'Simulator': 'Simulação', 'MOBA': 'MOBA',
};
const tr = (g: string) => GENRE_PT[g] ?? g;

type GameDetail = Awaited<ReturnType<typeof fetchGameById>>;

export default function GameDetailScreen() {
  const { id }  = useLocalSearchParams<{ id: string }>();
  const router  = useRouter();
  const [game,    setGame]    = useState<GameDetail>(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx,  setImgIdx]  = useState(0);

  useEffect(() => {
    if (!id) return;
    fetchGameById(Number(id))
      .then(setGame)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <View style={{ flex: 1, backgroundColor: '#120024', justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#c77dff" />
      <Text style={{ color: '#9d4edd', marginTop: 12 }}>Carregando jogo…</Text>
    </View>
  );

  if (!game) return (
    <View style={{ flex: 1, backgroundColor: '#120024', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#ff6b6b', fontSize: 16 }}>Jogo não encontrado.</Text>
      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
        <Text style={{ color: '#c77dff' }}>← Voltar</Text>
      </TouchableOpacity>
    </View>
  );

  const rating  = Math.min(Math.max(game.rating ?? 0, 0), 100);
  const rColor  = rating >= 75 ? '#00f5d4' : rating >= 50 ? '#f4d03f' : '#ff6b6b';
  const shots   = (game.screenshots ?? []).filter(Boolean) as string[];

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Screenshots carrossel */}
        <View style={s.imgWrap}>
          {shots.length > 0
            ? <Image source={{ uri: shots[imgIdx] }} style={s.hero} contentFit="cover" />
            : <View style={[s.hero, { backgroundColor: '#1e0040', justifyContent: 'center', alignItems: 'center' }]}><Text style={{ fontSize: 60 }}>🎮</Text></View>
          }
          <View style={{ position: 'absolute', top: 14, left: 14 }}>
            <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
              <Text style={s.backText}>← Voltar</Text>
            </TouchableOpacity>
          </View>
          {shots.length > 1 && (
            <View style={s.shotDots}>
              {shots.map((_, i) => (
                <TouchableOpacity key={i} onPress={() => setImgIdx(i)}>
                  <View style={[s.shotDot, i === imgIdx && s.shotDotActive]} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={s.body}>

          {/* Capa + info principal */}
          <View style={s.topRow}>
            {game.cover && (
              <Image source={{ uri: game.cover }} style={s.cover} contentFit="cover" />
            )}
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={s.title}>{game.name}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {game.genre ? (
                  <View style={s.pill}>
                    <Text style={s.pillText}>{tr(game.genre)}</Text>
                  </View>
                ) : null}
                {game.developer ? (
                  <View style={[s.pill, { borderColor: '#9d4edd55' }]}>
                    <Text style={[s.pillText, { color: '#9d4edd' }]}>🏢 {game.developer}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={{ color: '#9d4edd', fontSize: 12 }}>📅 {game.released}</Text>
            </View>
          </View>

          {/* Rating */}
          {rating > 0 && (
            <View style={s.ratingBox}>
              <View style={[s.ratingCircle, { borderColor: rColor }]}>
                <Text style={[s.ratingNum, { color: rColor }]}>{rating.toFixed(0)}</Text>
                <Text style={{ color: rColor, fontSize: 9, fontWeight: '700' }}>/ 100</Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ color: '#e0aaff', fontWeight: '700', fontSize: 13 }}>
                  {rating >= 75 ? '⭐ Muito Bom' : rating >= 50 ? '👍 Bom' : '👎 Fraco'}
                </Text>
                <Text style={{ color: '#9d4edd', fontSize: 11 }}>
                  Baseado em {game.ratingCount} avaliações
                </Text>
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {[1,2,3,4,5].map(i => (
                    <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= Math.round(rating / 20) ? rColor : '#3c096c' }} />
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Resumo */}
          {game.summary ? (
            <View style={s.card}>
              <Text style={s.cardLabel}>📖 Sobre o Jogo</Text>
              <Text style={s.summary}>{game.summary}</Text>
            </View>
          ) : null}

          {/* Botão IGDB */}
          <TouchableOpacity
            style={s.igdbBtn}
            onPress={() => Linking.openURL(game.igdbUrl)}
            activeOpacity={0.8}
          >
            <Text style={s.igdbBtnText}>🌐 Ver na IGDB</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: '#120024' },
  imgWrap: { position: 'relative' },
  hero:    { width: W, height: 240 },
  backBtn: { backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  backText:{ color: '#c77dff', fontWeight: '700', fontSize: 13 },
  shotDots:{ position: 'absolute', bottom: 10, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  shotDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)' },
  shotDotActive: { backgroundColor: '#c77dff', width: 18 },

  body:    { padding: 20, gap: 16 },

  topRow:  { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  cover:   { width: 90, height: 126, borderRadius: 12, borderWidth: 1, borderColor: '#3c096c' },
  title:   { color: '#e0aaff', fontSize: 18, fontWeight: '900', lineHeight: 24 },
  pill:    { backgroundColor: '#7b2cbf22', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: '#c77dff55' },
  pillText:{ color: '#e0aaff', fontSize: 10, fontWeight: '700' },

  ratingBox:    { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: '#1e0040', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#3c096c' },
  ratingCircle: { width: 64, height: 64, borderRadius: 32, borderWidth: 3, justifyContent: 'center', alignItems: 'center' },
  ratingNum:    { fontSize: 22, fontWeight: '900' },

  card:      { backgroundColor: '#1e0040', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#3c096c' },
  cardLabel: { color: '#c77dff', fontSize: 13, fontWeight: '800', marginBottom: 8 },
  summary:   { color: '#9d4edd', fontSize: 13, lineHeight: 20 },

  igdbBtn:     { backgroundColor: '#7b2cbf', borderRadius: 14, paddingVertical: 15, alignItems: 'center', borderWidth: 1, borderColor: '#c77dff', marginBottom: 20, ...Platform.select({ ios: { shadowColor: '#9d4edd', shadowOpacity: 0.4, shadowRadius: 14 }, android: { elevation: 10 } }) },
  igdbBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});