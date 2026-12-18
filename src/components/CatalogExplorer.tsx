import React, { useState, useEffect, useMemo } from 'react';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  ALL_GAME_CATEGORIES,
  APP_CATEGORIES,
  CATEGORY_LABELS_RU,
  type AppItem,
  type AppsResponse,
  type CatalogResponse,
  type GameItem,
  type SearchScope,
  type UnifiedSearchResponse,
} from '../types/game';
import { GameCard } from './GameCard';
import { AppCard } from './AppCard';
import { useStore } from '../context/StoreContext';

interface CatalogExplorerProps {
  initialQuery?: string;
  initialCategory?: string;
  initialSection?: string;
  initialPriceType?: 'all' | 'free' | 'paid' | 'discount';
  initialScope?: SearchScope;
  mode?: 'catalog' | 'store';
  onSelectGame: (gameId: string) => void;
  onSelectApp: (appId: string) => void;
  onPlayBrowser: (game: GameItem) => void;
}

export const CatalogExplorer: React.FC<CatalogExplorerProps> = ({
  initialQuery = '',
  initialCategory = 'all',
  initialSection = '',
  initialPriceType = 'all',
  initialScope = 'games',
  mode = 'catalog',
  onSelectGame,
  onSelectApp,
  onPlayBrowser,
}) => {
  const { customGames, hiddenGameIds } = useStore();

  const [scope, setScope] = useState<SearchScope>(initialScope);
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [section, setSection] = useState(initialSection);
  const [priceType, setPriceType] = useState<'all' | 'free' | 'paid' | 'discount'>(initialPriceType);
  const [sort, setSort] = useState<'popular' | 'rating' | 'price_asc' | 'price_desc' | 'discount'>('popular');
  const [browserOnly, setBrowserOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [gamesData, setGamesData] = useState<CatalogResponse | null>(null);
  const [appsData, setAppsData] = useState<AppsResponse | null>(null);
  const [unifiedData, setUnifiedData] = useState<UnifiedSearchResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setScope(initialScope);
  }, [initialScope]);

  useEffect(() => {
    setQuery(initialQuery);
    setDebouncedQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setCategory(initialCategory || 'all');
  }, [initialCategory]);

  useEffect(() => {
    setSection(initialSection || '');
  }, [initialSection]);

  useEffect(() => {
    setPriceType(initialPriceType || 'all');
  }, [initialPriceType]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 200);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    if (scope === 'all') {
      const params = new URLSearchParams({
        q: debouncedQuery,
        type: 'all',
        page: String(page),
        limit: '24',
      });
      fetch(`/api/search?${params.toString()}`)
        .then((r) => r.json())
        .then((res: UnifiedSearchResponse) => {
          if (!cancelled) setUnifiedData(res);
        })
        .catch(() => {
          if (!cancelled) {
            setUnifiedData({ items: [], total: 0, gamesTotal: 0, appsTotal: 0, page: 1, limit: 24, totalPages: 1 });
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } else if (scope === 'apps') {
      const params = new URLSearchParams({
        q: debouncedQuery,
        category,
        priceType: priceType === 'discount' ? 'all' : priceType,
        sort: sort === 'discount' ? 'popular' : sort,
        page: String(page),
        limit: '24',
      });
      fetch(`/api/apps?${params.toString()}`)
        .then((r) => r.json())
        .then((res: AppsResponse) => {
          if (!cancelled) setAppsData(res);
        })
        .catch(() => {
          if (!cancelled) setAppsData({ items: [], total: 0, page: 1, limit: 24, totalPages: 1, categoryCounts: {} });
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } else {
      const params = new URLSearchParams({
        q: debouncedQuery,
        category,
        priceType,
        section,
        sort,
        browserOnly: String(browserOnly),
        page: String(page),
        limit: '24',
      });
      fetch(`/api/catalog?${params.toString()}`)
        .then((r) => r.json())
        .then((res: CatalogResponse) => {
          if (!cancelled) setGamesData(res);
        })
        .catch(() => {
          if (!cancelled) setGamesData({ items: [], total: 0, page: 1, limit: 24, totalPages: 1, categoryCounts: {} });
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [scope, debouncedQuery, category, priceType, section, sort, browserOnly, page, mode]);

  const visibleGames = useMemo(() => {
    const serverItems = (gamesData?.items || []).filter((g) => !hiddenGameIds.has(g.id));
    if (page !== 1) return serverItems;

    const customMap = new Map(customGames.map((c) => [c.id, c]));
    const overriddenServer = serverItems.map((g) => customMap.get(g.id) || g);
    const existingIds = new Set(overriddenServer.map((g) => g.id));

    const qLower = debouncedQuery.toLowerCase();
    const extraCustom = customGames.filter((c) => {
      if (existingIds.has(c.id) || hiddenGameIds.has(c.id)) return false;
      if (category !== 'all' && !c.categories.includes(category)) return false;
      if (priceType === 'free' && !c.isFree) return false;
      if (priceType === 'paid' && c.isFree) return false;
      if (priceType === 'discount' && c.discountPercent <= 0) return false;
      if (qLower) {
        const hay = `${c.title} ${c.developer} ${c.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    return [...extraCustom, ...overriddenServer];
  }, [gamesData, customGames, hiddenGameIds, page, category, priceType, debouncedQuery]);

  const activeTotal =
    scope === 'all'
      ? unifiedData?.total
      : scope === 'apps'
      ? appsData?.total
      : gamesData?.total;
  const activeTotalPages =
    scope === 'all'
      ? unifiedData?.totalPages || 1
      : scope === 'apps'
      ? appsData?.totalPages || 1
      : gamesData?.totalPages || 1;

  const resetFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setCategory('all');
    setSection('');
    setPriceType('all');
    setSort('popular');
    setBrowserOnly(false);
    setPage(1);
  };

  const handleScopeChange = (nextScope: SearchScope) => {
    setScope(nextScope);
    setCategory('all');
    setSection('');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            {mode === 'store'
              ? 'GAME STORE — Цифровой магазин'
              : scope === 'all'
              ? 'Единый поиск: Игры и Приложения'
              : scope === 'apps'
              ? 'Приложения в каталоге GAMEZONE'
              : 'Каталог игр GAMEZONE'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {mode === 'store'
              ? 'Лицензионные ключи, бесплатные игры, сезонные скидки и мгновенное добавление в корзину.'
              : 'Более 650 уникальных реальных игр для ПК, мобильных устройств и браузера, а также официальные приложения.'}
          </p>
        </div>

        <div className="text-xs text-slate-400 tabular-nums">
          Найдено: <span className="text-white font-semibold">{activeTotal ?? '...'}</span>
          {scope === 'all' && unifiedData && (
            <span className="ml-2 text-slate-500">
              ({unifiedData.gamesTotal} игр · {unifiedData.appsTotal} прил.)
            </span>
          )}
        </div>
      </div>

      {/* Unified Search Scope Toggle + Search + Sort Bar */}
      <div className="bg-[#0F111C] border border-white/8 rounded-2xl p-4 mb-6 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#161928] border border-white/10 shrink-0">
            {[
              { id: 'all', label: 'Все' },
              { id: 'games', label: 'Игры' },
              { id: 'apps', label: 'Приложения' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleScopeChange(item.id as SearchScope)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  scope === item.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                scope === 'apps'
                  ? 'Поиск приложений по названию или разработчику...'
                  : scope === 'games'
                  ? 'Поиск игр по названию, студии или жанру...'
                  : 'Поиск по играм и приложениям (например, Telegram, Minecraft, ChatGPT)...'
              }
              className="w-full bg-[#161928] border border-white/10 focus:border-violet-500 rounded-xl pl-10 pr-9 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {scope !== 'all' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 bg-[#161928] border border-white/10 rounded-xl px-3 py-2">
                <SlidersHorizontal className="w-4 h-4 text-violet-400" />
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as typeof sort);
                    setPage(1);
                  }}
                  aria-label="Сортировка"
                  className="bg-transparent text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
                >
                  <option value="popular" className="bg-[#11131F]">По популярности</option>
                  <option value="rating" className="bg-[#11131F]">По рейтингу</option>
                  <option value="price_asc" className="bg-[#11131F]">Цена: сначала дешевле</option>
                  <option value="price_desc" className="bg-[#11131F]">Цена: сначала дороже</option>
                  {scope === 'games' && (
                    <option value="discount" className="bg-[#11131F]">Максимальная скидка</option>
                  )}
                </select>
              </div>

              {scope === 'games' && (
                <button
                  type="button"
                  onClick={() => {
                    setBrowserOnly((v) => !v);
                    setPage(1);
                  }}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    browserOnly
                      ? 'bg-blue-600/25 border-blue-500 text-blue-200'
                      : 'bg-[#161928] border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  Браузерные
                </button>
              )}
            </div>
          )}
        </div>

        {/* Games-only Price & Category Filters */}
        {scope === 'games' && (
          <>
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/6">
              {[
                { id: 'all', label: 'Все цены' },
                { id: 'free', label: 'Бесплатные' },
                { id: 'paid', label: 'Платные' },
                { id: 'discount', label: 'Со скидкой' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setPriceType(tab.id as typeof priceType);
                    setSection('');
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    priceType === tab.id && section !== 'top100'
                      ? 'bg-violet-600 text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setSection((s) => (s === 'top100' ? '' : 'top100'));
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  section === 'top100'
                    ? 'bg-pink-600 text-white'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                Топ-100 игр
              </button>

              {(debouncedQuery || category !== 'all' || priceType !== 'all' || section || browserOnly) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-auto text-xs text-slate-400 hover:text-white underline cursor-pointer"
                >
                  Сбросить фильтры
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/6">
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  category === 'all'
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                Все жанры
              </button>
              {ALL_GAME_CATEGORIES.map((cat) => {
                const count = gamesData?.categoryCounts?.[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-violet-600 text-white font-semibold'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {CATEGORY_LABELS_RU[cat]}
                    {typeof count === 'number' ? (
                      <span className="ml-1 opacity-60 tabular-nums">({count})</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Apps-only 14 Categories Row when toggled to Apps inside CatalogExplorer */}
        {scope === 'apps' && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/6">
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setPage(1);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                category === 'all'
                  ? 'bg-white text-slate-950 font-semibold'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              Все категории
            </button>
            {APP_CATEGORIES.map((cat) => {
              const count = appsData?.categoryCounts?.[cat];
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {cat}
                  {typeof count === 'number' ? (
                    <span className="ml-1 opacity-60 tabular-nums">({count})</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#10121D] border border-white/8 rounded-xl overflow-hidden animate-pulse h-64"
            />
          ))}
        </div>
      ) : scope === 'all' ? (
        !unifiedData || unifiedData.items.length === 0 ? (
          <div className="bg-[#10121D] border border-white/10 rounded-2xl p-12 text-center">
            <h3 className="font-display text-xl font-semibold text-white">
              Ничего не найдено по запросу «{debouncedQuery}»
            </h3>
            <p className="text-sm text-slate-400 mt-2">
              Попробуйте изменить запрос или переключиться между играми и приложениями.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
            >
              Сбросить поиск
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {unifiedData.items.map((item) =>
              item.itemType === 'app' ? (
                <AppCard key={item.id} app={item as AppItem} onSelect={onSelectApp} />
              ) : (
                <GameCard
                  key={item.id}
                  game={item as GameItem}
                  onSelect={onSelectGame}
                  onPlayBrowser={onPlayBrowser}
                />
              )
            )}
          </div>
        )
      ) : scope === 'apps' ? (
        !appsData || appsData.items.length === 0 ? (
          <div className="bg-[#10121D] border border-white/10 rounded-2xl p-12 text-center">
            <h3 className="font-display text-xl font-semibold text-white">
              Приложения не найдены
            </h3>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
            >
              Показать все приложения
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {appsData.items.map((app) => (
              <AppCard key={app.id} app={app} onSelect={onSelectApp} />
            ))}
          </div>
        )
      ) : visibleGames.length === 0 ? (
        <div className="bg-[#10121D] border border-white/10 rounded-2xl p-12 text-center">
          <h3 className="font-display text-xl font-semibold text-white">
            Игры по вашему запросу не найдены
          </h3>
          <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
            Мы не подменяем результаты случайными играми. Попробуйте изменить фильтры или сбросить поисковый запрос.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
          >
            Показать весь каталог
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleGames.map((g, idx) => (
            <GameCard
              key={g.id}
              game={g}
              onSelect={onSelectGame}
              onPlayBrowser={onPlayBrowser}
              rankIndex={section === 'top100' ? (page - 1) * 24 + idx + 1 : undefined}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && activeTotalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#121422] border border-white/10 text-sm text-slate-200 disabled:opacity-40 hover:border-violet-500/50 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Назад
          </button>

          <span className="text-sm text-slate-400 tabular-nums px-2">
            Страница <strong className="text-white">{page}</strong> из{' '}
            <strong className="text-white">{activeTotalPages}</strong>
          </span>

          <button
            type="button"
            disabled={page >= activeTotalPages}
            onClick={() => {
              setPage((p) => Math.min(activeTotalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#121422] border border-white/10 text-sm text-slate-200 disabled:opacity-40 hover:border-violet-500/50 cursor-pointer"
          >
            Вперёд
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
