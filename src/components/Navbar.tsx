import React, { useState } from 'react';
import { ShoppingBag, Menu, X, User as UserIcon, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export type AppRoute =
  | 'home'
  | 'catalog'
  | 'apps'
  | 'store'
  | 'browser'
  | 'esports'
  | 'news'
  | 'profile'
  | 'admin'
  | 'game'
  | 'app';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate }) => {
  const {
    user,
    displayName,
    avatarUrl,
    isAdmin,
    cartCount,
    setCartDrawerOpen,
    setAuthModalOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: AppRoute; label: string }[] = [
    { id: 'catalog', label: 'Каталог игр' },
    { id: 'apps', label: 'Приложения' },
    { id: 'store', label: 'Магазин' },
    { id: 'browser', label: 'Браузерные' },
    { id: 'esports', label: 'Киберспорт' },
    { id: 'news', label: 'Новости' },
  ];

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#07070C]/90 backdrop-blur-md border-b border-white/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white hover:text-violet-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          GAME<span className="text-violet-400">ZONE</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          {navItems.map((item) => {
            const active =
              currentRoute === item.id ||
              (item.id === 'apps' && currentRoute === 'app') ||
              (item.id === 'catalog' && currentRoute === 'game');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-white border-violet-500'
                    : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action cluster (Cart + Account/Admin) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                currentRoute === 'admin'
                  ? 'bg-pink-500/20 border-pink-500/50 text-pink-200'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:border-pink-500/40'
              }`}
              title="Панель администратора"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-pink-400" />
              Админ
            </button>
          )}

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label="Открыть корзину"
            className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#131522] hover:bg-[#1B1E30] border border-white/10 text-slate-200 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">Корзина</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-mono text-[11px] font-semibold text-violet-300">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <UserIcon className="w-4 h-4 text-violet-300" />
              )}
              <span className="max-w-[96px] truncate">{displayName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Войти
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Меню навигации"
            className="md:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/8 bg-[#0A0B14] px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentRoute === item.id
                  ? 'bg-violet-600/20 text-white'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-pink-300 hover:bg-white/5"
            >
              Админ-панель
            </button>
          )}
        </div>
      )}
    </header>
  );
};
