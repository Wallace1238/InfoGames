// lib/igdb-client.ts
// ─────────────────────────────────────────────────────────────────────────────
// Cliente IGDB centralizado.
// Token em cache único (module-level) — nunca duplicado entre hooks.
//
// ⚠️  SEGURANÇA: Mova CLIENT_SECRET para uma variável de ambiente ou backend
//     antes de publicar. Nunca exponha o secret num app distribuído.
// ─────────────────────────────────────────────────────────────────────────────

// ── Configuração ─────────────────────────────────────────────────────────────

const CLIENT_ID     = '0frqoild8so52csn7lp6a2c629ui62';
const CLIENT_SECRET = 'yn9sw6qe9evepw45m3q7xdex2v1eih';
const BASE_URL      = 'https://api.igdb.com/v4';
const TOKEN_URL     = 'https://id.twitch.tv/oauth2/token';

// ── Rate limiting (IGDB: 4 req/s) ───────────────────────────────────────────

const RATE_LIMIT_MS = 260; // ~3.8 req/s — margem de segurança
let lastRequest     = 0;

async function rateLimitedFetch(input: RequestInfo, init?: RequestInit): Promise<Response> {
  const now   = Date.now();
  const delta = now - lastRequest;
  if (delta < RATE_LIMIT_MS) {
    await new Promise(r => setTimeout(r, RATE_LIMIT_MS - delta));
  }
  lastRequest = Date.now();
  return fetch(input, init);
}

// ── Auth — token único para todo o app ───────────────────────────────────────

let _token:  string | null = null;
let _expiry: number        = 0;
let _pending: Promise<string> | null = null; // evita race conditions

export async function getToken(): Promise<string> {
  if (_token && Date.now() < _expiry) return _token;

  // Se já existe uma requisição em andamento, aguarda ela
  if (_pending) return _pending;

  _pending = (async () => {
    const res  = await fetch(
      `${TOKEN_URL}?client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}&grant_type=client_credentials`,
      { method: 'POST' },
    );
    if (!res.ok) throw new Error(`IGDB auth failed: ${res.status}`);
    const data = await res.json();
    if (!data.access_token) throw new Error('IGDB: sem access_token na resposta');

    _token  = data.access_token as string;
    _expiry = Date.now() + (data.expires_in - 300) * 1000; // renova 5min antes
    return _token;
  })().finally(() => { _pending = null; });

  return _pending;
}

// ── igdbPost — único ponto de entrada para a API ─────────────────────────────

export async function igdbPost(endpoint: string, body: string): Promise<any[]> {
  const token = await getToken();
  const res   = await rateLimitedFetch(`${BASE_URL}/${endpoint}`, {
    method:  'POST',
    headers: {
      'Client-ID':     CLIENT_ID,
      'Authorization': `Bearer ${token}`,
      'Accept':        'application/json',
    },
    body,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`IGDB ${endpoint} ${res.status}: ${text}`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

// ── igdbPaginated — busca múltiplas páginas até o limite ─────────────────────
// Uso: quando precisar de mais de 500 itens (limite por página da IGDB).

export async function igdbPaginated(
  endpoint:  string,
  baseQuery: string,  // sem limit/offset — serão injetados aqui
  { pageSize = 100, maxItems = 200 }: { pageSize?: number; maxItems?: number } = {},
): Promise<any[]> {
  const all: any[] = [];
  let offset = 0;

  while (all.length < maxItems) {
    const remaining = maxItems - all.length;
    const limit     = Math.min(pageSize, remaining, 500);

    // Remove limit/offset pré-existentes da query antes de reinjetar
    const clean = baseQuery
      .replace(/\blimit\s+\d+\s*;/gi,  '')
      .replace(/\boffset\s+\d+\s*;/gi, '')
      .trim();

    const page = await igdbPost(endpoint, `${clean}\nlimit ${limit};\noffset ${offset};`);

    if (!page.length) break;
    all.push(...page);
    if (page.length < limit) break; // sem mais páginas
    offset += limit;
  }

  return all;
}

// ── Helpers de imagem ─────────────────────────────────────────────────────────

/** Substitui t_thumb pelo tamanho desejado e garante https: */
export function igdbImg(url: string | undefined | null, size: string): string | null {
  if (!url) return null;
  const full = url.startsWith('//') ? `https:${url}` : url;
  return full.replace('t_thumb', size);
}

/** Formata timestamp Unix em data legível pt-BR */
export function fmtDate(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}