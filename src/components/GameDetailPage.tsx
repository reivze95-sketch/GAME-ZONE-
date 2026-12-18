import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Star,
  Heart,
  ShoppingBag,
  ExternalLink,
  Play,
  Cpu,
  HardDrive,
  Monitor,
  Send,
  Check,
} from 'lucide-react';
import type { GameDetailResponse, GameItem, ReviewItem } from '../types/game';
import { CATEGORY_LABELS_RU, type GameCategory } from '../types/game';
import { GameArtwork } from './GameArtwork';
import { GameCard } from './GameCard';
import { useStore } from '../context/StoreContext';
import { isValidSafeUrl } from '../lib/firebase';

interface GameDetailPageProps {
  gameId: string;
  onBack: () => void;
  onSelectGame: (gameId: string) => void;
  onPlayBrowser: (game: GameItem) => void;
}

export const GameDetailPage: React.FC<GameDetailPageProps> = ({
  gameId,
  onBack,
  onSelectGame,
  onPlayBrowser,
}) => {
  const {
    user,
    customGames,
    addToCart,
    toggleFavorite,
    isFavorite,
    recordGameView,
    loadReviewsForGame,
    submitReview,
    setAuthModalOpen,
    setCartDrawerOpen,
  } = useStore();

  const [detail, setDetail] = useState<GameDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeScreenshot, setActiveScreenshot] = useState<string>('');

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);

    const customMatch = customGames.find((c) => c.id === gameId);

    fetch(`/api/games/${encodeURIComponent(gameId)}`)
      .then(async (res) => {
        if (!res.ok) {
          if (customMatch) {
            return { game: customMatch, similar: [] } as GameDetailResponse;
          }
          throw new Error('Игра не найдена в каталоге');
        }
        return (await res.json()) as GameDetailResponse;
      })
      .then((data) => {
        if (cancelled) return;
        const resolvedGame = customMatch ? { ...data.game, ...customMatch } : data.game;
        setDetail({ game: resolvedGame, similar: data.similar || [] });
        const gallery =
          resolvedGame.screenshots && resolvedGame.screenshots.length > 0
            ? resolvedGame.screenshots
            : [resolvedGame.coverUrl];
        setActiveScreenshot(gallery[0] || resolvedGame.coverUrl);
        recordGameView(resolvedGame);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Не удалось загрузить игру');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    loadReviewsForGame(gameId)
      .then((list) => {
        if (!cancelled) setReviews(list);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [gameId, customGames, recordGameView, loadReviewsForGame]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSubmittingReview(true);
    setReviewError(null);
    try {
      await submitReview(gameId, reviewRating, reviewComment);
      setReviewComment('');
      const updated = await loadReviewsForGame(gameId);
      setReviews(updated);
    } catch (err: unknown) {
      setReviewError(err instanceof Error ? err.message : 'Ошибка отправки отзыва');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-white/10 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 aspect-[16/9] bg-white/5 rounded-2xl" />
          <div className="lg:col-span-4 h-96 bg-white/5 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (errorMsg || !detail) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="font-display text-2xl font-bold text-white">
          {errorMsg || 'Игра не найдена'}
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Вернуться в каталог
        </button>
      </div>
    );
  }

  const { game, similar } = detail;
  const fav = isFavorite(game.id);
  const screenshots =
    game.screenshots && game.screenshots.length > 0
      ? game.screenshots
      : [game.coverUrl];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-12">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к каталогу
        </button>
        <div className="text-xs text-slate-400 truncate">
          {game.categories
            .slice(0, 3)
            .map((c) => CATEGORY_LABELS_RU[c as GameCategory] || c)
            .join(' · ')}
        </div>
      </div>

      {/* Main Split: Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Screenshot Gallery & Description */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0F111C]">
            <GameArtwork
              src={activeScreenshot || game.coverUrl}
              alt={`${game.title} — игровой кадр`}
              title={game.title}
              subtitle={game.developer}
              aspectClass="aspect-[16/9]"
              priority
            />
          </div>

          {/* Thumbnail Strip */}
          {screenshots.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {screenshots.map((shot, idx) => {
                const isActive = shot === activeScreenshot;
                return (
                  <button
                    key={`${shot}-${idx}`}
                    type="button"
                    onClick={() => setActiveScreenshot(shot)}
                    className={`rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      isActive
                        ? 'border-violet-500 ring-2 ring-violet-500/30'
                        : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <GameArtwork
                      src={shot}
                      alt={`${game.title} скриншот ${idx + 1}`}
                      title={game.title}
                      aspectClass="aspect-[16/9]"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Description */}
          <div className="bg-[#0F111C] border border-white/8 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Об игре</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
              {game.description}
            </p>

            <div className="pt-4 border-t border-white/8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>
                Жанры: <strong className="text-slate-200">{game.genres.join(', ')}</strong>
              </span>
              <span>
                Платформы: <strong className="text-slate-200">{game.platforms.join(', ')}</strong>
              </span>
              <span>
                Дата выхода: <strong className="text-slate-200">{game.releaseDate}</strong>
              </span>
            </div>
          </div>

          {/* System Requirements */}
          <div className="bg-[#0F111C] border border-white/8 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Monitor className="w-5 h-5 text-blue-400" />
              Системные требования
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#151828] border border-white/6">
                <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-violet-400" />
                  Минимальные
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {game.systemRequirements.minimum}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#151828] border border-white/6">
                <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-blue-400" />
                  Рекомендуемые
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {game.systemRequirements.recommended}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Module */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-[#0F111C] border border-white/10 rounded-2xl p-6 space-y-5">
          <div className="rounded-xl overflow-hidden border border-white/8">
            <GameArtwork
              src={game.coverUrl}
              alt={game.title}
              title={game.title}
              aspectClass="aspect-[16/9]"
              priority
            />
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-white leading-tight">
              {game.title}
            </h1>
            <div className="mt-1.5 text-xs text-slate-400">
              {game.developer} · {game.publisher}
            </div>
          </div>

          {/* Rating & Size */}
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/8 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-amber-300 font-bold tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {game.rating !== null ? game.rating.toFixed(1) : '—'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {game.ratingsCount !== null
                  ? `${game.ratingsCount.toLocaleString('ru-RU')} оценок`
                  : 'Нет данных'}
              </div>
            </div>
            <div>
              <div className="text-white font-bold tabular-nums">
                {game.sizeGb !== null ? `${game.sizeGb} ГБ` : 'Уточняется'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Размер</div>
            </div>
            <div>
              <div className="text-white font-bold">
                {game.isFree || game.priceUsd === 0
                  ? 'Бесплатно'
                  : game.priceUsd !== null
                  ? 'Платно'
                  : 'Оф. магазин'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Статус</div>
            </div>
          </div>

          {/* Price Block */}
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-slate-400">Стоимость лицензии</span>
            {game.isFree || game.priceUsd === 0 ? (
              <span className="font-display text-2xl font-bold text-blue-400">
                Бесплатно
              </span>
            ) : game.priceUsd !== null ? (
              <div className="flex items-baseline gap-2 tabular-nums">
                {game.discountPercent > 0 && game.originalPriceUsd !== null && (
                  <>
                    <span className="text-xs font-bold text-pink-400">
                      -{game.discountPercent}%
                    </span>
                    <span className="text-sm text-slate-500 line-through">
                      ${game.originalPriceUsd.toFixed(2)}
                    </span>
                  </>
                )}
                <span className="font-display text-2xl font-bold text-white">
                  ${game.priceUsd.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="font-display text-base font-semibold text-slate-300">
                Цена в оф. магазине
              </span>
            )}
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5">
            {game.isBrowserPlayable && game.builtinEngineId && (
              <button
                type="button"
                onClick={() => onPlayBrowser(game)}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                Играть прямо сейчас в браузере
              </button>
            )}

            {game.isFree || game.priceUsd !== null ? (
              <button
                type="button"
                onClick={() => {
                  addToCart(game);
                  setCartDrawerOpen(true);
                }}
                className="w-full py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {game.isFree || game.priceUsd === 0 ? 'Добавить в корзину (Бесплатно)' : 'Купить / В корзину'}
              </button>
            ) : isValidSafeUrl(game.officialStoreUrl) ? (
              <a
                href={game.officialStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                Уточнить цену в официальном магазине
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : null}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => toggleFavorite(game)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  fav
                    ? 'bg-pink-500/20 border-pink-500/40 text-pink-300'
                    : 'bg-[#151828] border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${fav ? 'fill-pink-400 text-pink-400' : ''}`} />
                {fav ? 'В избранном' : 'В избранное'}
              </button>

              {isValidSafeUrl(game.officialStoreUrl) ? (
                <a
                  href={game.officialStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-[#151828] hover:bg-[#1C2035] border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  Оф. магазин
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onPlayBrowser(game)}
                  className="py-2.5 px-3 rounded-xl bg-[#151828] border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-blue-400" />
                  Встроенная игра
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Reviews Section */}
      <section className="bg-[#0F111C] border border-white/8 rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Отзывы игроков ({reviews.length})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Делитесь впечатлениями об оптимизации, геймплее и атмосфере игры
            </p>
          </div>
        </div>

        <form onSubmit={handleReviewSubmit} className="bg-[#151828] border border-white/8 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-300">Ваша оценка:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`Оценка ${star}`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= reviewRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder={
              user
                ? 'Напишите честный отзыв об игре (минимум 3 символа)...'
                : 'Войдите в аккаунт, чтобы оставить отзыв...'
            }
            className="w-full bg-[#0D0F1A] border border-white/10 focus:border-violet-500 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:outline-none"
          />

          {reviewError && (
            <div className="text-xs text-rose-400">{reviewError}</div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submittingReview}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {user ? (submittingReview ? 'Отправка...' : 'Опубликовать отзыв') : 'Войти и оставить отзыв'}
            </button>
          </div>
        </form>

        {reviews.length === 0 ? (
          <p className="text-sm text-slate-400">
            Пока нет отзывов от пользователей GAMEZONE. Станьте первым!
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-4 rounded-xl bg-[#141726] border border-white/6 space-y-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {rev.authorAvatar ? (
                      <img
                        src={rev.authorAvatar}
                        alt={rev.authorName}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-violet-600/30 text-violet-300 flex items-center justify-center text-xs font-bold">
                        {rev.authorName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {rev.authorName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {new Date(rev.createdAtMs).toLocaleDateString('ru-RU')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-amber-300 text-xs font-semibold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating}.0
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Similar Games */}
      {similar.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-5">
            Похожие игры
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {similar.map((sg) => (
              <GameCard
                key={sg.id}
                game={sg}
                onSelect={onSelectGame}
                onPlayBrowser={onPlayBrowser}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
