import React, { useEffect, useState } from 'react';
import { ArrowRight, Flame, Percent, Sparkles, Trophy, Newspaper, Gamepad2, Smartphone } from 'lucide-react';
import {
  ALL_GAME_CATEGORIES,
  CATEGORY_LABELS_RU,
  type AppItem,
  type AppsResponse,
  type CatalogResponse,
  type GameItem,
  type NewsItem,
  type SearchScope,
} from '../types/game';
import { SearchHero } from './SearchHero';
import { GameCard } from './GameCard';
import { AppCard } from './AppCard';
import { useStore } from '../context/StoreContext';

interface HomePageProps {
  onSelectGame: (gameId: string) => void;
  onSelectApp: (appId: string) => void;
  onSearchCatalog: (query: string, scope: SearchScope) => void;
  onBrowseCategory: (category: string) => void;
  onBrowseSection: (section: string, priceType?: 'all' | 'free' | 'paid' | 'discount') => void;
  onNavigateRoute: (route: 'catalog' | 'apps' | 'store' | 'browser' | 'esports' | 'news') => void;
  onPlayBrowser: (game: GameItem) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onSelectGame,
  onSelectApp,
  onSearchCatalog,
  onBrowseCategory,
  onBrowseSection,
  onNavigateRoute,
  onPlayBrowser,
}) => {
  const { hiddenGameIds, customGames } = useStore();
  const [popular, setPopular] = useState<GameItem[]>([]);
  const [popularApps, setPopularApps] = useState<AppItem[]>([]);
  const [discounted, setDiscounted] = useState<GameItem[]>([]);
  const [freeHits, setFreeHits] = useState<GameItem[]>([]);
  const [newReleases, setNewReleases] = useState<GameItem[]>([]);
  const [totalCount, setTotalCount] = useState(654);
  const [totalAppsCount, setTotalAppsCount] = useState(71);
  const [news, setNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    fetch('/api/catalog?sort=popular&limit=8')
      .then((r) => r.json())
      .then((res: CatalogResponse) => {
        setPopular(res.items || []);
        setTotalCount(res.total || 654);
      })
      .catch(() => {});

    fetch('/api/apps?sort=popular&limit=6')
      .then((r) => r.json())
      .then((res: AppsResponse) => {
        setPopularApps(res.items || []);
        setTotalAppsCount(res.total || 71);
      })
      .catch(() => {});

    fetch('/api/catalog?priceType=discount&sort=discount&limit=4')
      .then((r) => r.json())
      .then((res: CatalogResponse) => setDiscounted(res.items || []))
      .catch(() => {});

    fetch('/api/catalog?priceType=free&sort=popular&limit=4')
      .then((r) => r.json())
      .then((res: CatalogResponse) => setFreeHits(res.items || []))
      .catch(() => {});

    fetch('/api/catalog?section=new&sort=popular&limit=4')
      .then((r) => r.json())
      .then((res: CatalogResponse) => setNewReleases(res.items || []))
      .catch(() => {});

    fetch('/api/news')
      .then((r) => r.json())
      .then((res: { items?: NewsItem[] }) => setNews((res.items || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const filterVisible = (arr: GameItem[]) =>
    arr.filter((g) => !hiddenGameIds.has(g.id));

  const mergedPopular = [
    ...customGames.filter((c) => !hiddenGameIds.has(c.id)).slice(0, 2),
    ...filterVisible(popular),
  ].slice(0, 8);

  return (
    <div>
      <SearchHero
        totalGamesCount={totalCount + customGames.length}
        totalAppsCount={totalAppsCount}
        onSearchSubmit={onSearchCatalog}
        onSelectGame={onSelectGame}
        onSelectApp={onSelectApp}
        onGoToApps={() => onNavigateRoute('apps')}
        onGoToBrowser={() => onNavigateRoute('browser')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
        {/* Popular & Top Games */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-violet-400 mb-1">
                <Flame className="w-4 h-4" />
                Выбор игроков
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Популярные игры и Топ-100
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onBrowseSection('top100')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-pink-400 hover:text-pink-300 cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                Топ-100
              </button>
              <button
                type="button"
                onClick={() => onNavigateRoute('catalog')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-400 hover:text-violet-300 cursor-pointer"
              >
                Весь каталог
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {mergedPopular.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                onSelect={onSelectGame}
                onPlayBrowser={onPlayBrowser}
              />
            ))}
          </div>
        </section>

        {/* Popular Apps Store Section */}
        {popularApps.length > 0 && (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-blue-400 mb-1">
                  <Smartphone className="w-4 h-4" />
                  Apps Store
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Популярные приложения
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateRoute('apps')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                Все приложения
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {popularApps.map((app) => (
                <AppCard key={app.id} app={app} onSelect={onSelectApp} />
              ))}
            </div>
          </section>
        )}

        {/* Curated Editorial Spotlights (2-column balanced split using generated images) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#10121D] flex flex-col justify-end min-h-[280px]">
            <img
              src="/src/assets/images/featured_rpg_world_1797583976167.jpg"
              alt="Рекомендуемые RPG и открытые миры"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07070C] via-[#07070C]/55 to-transparent" />
            <div className="relative p-6 sm:p-8">
              <div className="text-xs font-medium text-violet-300 mb-1.5">
                Рекомендуемая подборка
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                Эпические RPG и Открытый мир
              </h3>
              <p className="text-sm text-slate-300 mt-2 max-w-md">
                Elden Ring, Baldur’s Gate 3, Genshin Impact, Cyberpunk 2077 и ещё десятки миров с сотнями часов сюжета.
              </p>
              <button
                type="button"
                onClick={() => onBrowseCategory('RPG')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
              >
                Смотреть RPG
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#10121D] flex flex-col justify-end min-h-[280px]">
            <img
              src="/src/assets/images/featured_tactical_shooter_1797583979412.jpg"
              alt="Соревновательные шутеры"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07070C] via-[#07070C]/55 to-transparent" />
            <div className="relative p-6 sm:p-8">
              <div className="text-xs font-medium text-blue-300 mb-1.5">
                Онлайн-сражения и Киберспорт
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                Тактические шутеры и Королевские битвы
              </h3>
              <p className="text-sm text-slate-300 mt-2 max-w-md">
                Counter-Strike 2, VALORANT, PUBG, Fortnite, Standoff 2 и Call of Duty — проверьте свой аим.
              </p>
              <button
                type="button"
                onClick={() => onBrowseCategory('Shooting')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Перейти к шутерам
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Discounts + Free + New Releases Tabs */}
        <section className="space-y-10">
          {discounted.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                  <Percent className="w-5 h-5 text-pink-400" />
                  Игры со скидками
                </h2>
                <button
                  type="button"
                  onClick={() => onBrowseSection('discounts', 'discount')}
                  className="text-sm font-semibold text-pink-400 hover:text-pink-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  Все скидки <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filterVisible(discounted).map((g) => (
                  <GameCard key={g.id} game={g} onSelect={onSelectGame} onPlayBrowser={onPlayBrowser} />
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-400" />
                Бесплатные хиты и новинки
              </h2>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onBrowseSection('free', 'free')}
                  className="text-sm font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                >
                  Все бесплатные
                </button>
                <button
                  type="button"
                  onClick={() => onBrowseSection('paid', 'paid')}
                  className="text-sm font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Платные игры
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filterVisible(freeHits).map((g) => (
                <GameCard key={g.id} game={g} onSelect={onSelectGame} onPlayBrowser={onPlayBrowser} />
              ))}
            </div>
          </div>

          {newReleases.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-violet-400" />
                  Новинки и браузерные релизы
                </h2>
                <button
                  type="button"
                  onClick={() => onBrowseSection('new')}
                  className="text-sm font-semibold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  Все новинки <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filterVisible(newReleases).map((g) => (
                  <GameCard key={g.id} game={g} onSelect={onSelectGame} onPlayBrowser={onPlayBrowser} />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* All 17 Categories Showcase */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-2xl font-bold text-white">
              Популярные категории
            </h2>
            <span className="text-xs text-slate-400">17 игровых жанров и форматов</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {ALL_GAME_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onBrowseCategory(cat)}
                className="p-4 rounded-xl bg-[#10121D] hover:bg-[#16192A] border border-white/8 hover:border-violet-500/40 text-left transition-all cursor-pointer group"
              >
                <div className="font-display font-semibold text-sm text-white group-hover:text-violet-300">
                  {CATEGORY_LABELS_RU[cat]}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{cat}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Latest Official Gaming News Preview */}
        {news.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-violet-400" />
                Официальные игровые новости
              </h2>
              <button
                type="button"
                onClick={() => onNavigateRoute('news')}
                className="text-sm font-semibold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1 cursor-pointer"
              >
                Все новости <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {news.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#10121D] border border-white/8 hover:border-violet-500/40 rounded-xl overflow-hidden flex flex-col transition-all hover:-translate-y-0.5"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.gameTitle}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/9] object-cover"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-slate-400">
                        {item.gameTitle} · {new Date(item.dateUnix * 1000).toLocaleDateString('ru-RU')}
                      </div>
                      <h3 className="mt-1.5 font-display font-semibold text-base text-white line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs text-slate-400 line-clamp-3 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
