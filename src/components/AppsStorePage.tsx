import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, X, Smartphone } from 'lucide-react';
import { APP_CATEGORIES, type AppsResponse } from '../types/game';
import { AppCard } from './AppCard';

interface AppsStorePageProps {
  initialQuery?: string;
  initialCategory?: string;
  onSelectApp: (appId: string) => void;
  onSwitchToUnifiedSearch?: (query: string) => void;
}

export const AppsStorePage: React.FC<AppsStorePageProps> = ({
  initialQuery = '',
  initialCategory = 'all',
  onSelectApp,
  onSwitchToUnifiedSearch,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || 'all');
  const [priceType, setPriceType] = useState<'all' | 'free' | 'paid'>('all');
  const [sort, setSort] = useState<'popular' | 'rating' | 'name'>('popular');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<AppsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(initialQuery);
    setDebouncedQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setCategory(initialCategory || 'all');
  }, [initialCategory]);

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
    const params = new URLSearchParams({
      q: debouncedQuery,
      category,
      priceType,
      sort,
      page: String(page),
      limit: '24',
    });
    fetch(`/api/apps?${params.toString()}`)
      .then((r) => r.json())
      .then((res: AppsResponse) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        if (!cancelled) {
          setData({ items: [], total: 0, page: 1, limit: 24, totalPages: 1, categoryCounts: {} });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, category, priceType, sort, page]);

  const resetFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setCategory('all');
    setPriceType('all');
    setSort('popular');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 mb-1.5">
            <Smartphone className="w-4 h-4" />
            APPS STORE
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Магазин приложений GAMEZONE
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Официальные программы для общения, музыки, видео, искусственного интеллекта, работы и спорта с прямыми ссылками на Google Play, App Store и сайты разработчиков.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400 tabular-nums shrink-0">
          {onSwitchToUnifiedSearch && (
            <button
              type="button"
              onClick={() => onSwitchToUnifiedSearch(query.trim())}
              className="text-violet-400 hover:text-violet-300 font-semibold cursor-pointer"
            >
              Искать среди игр и приложений →
            </button>
          )}
          <span>
            Найдено: <strong className="text-white">{data?.total ?? '...'}</strong>
          </span>
        </div>
      </div>

      {/* Search, Sort & 14 App Categories */}
      <div className="bg-[#0F111C] border border-white/8 rounded-2xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти приложение (Telegram, Spotify, ChatGPT, CapCut, Canva)..."
              className="w-full bg-[#161928] border border-white/10 focus:border-blue-500 rounded-xl pl-10 pr-9 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Очистить"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-[#161928] border border-white/10 rounded-xl px-3 py-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-400" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as typeof sort);
                  setPage(1);
                }}
                aria-label="Сортировка приложений"
                className="bg-transparent text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
              >
                <option value="popular" className="bg-[#11131F]">По популярности</option>
                <option value="rating" className="bg-[#11131F]">По рейтингу</option>
                <option value="name" className="bg-[#11131F]">По названию (А-Я)</option>
              </select>
            </div>

            <div className="flex items-center gap-1 bg-[#161928] border border-white/10 rounded-xl p-1">
              {[
                { id: 'all', label: 'Все' },
                { id: 'free', label: 'Бесплатные' },
                { id: 'paid', label: 'Платные' },
              ].map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => {
                    setPriceType(pt.id as typeof priceType);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    priceType === pt.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 14 App Categories */}
        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/6">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              category === 'all'
                ? 'bg-white text-slate-950 font-semibold'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Все категории
          </button>
          {APP_CATEGORIES.map((cat) => {
            const count = data?.categoryCounts?.[cat];
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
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

          {(debouncedQuery || category !== 'all' || priceType !== 'all') && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto text-xs text-slate-400 hover:text-white underline cursor-pointer px-2"
            >
              Сбросить
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-[#10121D] border border-white/8 rounded-xl p-4 h-44 animate-pulse" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="bg-[#10121D] border border-white/10 rounded-2xl p-12 text-center">
          <h3 className="font-display text-xl font-semibold text-white">
            Приложения по вашему запросу не найдены
          </h3>
          <p className="text-sm text-slate-400 mt-2">
            Попробуйте изменить категорию или поисковый запрос.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
          >
            Показать все приложения
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.items.map((app) => (
              <AppCard key={app.id} app={app} onSelect={onSelectApp} />
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#121422] border border-white/10 text-sm text-slate-200 disabled:opacity-40 hover:border-blue-500/50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Назад
              </button>
              <span className="text-sm text-slate-400 tabular-nums px-2">
                Страница <strong className="text-white">{page}</strong> из{' '}
                <strong className="text-white">{data.totalPages}</strong>
              </span>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => {
                  setPage((p) => Math.min(data.totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#121422] border border-white/10 text-sm text-slate-200 disabled:opacity-40 hover:border-blue-500/50 cursor-pointer"
              >
                Вперёд
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
