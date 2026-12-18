import React, { useState, useCallback, useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar, type AppRoute } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { CatalogExplorer } from './components/CatalogExplorer';
import { AppsStorePage } from './components/AppsStorePage';
import { GameDetailPage } from './components/GameDetailPage';
import { AppDetailPage } from './components/AppDetailPage';
import { BrowserGamesHub } from './components/BrowserGamesHub';
import { EsportsAndNewsPage } from './components/EsportsAndNewsPage';
import { ProfilePage } from './components/ProfilePage';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import type { GameItem, SearchScope } from './types/game';

interface ParsedRoute {
  route: AppRoute;
  itemId?: string;
}

function parseBrowserLocation(): ParsedRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/' || path === '/home') return { route: 'home' };
  if (path === '/catalog') return { route: 'catalog' };
  if (path === '/apps') return { route: 'apps' };
  if (path === '/store') return { route: 'store' };
  if (path === '/browser') return { route: 'browser' };
  if (path === '/esports') return { route: 'esports' };
  if (path === '/news') return { route: 'news' };
  if (path === '/profile') return { route: 'profile' };
  if (path === '/admin') return { route: 'admin' };
  if (path.startsWith('/game/')) {
    return { route: 'game', itemId: decodeURIComponent(path.slice(6)) };
  }
  if (path.startsWith('/app/')) {
    return { route: 'app', itemId: decodeURIComponent(path.slice(5)) };
  }

  // Hash fallback compatibility
  const hash = window.location.hash.replace('#', '');
  if (['catalog', 'apps', 'store', 'browser', 'esports', 'news', 'profile', 'admin'].includes(hash)) {
    return { route: hash as AppRoute };
  }
  return { route: 'home' };
}

function buildRoutePath(route: AppRoute, itemId?: string): string {
  if (route === 'home') return '/';
  if (route === 'game' && itemId) return `/game/${encodeURIComponent(itemId)}`;
  if (route === 'app' && itemId) return `/app/${encodeURIComponent(itemId)}`;
  return `/${route}`;
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  home: 'GAMEZONE — Магазин игр, приложений и браузерных аркад',
  catalog: 'GAMEZONE — Каталог игр',
  apps: 'GAMEZONE — Магазин приложений (Apps Store)',
  store: 'GAMEZONE — Магазин лицензий и скидок',
  browser: 'GAMEZONE — Браузерные игры онлайн',
  esports: 'GAMEZONE — Киберспорт',
  news: 'GAMEZONE — Игровые новости',
  profile: 'GAMEZONE — Профиль игрока',
  admin: 'GAMEZONE — Панель администратора',
  game: 'GAMEZONE — Страница игры',
  app: 'GAMEZONE — Страница приложения',
};

