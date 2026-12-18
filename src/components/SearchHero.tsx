import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight, Sparkles, X, Smartphone } from 'lucide-react';
import type { SearchScope } from '../types/game';
import { GameArtwork } from './GameArtwork';

interface SuggestItem {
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
}

interface SearchHeroProps {
  totalGamesCount: number;
  totalAppsCount: number;
  onSearchSubmit: (query: string, scope: SearchScope) => void;
  onSelectGame: (gameId: string) => void;
  onSelectApp: (appId: string) => void;
  onGoToApps: () => void;
  onGoToBrowser: () => void;
}

const POPULAR_QUERIES = [
  'Telegram',
  'Minecraft',
  'ChatGPT',
  'GTA V',
  'Spotify',
  'CS2',
  'TikTok',
  'CapCut',
];

export const SearchHero: React.FC<SearchHeroProps> = ({
  totalGamesCount,
  totalAppsCount,
  onSearchSubmit,
  onSelectGame,
  onSelectApp,
  onGoToApps,
  onGoToBrowser,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [suggestions, setSuggestions] = useState<SuggestItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/suggest?q=${encodeURIComponent(trimmed)}&type=${encodeURIComponent(scope)}`
        );
        const data = await res.json();
        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
        setOpen(true);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => window.clearTimeout(timer);
  }, [query, scope]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    onSearchSubmit(query.trim(), scope);
  };

  return (
    <section className="relative overflow-hidden border-b border-white/8">
      <div className="absolute inset-0">
        <img
          src="/src/assets/images/hero_gamezone_arena_1797583977077.jpg"
          alt="Игровой и цифровой маркетплейс GAMEZONE"
          className="w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07070C]/80 via-[#07070C]/85 to-[#07070C]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
        <div className="max-w-3xl">
          <div className="text-xs font-medium tracking-wide text-violet-300 mb-3">
            Цифровой маркетплейс · {totalGamesCount.toLocaleString('ru-RU')}+ игр и {totalAppsCount}+ приложений
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08] text-balance">
            GAME<span className="text-violet-400">ZONE</span> — игры, приложения и браузерные хиты в одном маркетплейсе
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Единый поиск по проверенным играм для ПК, смартфонов и браузера, а также официальным приложениям с реальными скриншотами и прямыми ссылками на загрузку.
          </p>

          {/* Unified Google Play-style Search Bar with Scope Switcher */}
          <div ref={containerRef} className="relative mt-7 max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#111320]/90 border border-white/10">
              {[
                { id: 'all', label: 'Все' },
                { id: 'games', label: 'Игры' },
                { id: 'apps', label: 'Приложения' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScope(item.id as SearchScope)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    scope === item.id
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="relative flex items-center">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  if (suggestions.length > 0) setOpen(true);
                }}
                placeholder={
                  scope === 'apps'
                    ? 'Поиск приложений (Telegram, WhatsApp, ChatGPT, Spotify, Canva)...'
                    : scope === 'games'
                    ? 'Поиск игр (Minecraft, GTA V, CS2, VALORANT, Roblox)...'
                    : 'Поиск игр и приложений (Telegram, Minecraft, ChatGPT, CS2, Spotify)...'
                }
                className="w-full bg-[#111320]/95 border border-white/15 focus:border-violet-500 rounded-xl pl-12 pr-28 py-3.5 text-sm sm:text-base text-white placeholder-slate-400 shadow-xl focus:outline-none transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSuggestions([]);
                    setOpen(false);
                  }}
                  aria-label="Очистить поиск"
                  className="absolute right-24 p-1.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Найти
              </button>
            </form>

            {open && (
              <div className="absolute left-0 right-0 mt-2 bg-[#111320] border border-white/12 rounded-xl shadow-2xl overflow-hidden z-30">
                {loading ? (
                  <div className="p-4 text-xs text-slate-400">Поиск по каталогу...</div>
                ) : suggestions.length === 0 ? (
                  <div className="p-4 text-xs text-slate-400">
                    Ничего не найдено по запросу «{query}». Попробуйте другое название или переключите фильтр.
                  </div>
                ) : (
                  <ul className="divide-y divide-white/6 max-h-96 overflow-y-auto">
                    {suggestions.map((s) => (
                      <li key={`${s.itemType}-${s.id}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            if (s.itemType === 'app') {
                              onSelectApp(s.id);
                            } else {
                              onSelectGame(s.id);
                            }
                          }}
                          className="w-full flex items-center gap-3 p-3 hover:bg-white/5 text-left transition-colors cursor-pointer"
                        >
                          {s.itemType === 'app' ? (
                            <div className="w-11 h-11 shrink-0 rounded-xl overflow-hidden bg-[#181B2C] border border-white/10">
                              <img
                                src={s.iconUrl || s.coverUrl}
                                alt={s.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-16 shrink-0 rounded-md overflow-hidden">
                              <GameArtwork
                                src={s.coverUrl}
                                alt={s.title}
                                title={s.title}
                                aspectClass="aspect-[16/9]"
                              />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-white truncate">
                              {s.title}
                            </div>
                            <div className="text-xs text-slate-400 truncate">
                              {s.itemType === 'app' ? 'Приложение' : 'Игра'} · {s.developer} · {s.categories.join(', ')}
                            </div>
                          </div>
                          <div className="text-xs font-semibold tabular-nums shrink-0 text-right">
                            {s.isFree || s.priceUsd === 0 ? (
                              <span className="text-blue-400">Бесплатно</span>
                            ) : s.priceUsd !== null ? (
                              <span className="text-white">${s.priceUsd.toFixed(2)}</span>
                            ) : (
                              <span className="text-slate-400">Оф. магазин</span>
                            )}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Popular Quick Queries */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">Часто ищут:</span>
            {POPULAR_QUERIES.map((qItem) => (
              <button
                key={qItem}
                type="button"
                onClick={() => {
                  setQuery(qItem);
                  onSearchSubmit(qItem, 'all');
                }}
                className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-violet-600/25 border border-white/8 text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {qItem}
              </button>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSearchSubmit('', 'games')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Каталог игр
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onGoToApps}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              Магазин приложений
            </button>
            <button
              type="button"
              onClick={onGoToBrowser}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141726] hover:bg-[#1B1F33] border border-white/10 text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-blue-400" />
              Играть в браузере
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
