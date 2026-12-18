import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  EyeOff,
  Eye,
  Edit3,
  MessageSquare,
  FolderCog,
  Lock,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr, sanitizeId } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import { ALL_GAME_CATEGORIES, type GameItem, type ReviewItem } from '../types/game';

interface CategoryEntry {
  slug: string;
  name: string;
  description: string;
  isVisible: boolean;
}

export const AdminPanel: React.FC = () => {
  const { user, isAdmin, customGames, refreshAdminOverrides, showToast, setAuthModalOpen } = useStore();
  const [tab, setTab] = useState<'games' | 'categories' | 'reviews'>('games');

  // Form state for adding/editing game
  const [editingId, setEditingId] = useState('');
  const [title, setTitle] = useState('');
  const [developer, setDeveloper] = useState('');
  const [publisher, setPublisher] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [screenshotsText, setScreenshotsText] = useState('');
  const [selectedCats, setSelectedCats] = useState<string[]>(['Action']);
  const [isFree, setIsFree] = useState(false);
  const [priceUsd, setPriceUsd] = useState('19.99');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [officialStoreUrl, setOfficialStoreUrl] = useState('https://store.steampowered.com/');
  const [savingGame, setSavingGame] = useState(false);

  // Base catalog search inside admin for editing/deleting/hiding any of the 800+ games
  const [baseQuery, setBaseQuery] = useState('');
  const [baseGames, setBaseGames] = useState<GameItem[]>([]);

  // Reviews & Categories
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [categories, setCategories] = useState<CategoryEntry[]>([]);
  const [catSlug, setCatSlug] = useState('');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const loadAdminReviews = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const snap = await getDocs(query(collection(db, 'reviews'), limit(50)));
      const list: ReviewItem[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          gameId: String(data.gameId),
          userId: String(data.userId),
          authorName: String(data.authorName || ''),
          authorAvatar: String(data.authorAvatar || ''),
          rating: Number(data.rating || 5),
          comment: String(data.comment || ''),
          status: data.status || 'published',
          createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
        });
      });
      setReviews(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'reviews');
    }
  }, [isAdmin]);

  const loadAdminCategories = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const snap = await getDocs(query(collection(db, 'categories'), limit(50)));
      const list: CategoryEntry[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          slug: d.id,
          name: String(data.name || d.id),
          description: String(data.description || ''),
          isVisible: Boolean(data.isVisible),
        });
      });
      setCategories(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'categories');
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    loadAdminReviews();
    loadAdminCategories();
  }, [isAdmin, loadAdminReviews, loadAdminCategories]);

  useEffect(() => {
    if (!isAdmin) return;
    fetch(`/api/catalog?q=${encodeURIComponent(baseQuery)}&limit=12`)
      .then((r) => r.json())
      .then((res) => setBaseGames(res.items || []))
      .catch(() => {});
  }, [isAdmin, baseQuery]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#10121D] border border-white/10 rounded-2xl p-8 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            Доступ ограничен правами администратора
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Административная панель защищена правилами безопасности Firestore. Для управления каталогом, ценами, категориями и отзывами войдите под подтверждённым аккаунтом администратора.
          </p>
          {!user && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
            >
              Войти в аккаунт
            </button>
          )}
        </div>
      </div>
    );
  }

  const populateFormFromGame = (g: GameItem) => {
    setEditingId(g.id);
    setTitle(g.title);
    setDeveloper(g.developer);
    setPublisher(g.publisher);
    setDescription(g.description);
    setCoverUrl(g.coverUrl);
    setScreenshotsText((g.screenshots || []).join('\n'));
    setSelectedCats(g.categories.length ? g.categories.slice(0, 10) : ['Action']);
    setIsFree(g.isFree);
    setPriceUsd(g.priceUsd !== null ? String(g.priceUsd) : '0');
    setDiscountPercent(String(g.discountPercent || 0));
    setOfficialStoreUrl(g.officialStoreUrl || 'https://store.steampowered.com/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGame(true);
    const safeId = sanitizeId(editingId || `custom-${Date.now()}`);
    const parsedScreenshots = screenshotsText
      .split('\n')
      .map((s) => clampStr(s, 500))
      .filter(Boolean)
      .slice(0, 10);

    const payload = {
      gameId: safeId,
      title: clampStr(title, 180),
      developer: clampStr(developer || 'Independent', 140),
      publisher: clampStr(publisher || developer || 'Independent', 140),
      description: clampStr(description, 3000),
      coverUrl: clampStr(coverUrl, 500),
      screenshots: parsedScreenshots,
      categories: selectedCats.length ? selectedCats.slice(0, 10) : ['Action'],
      isFree,
      priceUsd: isFree ? 0 : Math.max(0, Math.min(10000, Number(priceUsd) || 0)),
      discountPercent: isFree ? 0 : Math.max(0, Math.min(99, Math.round(Number(discountPercent) || 0))),
      officialStoreUrl: clampStr(officialStoreUrl || 'https://store.steampowered.com/', 500),
      isActive: true,
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'customGames', safeId), payload);
      await refreshAdminOverrides();
      showToast(`Игра «${payload.title}» сохранена!`);
      setEditingId('');
      setTitle('');
      setDeveloper('');
      setPublisher('');
      setDescription('');
      setCoverUrl('');
      setScreenshotsText('');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `customGames/${safeId}`);
    } finally {
      setSavingGame(false);
    }
  };

  const handleDeleteOrHideGame = async (game: GameItem) => {
    const safeId = sanitizeId(game.id);
    if (game.isCustom) {
      try {
        await deleteDoc(doc(db, 'customGames', safeId));
        await refreshAdminOverrides();
        showToast(`Удалена пользовательская игра: ${game.title}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `customGames/${safeId}`);
      }
    } else {
      try {
        await setDoc(doc(db, 'hiddenGames', safeId), {
          gameId: safeId,
          hidden: true,
          updatedAt: serverTimestamp(),
        });
        await refreshAdminOverrides();
        showToast(`Игра «${game.title}» скрыта из каталога`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `hiddenGames/${safeId}`);
      }
    }
  };

  const handleToggleReviewStatus = async (rev: ReviewItem) => {
    const nextStatus = rev.status === 'published' ? 'hidden' : 'published';
    try {
      await updateDoc(doc(db, 'reviews', rev.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await loadAdminReviews();
      showToast(`Статус отзыва изменён на ${nextStatus}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${rev.id}`);
    }
  };

  const handleDeleteReview = async (revId: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', revId));
      await loadAdminReviews();
      showToast('Отзыв удалён');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reviews/${revId}`);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeSlug = sanitizeId(catSlug || catName.toLowerCase());
    try {
      await setDoc(doc(db, 'categories', safeSlug), {
        slug: safeSlug,
        name: clampStr(catName, 80),
        description: clampStr(catDesc, 300),
        isVisible: true,
        updatedAt: serverTimestamp(),
      });
      setCatSlug('');
      setCatName('');
      setCatDesc('');
      await loadAdminCategories();
      showToast('Категория сохранена');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${safeSlug}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-pink-400 mb-1">
            <ShieldCheck className="w-4 h-4" />
            Защищённый режим администратора ({user.email})
          </div>
          <h1 className="font-display text-3xl font-bold text-white">
            Админ-панель GAMEZONE
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('games')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'games' ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300'
            }`}
          >
            <Plus className="w-4 h-4" />
            Игры и цены
          </button>
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'categories' ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300'
            }`}
          >
            <FolderCog className="w-4 h-4" />
            Категории ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'reviews' ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Модерация отзывов ({reviews.length})
          </button>
        </div>
      </div>

      {tab === 'games' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add / Edit Form */}
          <form
            onSubmit={handleSaveGame}
            className="lg:col-span-6 bg-[#0F111C] border border-white/10 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">
              {editingId ? `Редактирование: ${editingId}` : 'Добавить новую игру в каталог'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Название игры</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Разработчик</label>
                <input
                  type="text"
                  required
                  value={developer}
                  onChange={(e) => setDeveloper(e.target.value)}
                  className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Цена (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  disabled={isFree}
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white disabled:opacity-40"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Скидка (%)</label>
                <input
                  type="number"
                  min="0"
                  max="99"
                  disabled={isFree}
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white disabled:opacity-40"
                />
              </div>
              <label className="flex items-center gap-2 py-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFree}
                  onChange={(e) => setIsFree(e.target.checked)}
                />
                Бесплатная игра
              </label>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">URL обложки</label>
              <input
                type="url"
                required
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Скриншоты (по одному URL на строку)
              </label>
              <textarea
                rows={3}
                value={screenshotsText}
                onChange={(e) => setScreenshotsText(e.target.value)}
                placeholder="https://.../ss1.jpg"
                className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Описание</label>
              <textarea
                rows={3}
                required
                minLength={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Категории</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_GAME_CATEGORIES.map((cat) => {
                  const active = selectedCats.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setSelectedCats((prev) =>
                          active ? prev.filter((c) => c !== cat) : [...prev, cat].slice(0, 10)
                        )
                      }
                      className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                        active ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={savingGame}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {savingGame ? 'Сохранение...' : editingId ? 'Обновить игру' : 'Добавить игру'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => setEditingId('')}
                  className="px-4 py-2.5 rounded-xl bg-white/5 text-slate-300 text-sm cursor-pointer"
                >
                  Отмена
                </button>
              )}
            </div>
          </form>

          {/* Existing & Custom Games Manager */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-[#0F111C] border border-white/10 rounded-2xl p-5 space-y-4">
              <h3 className="font-display text-base font-bold text-white">
                Пользовательские игры и правки ({customGames.length})
              </h3>
              {customGames.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Вы ещё не добавляли и не переопределяли игры вручную.
                </p>
              ) : (
                <div className="space-y-2">
                  {customGames.map((cg) => (
                    <div
                      key={cg.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#151828] border border-white/8"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{cg.title}</div>
                        <div className="text-xs text-slate-400">
                          {cg.isFree || cg.priceUsd === 0
                            ? 'Бесплатно'
                            : cg.priceUsd !== null
                            ? `$${cg.priceUsd.toFixed(2)}`
                            : 'Цена в оф. магазине'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => populateFormFromGame(cg)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 cursor-pointer"
                          title="Редактировать"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOrHideGame(cg)}
                          className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                          title="Удалить"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#0F111C] border border-white/10 rounded-2xl p-5 space-y-4">
              <h3 className="font-display text-base font-bold text-white">
                Управление основным каталогом (650+ игр)
              </h3>
              <input
                type="text"
                value={baseQuery}
                onChange={(e) => setBaseQuery(e.target.value)}
                placeholder="Найти игру для изменения цены, обложки или скрытия..."
                className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
              />
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {baseGames.map((bg) => (
                  <div
                    key={bg.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#151828] border border-white/6"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{bg.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {bg.developer} ·{' '}
                        {bg.isFree || bg.priceUsd === 0
                          ? 'Бесплатно'
                          : bg.priceUsd !== null
                          ? `$${bg.priceUsd.toFixed(2)}`
                          : 'Цена в оф. магазине'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => populateFormFromGame(bg)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 cursor-pointer"
                        title="Изменить цену / описание / обложку"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrHideGame(bg)}
                        className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                        title="Скрыть игру из каталога"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-5 bg-[#0F111C] border border-white/10 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">
              Добавить / обновить категорию
            </h2>
            <input
              type="text"
              required
              placeholder="Slug (например, Indie)"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              required
              placeholder="Название на русском (например, Инди)"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="Описание категории"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full bg-[#161928] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
            >
              Сохранить категорию
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#0F111C] border border-white/10 rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-white">
              Настроенные категории в Firestore ({categories.length})
            </h3>
            {categories.length === 0 ? (
              <p className="text-xs text-slate-400">Используются базовые 17 категорий.</p>
            ) : (
              categories.map((c) => (
                <div
                  key={c.slug}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#151828] border border-white/8"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {c.name} <span className="text-xs text-slate-500">({c.slug})</span>
                    </div>
                    <div className="text-xs text-slate-400">{c.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDoc(doc(db, 'categories', c.slug));
                      await loadAdminCategories();
                    }}
                    className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="bg-[#0F111C] border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-white">
            Модерация отзывов игроков
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-400">Отзывов пока нет.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl bg-[#151828] border border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-slate-400">
                      Игра: <strong className="text-white">{rev.gameId}</strong> · Автор: {rev.authorName} · Оценка: {rev.rating}/5 · Статус:{' '}
                      <span className={rev.status === 'published' ? 'text-blue-400' : 'text-amber-400'}>
                        {rev.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200">{rev.comment}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleReviewStatus(rev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
                    >
                      {rev.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {rev.status === 'published' ? 'Скрыть' : 'Показать'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