const GameZoneShell: React.FC = () => {
  const { toastMessage } = useStore();

  const initial = parseBrowserLocation();
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [selectedGameId, setSelectedGameId] = useState<string>(
    initial.route === 'game' ? initial.itemId || '' : ''
  );
  const [selectedAppId, setSelectedAppId] = useState<string>(
    initial.route === 'app' ? initial.itemId || '' : ''
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchScope, setSearchScope] = useState<SearchScope>('games');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [selectedPriceType, setSelectedPriceType] = useState<'all' | 'free' | 'paid' | 'discount'>('all');
  const [activeBrowserGame, setActiveBrowserGame] = useState<GameItem | null>(null);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const syncUrl = useCallback((nextRoute: AppRoute, itemId?: string) => {
    const targetPath = buildRoutePath(nextRoute, itemId);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ route: nextRoute, itemId }, '', targetPath);
    }
    document.title = ROUTE_TITLES[nextRoute] || ROUTE_TITLES.home;
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[route] || ROUTE_TITLES.home;
  }, [route]);

  const navigate = useCallback(
    (nextRoute: AppRoute) => {
      setRoute(nextRoute);
      if (nextRoute === 'catalog') {
        setSearchScope('games');
        setSelectedSection('');
        setSelectedPriceType('all');
      } else if (nextRoute === 'store') {
        setSearchScope('games');
        setSelectedSection('');
        setSelectedPriceType('all');
      } else if (nextRoute === 'apps') {
        setSearchQuery('');
        setSelectedCategory('all');
      }
      syncUrl(nextRoute);
      scrollTop();
    },
    [syncUrl]
  );

  const openGame = useCallback(
    (gameId: string) => {
      setSelectedGameId(gameId);
      setRoute('game');
      syncUrl('game', gameId);
      scrollTop();
    },
    [syncUrl]
  );

  const openApp = useCallback(
    (appId: string) => {
      setSelectedAppId(appId);
      setRoute('app');
      syncUrl('app', appId);
      scrollTop();
    },
    [syncUrl]
  );

  const handleSearchCatalog = useCallback(
    (q: string, scope: SearchScope = 'all') => {
      setSearchQuery(q);
      setSearchScope(scope);
      setSelectedCategory('all');
      setSelectedSection('');
      setSelectedPriceType('all');
      const target: AppRoute = scope === 'apps' ? 'apps' : 'catalog';
      setRoute(target);
      syncUrl(target);
      scrollTop();
    },
    [syncUrl]
  );

  const handleBrowseCategory = useCallback(
    (category: string) => {
      setSearchQuery('');
      setSearchScope('games');
      setSelectedCategory(category);
      setSelectedSection('');
      setSelectedPriceType('all');
      setRoute('catalog');
      syncUrl('catalog');
      scrollTop();
    },
    [syncUrl]
  );

  const handleBrowseSection = useCallback(
    (section: string, priceType: 'all' | 'free' | 'paid' | 'discount' = 'all') => {
      setSearchQuery('');
      setSearchScope('games');
      setSelectedCategory('all');
      setSelectedSection(section);
      setSelectedPriceType(priceType);
      setRoute('catalog');
      syncUrl('catalog');
      scrollTop();
    },
    [syncUrl]
  );

  const handlePlayBrowser = useCallback(
    (game: GameItem) => {
      setActiveBrowserGame(game);
      setRoute('browser');
      syncUrl('browser');
      scrollTop();
    },
    [syncUrl]
  );

  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseBrowserLocation();
      setRoute(parsed.route);
      if (parsed.route === 'game' && parsed.itemId) {
        setSelectedGameId(parsed.itemId);
      } else if (parsed.route === 'app' && parsed.itemId) {
        setSelectedAppId(parsed.itemId);
      }
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#07070C] text-[#F3F4F8] flex flex-col">
      <Navbar currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            onSelectGame={openGame}
            onSelectApp={openApp}
            onSearchCatalog={handleSearchCatalog}
            onBrowseCategory={handleBrowseCategory}
            onBrowseSection={handleBrowseSection}
            onNavigateRoute={(r) => navigate(r)}
            onPlayBrowser={handlePlayBrowser}
          />
        )}

        {(route === 'catalog' || route === 'store') && (
          <CatalogExplorer
            initialQuery={searchQuery}
            initialCategory={selectedCategory}
            initialSection={selectedSection}
            initialPriceType={selectedPriceType}
            initialScope={route === 'store' ? 'games' : searchScope}
            mode={route === 'store' ? 'store' : 'catalog'}
            onSelectGame={openGame}
            onSelectApp={openApp}
            onPlayBrowser={handlePlayBrowser}
          />
        )}

        {route === 'apps' && (
          <AppsStorePage
            initialQuery={searchQuery}
            initialCategory={selectedCategory}
            onSelectApp={openApp}
            onSwitchToUnifiedSearch={(q) => handleSearchCatalog(q, 'all')}
          />
        )}

        {route === 'game' && selectedGameId && (
          <GameDetailPage
            gameId={selectedGameId}
            onBack={() => navigate('catalog')}
            onSelectGame={openGame}
            onPlayBrowser={handlePlayBrowser}
          />
        )}

        {route === 'app' && selectedAppId && (
          <AppDetailPage
            appId={selectedAppId}
            onBack={() => navigate('apps')}
            onSelectApp={openApp}
          />
        )}

        {route === 'browser' && (
          <BrowserGamesHub
            initialActiveGame={activeBrowserGame}
            onSelectGame={openGame}
          />
        )}

        {(route === 'esports' || route === 'news') && (
          <EsportsAndNewsPage tab={route} onSelectGame={openGame} />
        )}

        {route === 'profile' && <ProfilePage onSelectGame={openGame} />}

        {route === 'admin' && <AdminPanel />}
      </main>

      <footer className="border-t border-white/8 bg-[#050509] py-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <img src="/favicon.svg" alt="GAMEZONE логотип" className="w-6 h-6 rounded-md" />
              <span className="font-display text-lg font-extrabold text-white">
                GAME<span className="text-violet-400">ZONE</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              © {new Date().getFullYear()} GAMEZONE Marketplace. Все права на торговые марки игр и приложений принадлежат их издателям.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
            <button type="button" onClick={() => navigate('catalog')} className="hover:text-white cursor-pointer">
              Каталог игр
            </button>
            <button type="button" onClick={() => navigate('apps')} className="hover:text-white cursor-pointer">
              Приложения
            </button>
            <button type="button" onClick={() => navigate('store')} className="hover:text-white cursor-pointer">
              Магазин
            </button>
            <button type="button" onClick={() => navigate('browser')} className="hover:text-white cursor-pointer">
              Браузерные игры
            </button>
            <button type="button" onClick={() => navigate('esports')} className="hover:text-white cursor-pointer">
              Киберспорт
            </button>
            <button type="button" onClick={() => navigate('news')} className="hover:text-white cursor-pointer">
              Новости
            </button>
            <button type="button" onClick={() => navigate('profile')} className="hover:text-white cursor-pointer">
              Профиль
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer onGoToPurchases={() => navigate('profile')} />
      <AuthModal />

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#151828] border border-violet-500/40 text-sm font-medium text-white shadow-2xl max-w-sm">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <GameZoneShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
