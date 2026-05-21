// hooks/igdb.ts
import type {
  GameLancamento,
  GamePopular,
  GameTendencia,
  Giveaway,
  IgdbGame,
} from '@/components/types/game';
import { fmtDate, igdbImg, igdbPaginated, igdbPost } from '@/lib/igdb-client';
import { useCallback, useEffect, useRef, useState } from 'react';

// ── usePolling ────────────────────────────────────────────────────────────────

export function usePolling<T>(fetchFn: () => Promise<T>, intervalMs: number) {
  const [data, setData]       = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const run = useCallback(async () => {
    try {
      setLoading(true);
      setData(await fetchFn());
    } catch (e) {
      console.warn('usePolling error:', e);
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => {
    run();
    timer.current = setInterval(run, intervalMs);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [run, intervalMs]);

  return { data, loading, refresh: run };
}

// ── useFetchPopulares ─────────────────────────────────────────────────────────
// Jogos mais populares do momento — ordenados por rating_count (volume real).

export function useFetchPopulares() {
  return useCallback(async (): Promise<GamePopular[]> => {
    const now  = Math.floor(Date.now() / 1000);
    const year = now - 365 * 86_400; // último ano

    const games: IgdbGame[] = await igdbPost('games',
      `fields name,cover.url,screenshots.url,genres.name,
              rating,rating_count,summary,url;
       where rating >= 75 & rating_count >= 50
             & cover != null & screenshots != null
             & version_parent = null
             & first_release_date >= ${year};
       sort rating_count desc;
       limit 15;`,
    );
    return games.map(g => ({
      id:          g.id,
      name:        g.name,
      cover:       igdbImg(g.cover?.url, 't_cover_big'),
      screenshot:  igdbImg(g.screenshots?.[0]?.url, 't_screenshot_huge'),
      genre:       g.genres?.[0]?.name ?? '',
      rating:      g.rating ?? 0,
      ratingCount: g.rating_count ?? 0,
      summary:     g.summary ?? '',
      igdbUrl:     g.url ?? 'https://www.igdb.com',
    }));
  }, []);
}

// ── useFetchTendencias ────────────────────────────────────────────────────────

export function useFetchTendencias() {
  return useCallback(async (): Promise<GameTendencia[]> => {
    const games: IgdbGame[] = await igdbPost('games',
      `fields name,cover.url,genres.name,rating,hypes,url;
       where hypes != null & cover != null & version_parent = null;
       sort hypes desc;
       limit 10;`,
    );
    return games.map(g => ({
      id:      g.id,
      name:    g.name,
      cover:   igdbImg(g.cover?.url, 't_cover_small'),
      hypes:   g.hypes ?? 0,
      genre:   g.genres?.[0]?.name ?? '',
      rating:  g.rating ?? 0,
      igdbUrl: g.url ?? 'https://www.igdb.com',
    }));
  }, []);
}

// ── useFetchLancamentos ───────────────────────────────────────────────────────

export function useFetchLancamentos() {
  return useCallback(async (): Promise<GameLancamento[]> => {
    const now  = Math.floor(Date.now() / 1000);
    const past = now - 90 * 86_400;

    const games: IgdbGame[] = await igdbPost('games',
      `fields name,cover.url,genres.name,rating,first_release_date,url,
              involved_companies.company.name,involved_companies.developer;
       where first_release_date >= ${past} & first_release_date <= ${now}
             & cover != null & version_parent = null;
       sort first_release_date desc;
       limit 20;`,
    );
    return games.map(g => ({
      id:        g.id,
      name:      g.name,
      cover:     igdbImg(g.cover?.url, 't_cover_big'),
      released:  g.first_release_date ? fmtDate(g.first_release_date) : '—',
      rating:    g.rating ?? 0,
      genre:     g.genres?.[0]?.name ?? '',
      developer: g.involved_companies?.find(c => c.developer)?.company?.name ?? '',
      igdbUrl:   g.url ?? 'https://www.igdb.com',
    }));
  }, []);
}

// ── useFetchGiveaways ─────────────────────────────────────────────────────────

export function useFetchGiveaways() {
  return useCallback(async (): Promise<Giveaway[]> => {
    const res = await fetch('https://www.gamerpower.com/api/giveaways?type=game&sort-by=value');
    if (!res.ok) throw new Error(`GamerPower ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.slice(0, 5).map((g: any) => ({
      id: g.id, title: g.title, worth: g.worth,
      image: g.image, open_giveaway_url: g.open_giveaway_url, platforms: g.platforms,
    }));
  }, []);
}

// ── useFetchGameById ──────────────────────────────────────────────────────────
// Busca detalhes completos de um jogo pelo ID — usado na tela game/[id].tsx

export async function fetchGameById(id: number) {
  const [game]: IgdbGame[] = await igdbPost('games',
    `fields name,cover.url,screenshots.url,genres.name,
            rating,rating_count,summary,url,
            first_release_date,
            involved_companies.company.name,involved_companies.developer;
     where id = ${id};
     limit 1;`,
  );
  if (!game) return null;
  return {
    id:          game.id,
    name:        game.name,
    cover:       igdbImg(game.cover?.url, 't_cover_big'),
    screenshots: (game.screenshots ?? []).map(s => igdbImg(s.url, 't_screenshot_huge')),
    genre:       game.genres?.[0]?.name ?? '',
    rating:      game.rating ?? 0,
    ratingCount: game.rating_count ?? 0,
    summary:     game.summary ?? '',
    igdbUrl:     game.url ?? 'https://www.igdb.com',
    released:    game.first_release_date ? fmtDate(game.first_release_date) : '—',
    developer:   game.involved_companies?.find(c => c.developer)?.company?.name ?? '',
  };
}

// ── useGames ──────────────────────────────────────────────────────────────────

export const GENRE_FILTERS = ['Todos', 'Adventure', 'Role-playing (RPG)', 'Shooter', 'Strategy', 'Simulator', 'MOBA'] as const;
export type GenreFilter = typeof GENRE_FILTERS[number];

const GENRE_IDS: Partial<Record<GenreFilter, number>> = {
  'Adventure': 31, 'Role-playing (RPG)': 12, 'Strategy': 15,
  'Shooter': 5, 'Simulator': 13, 'MOBA': 36,
};

export type ExploreGame = {
  id: number; title: string; genre: string;
  image: string | null; url: string; rating: number; hypes: number;
};

export function useGames() {
  const [allGames,      setAllGames]      = useState<ExploreGame[]>([]);
  const [filteredGames, setFilteredGames] = useState<ExploreGame[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [favorites,     setFavorites]     = useState<number[]>([]);
  const [search,        setSearch]        = useState('');
  const [selectedGenre, setSelectedGenre] = useState<GenreFilter>('Todos');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const applyFilters = useCallback((
    games: ExploreGame[], text: string, genre: GenreFilter,
    favs: number[], favOnly: boolean,
  ) => {
    let result = games;
    if (text.trim()) result = result.filter(g => g.title.toLowerCase().includes(text.toLowerCase()));
    if (genre !== 'Todos') result = result.filter(g => g.genre === genre);
    if (favOnly) result = result.filter(g => favs.includes(g.id));
    setFilteredGames(result);
  }, []);

  const fetchGames = useCallback(async (genre: GenreFilter = 'Todos') => {
    setLoading(true);
    try {
      const genreFilter = genre !== 'Todos' && GENRE_IDS[genre] ? `& genres = (${GENRE_IDS[genre]})` : '';
      const baseQuery = `fields name,cover.url,genres.name,rating,hypes,url;
         where cover != null & version_parent = null ${genreFilter};
         sort hypes desc;`;
      const data = await igdbPaginated('games', baseQuery, { pageSize: 100, maxItems: 200 });
      const formatted: ExploreGame[] = data.map((g: any) => ({
        id: g.id, title: g.name, genre: g.genres?.[0]?.name ?? genre,
        image: igdbImg(g.cover?.url, 't_cover_big'),
        url: g.url ?? 'https://www.igdb.com',
        rating: g.rating ?? 0, hypes: g.hypes ?? 0,
      }));
      setAllGames(formatted);
      setSearch('');
      setFavoritesOnly(false);
      applyFilters(formatted, '', genre, favorites, false);
    } catch (e) {
      console.error('useGames fetch error:', e);
    } finally {
      setLoading(false);
    }
  }, [favorites, applyFilters]);

  useEffect(() => { fetchGames('Todos'); }, []); // eslint-disable-line

  const handleSearch = useCallback((text: string) => {
    setSearch(text);
    applyFilters(allGames, text, selectedGenre, favorites, favoritesOnly);
  }, [allGames, selectedGenre, favorites, favoritesOnly, applyFilters]);

  const handleGenre = useCallback((genre: GenreFilter) => {
    setSelectedGenre(genre);
    setSearch('');
    setFavoritesOnly(false);
    fetchGames(genre);
  }, [fetchGames]);

  const toggleFavoritesFilter = useCallback(() => {
    const next = !favoritesOnly;
    setFavoritesOnly(next);
    applyFilters(allGames, search, selectedGenre, favorites, next);
  }, [favoritesOnly, allGames, search, selectedGenre, favorites, applyFilters]);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      applyFilters(allGames, search, selectedGenre, next, favoritesOnly);
      return next;
    });
  }, [allGames, search, selectedGenre, favoritesOnly, applyFilters]);

  return {
    filteredGames, loading, favorites, search, selectedGenre, favoritesOnly,
    handleSearch, handleGenre, toggleFavorite, toggleFavoritesFilter,
    refresh: () => fetchGames(selectedGenre), GENRE_FILTERS,
  };
}