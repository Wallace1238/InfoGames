// app/(tabs)/index.tsx
import type { GameLancamento, GamePopular, GameTendencia } from '@/components/types/game';
import ParallaxScrollView from '@/components/ui/parallax-scroll-view';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { GameTheme, useGameTheme } from '@/constants/theme';
import { useFetchLancamentos, useFetchPopulares, useFetchTendencias, usePolling } from '@/hooks/igdb';
import '@/lib/firebase';
import { Image } from 'expo-image';
import { Link, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { getAuth, signOut } from 'firebase/auth';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, Dimensions,
  Platform, ScrollView, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = SCREEN_W - 48;

const POLL_MS = Object.freeze({
  populares:   60_000,   // atualiza a cada 1 min
  tendencias:  60_000,
  lancamentos: 60_000,
});

const GENRE_PT: Record<string, string> = {
  'Action': 'Ação', 'Adventure': 'Aventura', 'Role-playing (RPG)': 'RPG',
  'Strategy': 'Estratégia', 'Shooter': 'Tiro', 'Simulator': 'Simulação', 'MOBA': 'MOBA',
};
const tr = (g: string) => GENRE_PT[g] ?? g;
const fmtRating = (r: number) => (r / 20).toFixed(1);

function sanitize(value: unknown, fallback = '', maxLen = 200): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}
function clampRating(r: unknown): number {
  if (typeof r !== 'number' || !Number.isFinite(r)) return 0;
  return Math.min(Math.max(r, 0), 100);
}

// ── Átomos ────────────────────────────────────────────────────────────────────

