import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function resolveDataFile(filename: string): string {
  const local = path.resolve(__dirname, 'server/data', filename);
  if (fs.existsSync(local)) return local;
  return path.resolve(process.cwd(), 'server/data', filename);
}

const CATALOG_PATH = resolveDataFile('catalog.json');

interface GameRecord {
  id: string;
  steamAppId?: number;
  freetogameId?: number;
  builtinEngineId?: string;
  title: string;
  developer: string;
  publisher: string;
  releaseDate: string;
  description: string;
  coverUrl: string;
  screenshots: string[];
  categories: string[];
  genres: string[];
  isFree: boolean;
  priceUsd: number | null;
  originalPriceUsd: number | null;
  discountPercent: number;
  priceConfirmed?: boolean;
  rating: number | null;
  ratingsCount: number | null;
  popularityScore: number;
  systemRequirements: {
    minimum: string;
    recommended: string;
  };
  sizeGb: number | null;
  officialStoreUrl: string;
  isBrowserPlayable: boolean;
  externalPlayUrl?: string;
  platforms: string[];
  isFeatured?: boolean;
  isNewRelease?: boolean;
}

interface AppRecord {
  id: string;
  itemType: 'app';
  title: string;
  developer: string;
  publisher: string;
  releaseDate: string;
  description: string;
  iconUrl: string;
  coverUrl: string;
  screenshots: string[];
  categories: string[];
  genres: string[];
  isFree: boolean;
  priceUsd: number | null;
  originalPriceUsd: number | null;
  discountPercent: number;
  rating: number | null;
  ratingsCount: number | null;
  popularityScore: number;
  sizeMb: number | null;
  compatibility: string;
  platforms: string[];
  officialWebsiteUrl: string;
  downloadUrl: string;
  googlePlayUrl: string;
  appStoreUrl: string;
  version?: string;
  isFeatured?: boolean;
}

const APPS_PATH = resolveDataFile('apps.json');

let catalog: GameRecord[] = [];
try {
  if (fs.existsSync(CATALOG_PATH)) {
    catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  }
} catch (err) {
  console.error('Failed to load catalog.json:', err);
}

let appsCatalog: AppRecord[] = [];
try {
  if (fs.existsSync(APPS_PATH)) {
    appsCatalog = JSON.parse(fs.readFileSync(APPS_PATH, 'utf8'));
  }
} catch (err) {
  console.error('Failed to load apps.json:', err);
}

const detailCache = new Map<string, GameRecord>();
let newsCache: { ts: number; items: unknown[] } = { ts: 0, items: [] };
let esportsCache: { ts: number; payload: unknown } = { ts: 0, payload: null };

