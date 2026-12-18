import React, { useState } from 'react';
import { User, Heart, History, ShoppingBag, LogOut, Save, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GameArtwork } from './GameArtwork';

interface ProfilePageProps {
  onSelectGame: (gameId: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onSelectGame }) => {
  const {
    user,
    displayName,
    avatarUrl,
    favorites,
    history,
    orders,
    setAuthModalOpen,
    updateUserProfileInfo,
    logout,
  } = useStore();

  const [tab, setTab] = useState<'favorites' | 'history' | 'orders'>('favorites');
  const [editName, setEditName] = useState(displayName);
  const [editAvatar, setEditAvatar] = useState(avatarUrl);
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfileInfo(editName, editAvatar);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header Card */}
      <div className="bg-[#0F111C] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-violet-500/40"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-violet-600/25 border border-violet-500/40 flex items-center justify-center text-violet-300">
              <User className="w-8 h-8" />
            </div>
          )}
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {user ? displayName : 'Профиль гостя'}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {user
                ? `${user.email}${user.emailVerified ? ' · Подтверждён' : ' · Требуется подтверждение email'}`
                : 'Избранное и история просмотров сохраняются локально. Войдите для синхронизации заказов и отзывов.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Выйти
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
            >
              Войти или зарегистрироваться
            </button>
          )}
        </div>
      </div>

      {/* Edit Profile Form (when signed in) */}
      {user && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-[#0F111C] border border-white/8 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-4">
            <label className="block text-xs text-slate-400 mb-1">Имя пользователя</label>
            <input
              type="text"
              required
              maxLength={80}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="md:col-span-6">
            <label className="block text-xs text-slate-400 mb-1">URL аватара (https://...)</label>
            <input
              type="url"
              maxLength={500}
              value={editAvatar}
              onChange={(e) => setEditAvatar(e.target.value)}
              placeholder="https://..."
              className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Сохр...' : 'Сохранить'}
            </button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/8 pb-3">
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            tab === 'favorites' ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          Избранное ({favorites.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            tab === 'history' ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          История просмотров ({history.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            tab === 'orders' ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Покупки и заказы ({orders.length})
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'favorites' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {favorites.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-slate-400">
              Список избранного пока пуст. Нажмите на сердце на любой карточке игры!
            </div>
          ) : (
            favorites.map((fav) => (
              <button
                key={fav.gameId}
                type="button"
                onClick={() => onSelectGame(fav.gameId)}
                className="bg-[#10121D] border border-white/8 hover:border-violet-500/40 rounded-xl overflow-hidden text-left transition-all cursor-pointer"
              >
                <GameArtwork
                  src={fav.coverUrl}
                  alt={fav.title}
                  title={fav.title}
                  aspectClass="aspect-[16/9]"
                />
                <div className="p-3.5">
                  <div className="font-display font-semibold text-sm text-white truncate">
                    {fav.title}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Добавлено {new Date(fav.addedAtMs).toLocaleDateString('ru-RU')}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {history.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-slate-400">
              Вы ещё не открывали страницы игр.
            </div>
          ) : (
            history.map((h) => (
              <button
                key={h.gameId}
                type="button"
                onClick={() => onSelectGame(h.gameId)}
                className="bg-[#10121D] border border-white/8 hover:border-blue-500/40 rounded-xl overflow-hidden text-left transition-all cursor-pointer"
              >
                <GameArtwork
                  src={h.coverUrl}
                  alt={h.title}
                  title={h.title}
                  aspectClass="aspect-[16/9]"
                />
                <div className="p-3.5">
                  <div className="font-display font-semibold text-sm text-white truncate">
                    {h.title}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Просмотрено {new Date(h.viewedAtMs).toLocaleString('ru-RU')}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {!user ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Войдите в аккаунт, чтобы просматривать историю заказов и цифровых лицензий.
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              У вас пока нет оформленных заказов.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.orderId}
                className="p-5 rounded-2xl bg-[#10121D] border border-white/10 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
                  <div>
                    <span className="font-mono text-xs text-slate-400">{ord.orderId}</span>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {new Date(ord.createdAtMs).toLocaleString('ru-RU')}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold ${
                        ord.status === 'free_claimed'
                          ? 'text-blue-400'
                          : ord.status === 'pending_payment'
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {ord.status === 'free_claimed'
                        ? 'Бесплатная лицензия получена'
                        : ord.status === 'pending_payment'
                        ? 'Ожидает подключения оплаты'
                        : 'Отменён'}
                    </span>
                    <span className="font-mono font-bold text-white tabular-nums">
                      ${ord.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-400">{ord.paymentNote}</div>
                <div className="space-y-1.5">
                  {ord.items.map((item, idx) => (
                    <div
                      key={`${item.gameId}-${idx}`}
                      className="flex items-center justify-between text-sm text-slate-200"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectGame(item.gameId)}
                        className="hover:text-violet-300 cursor-pointer text-left"
                      >
                        {item.title} × {item.quantity}
                      </button>
                      <span className="tabular-nums text-xs text-slate-400">
                        {item.isFree ? 'Бесплатно' : `$${(item.priceUsd * item.quantity).toFixed(2)}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