function SectionTitle({ label, onRefresh }: { label: string; onRefresh?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <Text style={{ color: '#c77dff', fontSize: 15, fontWeight: '800' }}>{label}</Text>
      {onRefresh && (
        <TouchableOpacity onPress={onRefresh} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={{ color: '#9d4edd', fontSize: 18 }}>↻</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function RatingBadge({ score }: { score: number }) {
  const s = clampRating(score);
  const color = s >= 75 ? '#00f5d4' : s >= 50 ? '#f4d03f' : '#ff6b6b';
  return (
    <View style={{ backgroundColor: color + '22', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, borderWidth: 1, borderColor: color + '66' }}>
      <Text style={{ color, fontSize: 10, fontWeight: '800' }}>{s.toFixed(0)}</Text>
    </View>
  );
}

function Stars({ score }: { score: number }) {
  const s = clampRating(score);
  const filled = Math.round(s / 20);
  return (
    <Text style={{ color: '#f4d03f', fontSize: 10 }}>
      {'★'.repeat(filled)}{'☆'.repeat(5 - filled)} {fmtRating(s)}
    </Text>
  );
}

function GenrePill({ genre }: { genre: string }) {
  const label = sanitize(genre, '', 40);
  if (!label) return null;
  return (
    <View style={{ backgroundColor: '#7b2cbf22', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: '#c77dff55' }}>
      <Text style={{ color: '#e0aaff', fontSize: 10, fontWeight: '700' }}>{tr(label)}</Text>
    </View>
  );
}

function Skeleton() {
  return (
    <View style={{ flexDirection: 'row', gap: 10, paddingVertical: 16, alignItems: 'center' }}>
      <ActivityIndicator color="#c77dff" size="small" />
      <Text style={{ color: '#9d4edd', fontSize: 13 }}>Carregando…</Text>
    </View>
  );
}

// ── Carrossel de Populares ────────────────────────────────────────────────────

function PopularesCarrossel({ games, loading, refresh }: {
  games: GamePopular[] | null; loading: boolean; refresh: () => void;
}) {
  const [active, setActive] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const router = useRouter();

  useEffect(() => {
    if (!games?.length) return;
    const t = setInterval(() => {
      setActive(prev => {
        const next = (prev + 1) % games.length;
        scrollRef.current?.scrollTo({ x: next * CARD_W, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(t);
  }, [games]);

  if (loading && !games) return (
    <View style={{ height: 220, borderRadius: 18, backgroundColor: '#1e0040', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#3c096c' }}>
      <ActivityIndicator color="#c77dff" size="large" />
      <Text style={{ color: '#9d4edd', marginTop: 8, fontSize: 13 }}>Carregando populares…</Text>
    </View>
  );
  if (!games?.length) return null;

  return (
    <View style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Text style={{ color: '#c77dff', fontSize: 15, fontWeight: '800' }}>🏆 Populares Agora</Text>
        <TouchableOpacity onPress={refresh} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={{ color: '#9d4edd', fontSize: 18 }}>↻</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W}
        decelerationRate="fast"
        onMomentumScrollEnd={e => setActive(Math.round(e.nativeEvent.contentOffset.x / CARD_W))}
      >
        {games.map((game, i) => (
          <TouchableOpacity
            key={game.id}
            style={[popS.card, { width: CARD_W }]}
            onPress={() => router.push(`/game/${game.id}`)}
            activeOpacity={0.85}
          >
            {game.screenshot
              ? <Image source={{ uri: game.screenshot }} style={popS.screenshot} contentFit="cover" />
              : <View style={[popS.screenshot, { backgroundColor: '#1e0040', justifyContent: 'center', alignItems: 'center' }]}><Text style={{ fontSize: 40 }}>🎮</Text></View>
            }
            <View style={popS.overlay} />
            <View style={popS.badge}>
              <Text style={popS.badgeText}>🏆 #{i + 1} POPULAR</Text>
            </View>
            <View style={popS.info}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {game.cover && <Image source={{ uri: game.cover }} style={popS.cover} contentFit="cover" />}
                <View style={{ flex: 1 }}>
                  <Text style={popS.title} numberOfLines={1}>{sanitize(game.name, '', 80)}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <GenrePill genre={game.genre} />
                    {game.rating > 0 && <RatingBadge score={game.rating} />}
                    <Text style={{ color: '#9d4edd', fontSize: 10 }}>👥 {game.ratingCount}</Text>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={popS.dots}>
        {games.map((_, i) => (
          <View key={i} style={[popS.dot, i === active && popS.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const popS = StyleSheet.create({
  card:       { borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: '#3c096c' },
  screenshot: { width: '100%', height: 200 },
  overlay:    { position: 'absolute', bottom: 0, left: 0, right: 0, height: 110, backgroundColor: 'rgba(18,0,36,0.82)' },
  badge:      { position: 'absolute', top: 10, left: 10, backgroundColor: '#7b2cbf', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText:  { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  info:       { position: 'absolute', bottom: 14, left: 14, right: 14 },
  cover:      { width: 38, height: 52, borderRadius: 7 },
  title:      { color: '#e0aaff', fontSize: 14, fontWeight: '800' },
  dots:       { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot:        { width: 6, height: 6, borderRadius: 3, backgroundColor: '#3c096c' },
  dotActive:  { backgroundColor: '#c77dff', width: 18 },
});

// ── TendenciaRow ──────────────────────────────────────────────────────────────

function TendenciaRow({ game, rank }: { game: GameTendencia; rank: number }) {
  const router  = useRouter();
  const hypes   = typeof game.hypes === 'number' ? Math.max(0, game.hypes) : 0;
  const rating  = clampRating(game.rating);
  const bar     = Math.min(100, (hypes / 200) * 100);
  const anim    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: bar / 100, duration: 700, delay: Math.min(rank, 20) * 90, useNativeDriver: false }).start();
  }, [bar]);

  const barWidth = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <TouchableOpacity
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }}
      activeOpacity={0.7}
      onPress={() => router.push(`/game/${game.id}`)}
    >
      <Text style={{ color: '#9d4edd', fontSize: 11, fontWeight: '800', width: 20, textAlign: 'center' }}>#{rank + 1}</Text>
      {game.cover
        ? <Image source={{ uri: game.cover }} style={{ width: 44, height: 44, borderRadius: 8 }} contentFit="cover" />
        : <View style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: '#1e0040', justifyContent: 'center', alignItems: 'center' }}><Text style={{ fontSize: 18 }}>🎮</Text></View>
      }
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
          <Text style={{ color: '#e0aaff', fontSize: 13, fontWeight: '700', flex: 1 }} numberOfLines={1}>{sanitize(game.name, 'Sem título', 80)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ color: '#ff6b6b', fontSize: 10, fontWeight: '800' }}>🔥 {hypes}</Text>
            {rating > 0 && <RatingBadge score={rating} />}
          </View>
        </View>
        <Text style={{ color: '#9d4edd', fontSize: 10, marginBottom: 5 }}>{tr(sanitize(game.genre, '', 40))}</Text>
        <View style={{ backgroundColor: '#3c096c', borderRadius: 4, height: 3, overflow: 'hidden' }}>
          <Animated.View style={{ height: '100%', width: barWidth, backgroundColor: '#ff6b6b', borderRadius: 4 }} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ── LancamentoCard ────────────────────────────────────────────────────────────

function LancamentoCard({ game }: { game: GameLancamento }) {
  const router = useRouter();
  const rating = clampRating(game.rating);
  return (
    <TouchableOpacity
      style={{ width: 145, backgroundColor: '#240046', borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#3c096c' }}
      activeOpacity={0.8}
      onPress={() => router.push(`/game/${game.id}`)}
    >
      {game.cover
        ? <Image source={{ uri: game.cover }} style={{ width: '100%', height: 84 }} contentFit="cover" />
        : <View style={{ width: '100%', height: 84, backgroundColor: '#1e0040', justifyContent: 'center', alignItems: 'center' }}><Text style={{ fontSize: 26 }}>🎮</Text></View>
      }
      <View style={{ position: 'absolute', top: 7, right: 7, backgroundColor: '#f4d03f', borderRadius: 5, paddingHorizontal: 5, paddingVertical: 2 }}>
        <Text style={{ color: '#000', fontSize: 9, fontWeight: '800' }}>NOVO</Text>
      </View>
      <View style={{ padding: 9, gap: 3 }}>
        <Text style={{ color: '#e0aaff', fontSize: 12, fontWeight: '800' }} numberOfLines={1}>{sanitize(game.name, 'Sem título', 80)}</Text>
        <Text style={{ color: '#9d4edd', fontSize: 10 }}>{tr(sanitize(game.genre, '', 40))}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 3 }}>
          <Text style={{ color: '#9d4edd', fontSize: 10 }}>{sanitize(game.released, '', 20)}</Text>
          {rating > 0 && <Stars score={rating} />}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function cardBase() {
  return {
    backgroundColor: '#240046', borderRadius: 18 as const, padding: 18,
    marginHorizontal: 4, marginBottom: 20, borderWidth: 1 as const,
    borderColor: '#3c096c', elevation: 6, shadowColor: '#9d4edd',
    shadowOpacity: 0.3, shadowRadius: 6,
  };
}

// ── HomeScreen ────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const C      = useGameTheme();
  const s      = makeStyles(C);
  const router = useRouter();

  async function handleLogout() {
    await signOut(getAuth());
    router.replace('/login');
  }

  const fetchPopulares   = useFetchPopulares();
  const fetchTendencias  = useFetchTendencias();
  const fetchLancamentos = useFetchLancamentos();

  const { data: populares,   loading: lPop,  refresh: rPop  } = usePolling(fetchPopulares,   POLL_MS.populares);
  const { data: tendencias,  loading: lTend, refresh: rTend } = usePolling(fetchTendencias,  POLL_MS.tendencias);
  const { data: lancamentos, loading: lLanc, refresh: rLanc } = usePolling(fetchLancamentos, POLL_MS.lancamentos);

  return (
    <View style={s.root}>
      <StatusBar style="light" />
      <ParallaxScrollView
        headerBackgroundColor={{ light: '#120024', dark: '#120024' }}
        headerImage={<Image source={require('@/assets/images/header-fps.png')} style={s.headerImg} contentFit="cover" />}
      >
        <ThemedView style={s.titleBar}>
          <ThemedText style={s.titleText}>InfoGames</ThemedText>
          <TouchableOpacity onPress={handleLogout} style={s.logoutBtn}>
            <Text style={s.logoutText}>Sair</Text>
          </TouchableOpacity>
        </ThemedView>

        <PopularesCarrossel games={populares} loading={lPop} refresh={rPop} />

        <View style={cardBase()}>
          <SectionTitle label="📈 Em Alta" onRefresh={rTend} />
          {lTend && !tendencias
            ? <Skeleton />
            : (tendencias ?? []).slice(0, 10).map((g: GameTendencia, i: number) => (
                <TendenciaRow key={g.id} game={g} rank={i} />
              ))
          }
        </View>

        <View style={s.section}>
          <SectionTitle label="🚀 Lançamentos Recentes" onRefresh={rLanc} />
          {lLanc && !lancamentos ? <Skeleton /> : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
              {(lancamentos ?? []).slice(0, 20).map((g: GameLancamento) => (
                <LancamentoCard key={g.id} game={g} />
              ))}
            </ScrollView>
          )}
        </View>

        <ThemedView style={s.ctaWrap}>
          <Link href="/explore" asChild>
            <TouchableOpacity style={s.ctaBtn} accessibilityRole="button">
              <ThemedText style={s.ctaText}>🔎 Explorar Jogos</ThemedText>
            </TouchableOpacity>
          </Link>
        </ThemedView>

      </ParallaxScrollView>
    </View>
  );
}

function makeStyles(C: GameTheme) {
  return StyleSheet.create({
    root:       { flex: 1, backgroundColor: '#030005' },
    headerImg:  { height: '100%', width: '100%', position: 'absolute' },
    titleBar:   { flexDirection: 'row', justifyContent: 'center', backgroundColor: '#1e0040', padding: 16, borderRadius: 16, marginBottom: 16, borderWidth: 1, borderColor: '#3c096c' },
    titleText:  { color: '#c77dff', fontSize: 22, fontWeight: '900' },
    logoutBtn:  { position: 'absolute', right: 16, top: 10, backgroundColor: '#3c096c', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#c77dff' },
    logoutText: { color: '#e0aaff', fontSize: 12, fontWeight: '700' },
    section:    { marginHorizontal: 4, marginBottom: 20 },
    ctaWrap:    { alignItems: 'center', marginTop: 4, marginBottom: 36, backgroundColor: 'transparent' },
    ctaBtn:     { backgroundColor: '#7b2cbf', paddingVertical: 16, borderRadius: 18, width: '90%', alignItems: 'center', borderWidth: 1, borderColor: '#c77dff', ...Platform.select({ ios: { shadowColor: '#9d4edd', shadowOpacity: 0.4, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } }, android: { elevation: 10 } }) },
    ctaText:    { fontSize: 16, color: '#fff', fontWeight: '800', letterSpacing: 0.4 },
  });
}