async function fetchJsonWithTimeout(url: string, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function enrichGameDetails(baseGame: GameRecord): Promise<GameRecord> {
  if (detailCache.has(baseGame.id)) {
    return detailCache.get(baseGame.id)!;
  }

  if (baseGame.screenshots && baseGame.screenshots.length >= 3) {
    detailCache.set(baseGame.id, baseGame);
    return baseGame;
  }

  const enriched: GameRecord = { ...baseGame, screenshots: [...(baseGame.screenshots || [])] };

  if (baseGame.steamAppId) {
    const data = await fetchJsonWithTimeout(
      `https://store.steampowered.com/api/appdetails?appids=${baseGame.steamAppId}&cc=us&l=en`,
      6000
    );
    const entry = data?.[String(baseGame.steamAppId)];
    if (entry?.success && entry.data) {
      const d = entry.data;
      const ss = (d.screenshots || [])
        .slice(0, 5)
        .map((s: { path_full?: string; path_thumbnail?: string }) => s.path_full || s.path_thumbnail)
        .filter((u: unknown): u is string => typeof u === 'string' && u.length > 0);
      if (ss.length > 0) enriched.screenshots = ss;
      if (d.short_description) enriched.description = d.short_description;
      if (d.header_image) enriched.coverUrl = d.header_image;
      const reqMin = (d.pc_requirements?.minimum || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const reqRec = (d.pc_requirements?.recommended || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (reqMin) enriched.systemRequirements.minimum = reqMin;
      if (reqRec) enriched.systemRequirements.recommended = reqRec;
      if (Array.isArray(d.genres) && d.genres.length > 0) {
        enriched.genres = d.genres.map((g: { description: string }) => g.description);
      }
    }
  } else if (baseGame.freetogameId) {
    const d = await fetchJsonWithTimeout(
      `https://www.freetogame.com/api/game?id=${baseGame.freetogameId}`,
      6000
    );
    if (d && Array.isArray(d.screenshots)) {
      const ss = d.screenshots
        .slice(0, 5)
        .map((s: { image?: string }) => s.image)
        .filter((u: unknown): u is string => typeof u === 'string' && u.length > 0);
      if (ss.length > 0) enriched.screenshots = ss;
      if (d.description) enriched.description = d.description.replace(/<[^>]+>/g, ' ').slice(0, 800);
      if (d.minimum_system_requirements) {
        const mr = d.minimum_system_requirements;
        enriched.systemRequirements.minimum = [
          mr.os && `OS: ${mr.os}`,
          mr.processor && `CPU: ${mr.processor}`,
          mr.memory && `RAM: ${mr.memory}`,
          mr.graphics && `GPU: ${mr.graphics}`,
          mr.storage && `Storage: ${mr.storage}`,
        ]
          .filter(Boolean)
          .join(', ') || enriched.systemRequirements.minimum;
      }
    }
  }

  detailCache.set(baseGame.id, enriched);
  return enriched;
}

const SEARCH_ALIASES: Record<string, string> = {
  gta: 'grand theft auto',
  гта: 'grand theft auto',
  cs2: 'counter-strike 2',
  кс2: 'counter-strike 2',
  cs: 'counter-strike',
  'fc 25': 'ea sports fc',
  cod: 'call of duty',
  телеграм: 'telegram',
  телеграмм: 'telegram',
  тг: 'telegram',
  ватсап: 'whatsapp',
  вотсап: 'whatsapp',
  инстаграм: 'instagram',
  инста: 'instagram',
  тикток: 'tiktok',
  ютуб: 'youtube',
  спотифай: 'spotify',
  дискорд: 'discord',
  хром: 'chrome',
  гугл: 'google',
  канва: 'canva',
  капкат: 'capcut',
  чатгпт: 'chatgpt',
  гпт: 'chatgpt',
  пинтерест: 'pinterest',
  снапчат: 'snapchat',
  зум: 'zoom',
  ворд: 'word',
  эксель: 'excel',
  дуолинго: 'duolingo',
  шазам: 'shazam',
  майнкрафт: 'minecraft',
  роблокс: 'roblox',
  валорант: 'valorant',
  фортнайт: 'fortnite',
};

function scoreSearchMatch(
  item: { title: string; developer: string; categories: string[]; genres: string[]; description: string },
  queryLower: string
): number {
  const titleLower = item.title.toLowerCase();
  if (titleLower === queryLower) return 10000;
  if (titleLower.startsWith(queryLower)) return 5000;
  if (titleLower.includes(queryLower)) return 2500;

  const alias = SEARCH_ALIASES[queryLower];
  if (alias && titleLower.includes(alias)) return 4500;

  const devLower = item.developer.toLowerCase();
  if (devLower.includes(queryLower)) return 1200;

  const genresLower = [...item.categories, ...item.genres].join(' ').toLowerCase();
  if (genresLower.includes(queryLower)) return 800;

  if (item.description.toLowerCase().includes(queryLower)) return 300;
  return 0;
}

function cleanSteamNewsSummary(contents: string): string {
  return String(contents || '')
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 260);
}

async function loadSteamNews(appIds: { appId: number; gameTitle: string; category: 'news' | 'update' | 'esports' }[]) {
  const results = await Promise.all(
    appIds.map(async ({ appId, gameTitle, category }) => {
      const data = await fetchJsonWithTimeout(
        `https://api.steampowered.com/ISteamNews/GetNewsForApp/v0002/?appid=${appId}&count=4&maxlength=450&format=json`,
        6000
      );
      const items = data?.appnews?.newsitems || [];
      return items.map((item: {
        gid: string;
        title: string;
        url: string;
        author: string;
        feedlabel: string;
        contents: string;
        date: number;
      }) => ({
        id: `${appId}-${item.gid}`,
        appId,
        gameTitle,
        title: item.title,
        url: item.url,
        author: item.author || gameTitle,
        feedLabel: item.feedlabel || 'Official Feed',
        summary: cleanSteamNewsSummary(item.contents) || `${gameTitle}: официальное сообщение разработчиков.`,
        dateUnix: item.date,
        imageUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`,
        category: /update|patch|release notes|hotfix/i.test(item.title) ? 'update' : category,
      }));
    })
  );
  return results
    .flat()
    .sort((a, b) => b.dateUnix - a.dateUnix);
}

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, catalogCount: catalog.length, appsCount: appsCatalog.length });
  });

  app.get('/api/payments/status', (_req, res) => {
    const hasStripe = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.trim().length > 10);
    const hasYookassa = Boolean(
      process.env.YOOKASSA_SHOP_ID &&
      process.env.YOOKASSA_SECRET_KEY &&
      process.env.YOOKASSA_SHOP_ID.trim().length > 2
    );

    if (hasStripe) {
      res.json({
        configured: true,
        provider: 'Stripe',
        message: 'Платёжный шлюз Stripe подключён',
        supportedNote: 'Поддерживается безопасная оплата через Stripe Checkout.',
      });
      return;
    }

    if (hasYookassa) {
      res.json({
        configured: true,
        provider: 'YooKassa',
        message: 'Платёжный шлюз ЮKassa подключён',
        supportedNote: 'Поддерживается безопасная оплата картами и СБП через ЮKassa.',
      });
      return;
    }

    res.json({
      configured: false,
      provider: null,
      message: 'Оплата временно недоступна',
      supportedNote:
        'Для приёма реальных платежей подключите платёжный провайдер (Stripe или ЮKassa) в настройках переменных окружения сервера. Бесплатные игры можно получить в библиотеку прямо сейчас.',
    });
  });

  app.get('/api/suggest', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const type = String(req.query.type || 'all').trim();
    if (!q) {
      res.json({ suggestions: [] });
      return;
    }

    const pool: Array<{
      itemType: 'game' | 'app';
      id: string;
      title: string;
      developer: string;
      coverUrl: string;
      iconUrl?: string;
      priceUsd: number | null;
      isFree: boolean;
      rating: number | null;
      categories: string[];
      popularityScore: number;
      score: number;
    }> = [];

    if (type === 'all' || type === 'games') {
      for (const g of catalog) {
        const s = scoreSearchMatch(g, q);
        if (s > 0) {
          pool.push({
            itemType: 'game',
            id: g.id,
            title: g.title,
            developer: g.developer,
            coverUrl: g.coverUrl,
            priceUsd: g.priceUsd,
            isFree: g.isFree,
            rating: g.rating,
            categories: g.categories.slice(0, 2),
            popularityScore: g.popularityScore,
            score: s,
          });
        }
      }
    }

    if (type === 'all' || type === 'apps') {
      for (const a of appsCatalog) {
        const s = scoreSearchMatch(a, q);
        if (s > 0) {
          pool.push({
            itemType: 'app',
            id: a.id,
            title: a.title,
            developer: a.developer,
            coverUrl: a.iconUrl,
            iconUrl: a.iconUrl,
            priceUsd: a.priceUsd,
            isFree: a.isFree,
            rating: a.rating,
            categories: a.categories.slice(0, 2),
            popularityScore: a.popularityScore,
            score: s,
          });
        }
      }
    }

    const suggestions = pool
      .sort((a, b) => b.score - a.score || b.popularityScore - a.popularityScore)
      .slice(0, 8)
      .map(({ popularityScore: _p, score: _s, ...rest }) => rest);

    res.json({ suggestions });
  });

  app.get('/api/apps', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const priceType = String(req.query.priceType || 'all').trim();
    const sort = String(req.query.sort || 'popular').trim();
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 24)));

    const categoryCounts: Record<string, number> = {};
    for (const a of appsCatalog) {
      for (const c of a.categories) {
        categoryCounts[c] = (categoryCounts[c] || 0) + 1;
      }
    }

    let list = appsCatalog.slice();

    if (category && category !== 'all') {
      list = list.filter((a) => a.categories.includes(category));
    }
    if (priceType === 'free') {
      list = list.filter((a) => a.isFree || a.priceUsd === 0);
    } else if (priceType === 'paid') {
      list = list.filter((a) => !a.isFree && a.priceUsd !== null && a.priceUsd > 0);
    }

    if (q) {
      list = list
        .map((a) => ({ a, score: scoreSearchMatch(a, q) }))
        .filter((x) => x.score > 0)
        .sort((x, y) => y.score - x.score || y.a.popularityScore - x.a.popularityScore)
        .map((x) => x.a);
    } else {
      if (sort === 'rating') {
        list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || (b.ratingsCount ?? 0) - (a.ratingsCount ?? 0));
      } else if (sort === 'price_asc') {
        list.sort((a, b) => (a.isFree ? 0 : (a.priceUsd ?? Number.MAX_SAFE_INTEGER)) - (b.isFree ? 0 : (b.priceUsd ?? Number.MAX_SAFE_INTEGER)));
      } else if (sort === 'price_desc') {
        list.sort((a, b) => (b.isFree ? 0 : (b.priceUsd ?? -1)) - (a.isFree ? 0 : (a.priceUsd ?? -1)));
      } else if (sort === 'name') {
        list.sort((a, b) => a.title.localeCompare(b.title));
      } else {
        list.sort((a, b) => b.popularityScore - a.popularityScore);
      }
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const items = list.slice(start, start + limit);

    res.json({
      items,
      total,
      page: safePage,
      limit,
      totalPages,
      categoryCounts,
    });
  });

  app.get('/api/apps/:id', (req, res) => {
    const { id } = req.params;
    const found = appsCatalog.find((a) => a.id === id);
    if (!found) {
      res.status(404).json({ error: 'Приложение не найдено' });
      return;
    }

    const similar = appsCatalog
      .filter((other) => other.id !== found.id && other.categories.some((c) => found.categories.includes(c)))
      .sort((a, b) => {
        const overlapA = a.categories.filter((c) => found.categories.includes(c)).length;
        const overlapB = b.categories.filter((c) => found.categories.includes(c)).length;
        return overlapB - overlapA || b.popularityScore - a.popularityScore;
      })
      .slice(0, 6);

    res.json({ app: found, similar });
  });

  app.get('/api/search', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const type = String(req.query.type || 'all').trim();
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 24)));

    const matchedGames =
      type === 'all' || type === 'games'
        ? (q
            ? catalog
                .map((g) => ({ item: { ...g, itemType: 'game' as const }, score: scoreSearchMatch(g, q), pop: g.popularityScore }))
                .filter((x) => x.score > 0)
            : catalog.map((g) => ({ item: { ...g, itemType: 'game' as const }, score: 0, pop: g.popularityScore })))
        : [];

    const matchedApps =
      type === 'all' || type === 'apps'
        ? (q
            ? appsCatalog
                .map((a) => ({ item: a, score: scoreSearchMatch(a, q), pop: a.popularityScore }))
                .filter((x) => x.score > 0)
            : appsCatalog.map((a) => ({ item: a, score: 0, pop: a.popularityScore })))
        : [];

    const combined = [...matchedApps, ...matchedGames].sort(
      (a, b) => b.score - a.score || b.pop - a.pop
    );

    const total = combined.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    res.json({
      items: combined.slice(start, start + limit).map((x) => x.item),
      total,
      gamesTotal: matchedGames.length,
      appsTotal: matchedApps.length,
      page: safePage,
      limit,
      totalPages,
    });
  });

  app.get('/api/catalog', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const priceType = String(req.query.priceType || 'all').trim();
    const browserOnly = req.query.browserOnly === 'true';
    const sort = String(req.query.sort || 'popular').trim();
    const section = String(req.query.section || '').trim();
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 24)));

    const categoryCounts: Record<string, number> = {};
    for (const g of catalog) {
      for (const c of g.categories) {
        categoryCounts[c] = (categoryCounts[c] || 0) + 1;
      }
    }

    let list = catalog.slice();

    if (category && category !== 'all') {
      list = list.filter((g) => g.categories.includes(category));
    }
    if (priceType === 'free' || section === 'free') {
      list = list.filter((g) => g.isFree || g.priceUsd === 0);
    } else if (priceType === 'paid' || section === 'paid') {
      list = list.filter((g) => !g.isFree && g.priceUsd !== null && g.priceUsd > 0);
    } else if (priceType === 'discount' || section === 'discounts') {
      list = list.filter((g) => g.discountPercent > 0);
    }

    if (browserOnly) {
      list = list.filter((g) => g.isBrowserPlayable);
    }
    if (section === 'featured') {
      list = list.filter((g) => g.isFeatured);
    } else if (section === 'new') {
      list = list.filter((g) => g.isNewRelease || /2024|2025|2026/.test(g.releaseDate));
    }

    if (q) {
      const scored = list
        .map((g) => ({ g, score: scoreSearchMatch(g, q) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || b.g.popularityScore - a.g.popularityScore);
      list = scored.map((x) => x.g);
    } else {
      if (sort === 'rating') {
        list.sort((a, b) => {
          const ra = a.rating ?? -1;
          const rb = b.rating ?? -1;
          if (rb !== ra) return rb - ra;
          return (b.ratingsCount ?? 0) - (a.ratingsCount ?? 0) || b.popularityScore - a.popularityScore;
        });
      } else if (sort === 'price_asc') {
        list.sort((a, b) => {
          const pa = a.isFree ? 0 : (a.priceUsd ?? Number.MAX_SAFE_INTEGER);
          const pb = b.isFree ? 0 : (b.priceUsd ?? Number.MAX_SAFE_INTEGER);
          return pa - pb || b.popularityScore - a.popularityScore;
        });
      } else if (sort === 'price_desc') {
        list.sort((a, b) => {
          const pa = a.isFree ? 0 : (a.priceUsd ?? -1);
          const pb = b.isFree ? 0 : (b.priceUsd ?? -1);
          return pb - pa || b.popularityScore - a.popularityScore;
        });
      } else if (sort === 'discount') {
        list.sort((a, b) => b.discountPercent - a.discountPercent || b.popularityScore - a.popularityScore);
      } else if (sort === 'newest') {
        list.sort((a, b) => Number(Boolean(b.isNewRelease)) - Number(Boolean(a.isNewRelease)) || b.popularityScore - a.popularityScore);
      } else {
        list.sort((a, b) => b.popularityScore - a.popularityScore);
      }
    }

    if (section === 'top100') {
      list = list.slice(0, 100);
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const items = list.slice(start, start + limit);

    res.json({
      items,
      total,
      page: safePage,
      limit,
      totalPages,
      categoryCounts,
    });
  });

  app.get('/api/games/:id', async (req, res) => {
    const { id } = req.params;
    const base = catalog.find((g) => g.id === id);
    if (!base) {
      res.status(404).json({ error: 'Игра не найдена' });
      return;
    }

    const game = await enrichGameDetails(base);
    const similar = catalog
      .filter((other) => other.id !== game.id && other.categories.some((c) => game.categories.includes(c)))
      .sort((a, b) => {
        const overlapA = a.categories.filter((c) => game.categories.includes(c)).length;
        const overlapB = b.categories.filter((c) => game.categories.includes(c)).length;
        return overlapB - overlapA || b.popularityScore - a.popularityScore;
      })
      .slice(0, 6);

    res.json({ game, similar });
  });

  app.get('/api/news', async (_req, res) => {
    const now = Date.now();
    if (newsCache.items.length > 0 && now - newsCache.ts < 15 * 60 * 1000) {
      res.json({ items: newsCache.items });
      return;
    }

    const items = await loadSteamNews([
      { appId: 730, gameTitle: 'Counter-Strike 2', category: 'news' },
      { appId: 570, gameTitle: 'Dota 2', category: 'news' },
      { appId: 578080, gameTitle: 'PUBG: BATTLEGROUNDS', category: 'news' },
      { appId: 1172470, gameTitle: 'Apex Legends', category: 'news' },
      { appId: 252490, gameTitle: 'Rust', category: 'update' },
      { appId: 553850, gameTitle: 'HELLDIVERS 2', category: 'update' },
      { appId: 230410, gameTitle: 'Warframe', category: 'update' },
    ]);

    newsCache = { ts: now, items: items.slice(0, 24) };
    res.json({ items: newsCache.items });
  });

  app.get('/api/esports', async (_req, res) => {
    const now = Date.now();
    const liveApiConnected = Boolean(process.env.PANDASCORE_API_KEY && process.env.PANDASCORE_API_KEY.trim().length > 5);

    if (esportsCache.payload && now - esportsCache.ts < 15 * 60 * 1000) {
      res.json(esportsCache.payload);
      return;
    }

    const announcements = await loadSteamNews([
      { appId: 730, gameTitle: 'Counter-Strike 2', category: 'esports' },
      { appId: 570, gameTitle: 'Dota 2', category: 'esports' },
      { appId: 578080, gameTitle: 'PUBG: BATTLEGROUNDS', category: 'esports' },
      { appId: 252950, gameTitle: 'Rocket League', category: 'esports' },
    ]);

    const payload = {
      liveApiConnected,
      providerNote: liveApiConnected
        ? 'Подключён провайдер киберспортивных данных.'
        : 'Живые сетки матчей и результаты в реальном времени требуют подключения внешнего API (например, PANDASCORE_API_KEY в переменных окружения сервера). Ниже отображаются только подлинные официальные новости турнирных дисциплин без выдуманных счетов.',
      disciplines: [
        {
          gameId: 'steam-730',
          appId: 730,
          name: 'Counter-Strike 2',
          circuit: 'Valve Major Championship / ESL Pro Tour',
          officialPortal: 'https://www.counter-strike.net/',
          coverUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/header.jpg',
        },
        {
          gameId: 'steam-570',
          appId: 570,
          name: 'Dota 2',
          circuit: 'The International / ESL Pro Tour',
          officialPortal: 'https://www.dota2.com/esports',
          coverUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/570/header.jpg',
        },
        {
          gameId: 'curated-valorant',
          appId: 0,
          name: 'VALORANT',
          circuit: 'VALORANT Champions Tour (VCT)',
          officialPortal: 'https://valorantesports.com/',
          coverUrl: 'https://media.valorant-api.com/maps/dd3a1cd9-41b1-50ea-3bd6-a7bb3c5978bd/splash.png',
        },
        {
          gameId: 'steam-252950',
          appId: 252950,
          name: 'Rocket League',
          circuit: 'Rocket League Championship Series (RLCS)',
          officialPortal: 'https://esports.rocketleague.com/',
          coverUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/252950/header.jpg',
        },
      ],
      announcements: announcements.slice(0, 12),
    };

    esportsCache = { ts: now, payload };
    res.json(payload);
  });

  return app;
}

async function startStandaloneServer() {
  const app = createApiApp();

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GAMEZONE server running on http://localhost:${PORT} (${catalog.length} games, ${appsCatalog.length} apps loaded)`);
  });
}

if (!process.env.VERCEL) {
  startStandaloneServer();
}

