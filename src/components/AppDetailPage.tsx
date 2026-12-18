import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Star,
  Download,
  Globe,
  ExternalLink,
  Smartphone,
  ShieldCheck,
  Send,
} from 'lucide-react';
import type { AppDetailResponse, ReviewItem } from '../types/game';
import { AppCard } from './AppCard';
import { useStore } from '../context/StoreContext';
import { isValidSafeUrl } from '../lib/firebase';

interface AppDetailPageProps {
  appId: string;
  onBack: () => void;
  onSelectApp: (appId: string) => void;
}

export const AppDetailPage: React.FC<AppDetailPageProps> = ({
  appId,
  onBack,
  onSelectApp,
}) => {
  const { user, loadReviewsForGame, submitReview, setAuthModalOpen } = useStore();
  const [detail, setDetail] = useState<AppDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeShot, setActiveShot] = useState<string>('');
  const [iconError, setIconError] = useState(false);

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);
    setIconError(false);

    fetch(`/api/apps/${encodeURIComponent(appId)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Приложение не найдено');
        return (await res.json()) as AppDetailResponse;
      })
      .then((data) => {
        if (cancelled) return;
        setDetail(data);
        setActiveShot(data.app.screenshots?.[0] || data.app.coverUrl);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Ошибка загрузки');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    loadReviewsForGame(appId)
      .then((list) => {
        if (!cancelled) setReviews(list);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [appId, loadReviewsForGame]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSubmittingReview(true);
    setReviewError(null);
    try {
      await submitReview(appId, reviewRating, reviewComment);
      setReviewComment('');
      const updated = await loadReviewsForGame(appId);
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
        <div className="h-6 w-36 bg-white/10 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-96 bg-white/5 rounded-2xl" />
          <div className="lg:col-span-4 h-96 bg-white/5 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (errorMsg || !detail) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="font-display text-2xl font-bold text-white">
          {errorMsg || 'Приложение не найдено'}
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Вернуться в магазин приложений
        </button>
      </div>
    );
  }

  const { app, similar } = detail;
  const screenshots = app.screenshots && app.screenshots.length > 0 ? app.screenshots : [app.iconUrl];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-12">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к приложениям
        </button>
        <div className="text-xs text-slate-400 truncate">
          {app.categories.join(' · ')}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: App Header + Real UI Screenshots + Description */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#0F111C] border border-white/10 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-24 h-24 rounded-3xl overflow-hidden bg-[#171A2B] border border-white/10 shrink-0">
              {!iconError && app.iconUrl ? (
                <img
                  src={app.iconUrl}
                  alt={`Иконка ${app.title}`}
                  referrerPolicy="no-referrer"
                  onError={() => setIconError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900/60 to-violet-900/60 text-slate-300">
                  <Smartphone className="w-8 h-8" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                {app.title}
              </h1>
              <div className="mt-1 text-sm text-blue-400 font-medium">
                {app.developer}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>{app.categories.join(' · ')}</span>
                {app.version && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Версия {app.version}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Screenshots Gallery */}
          <div className="bg-[#0F111C] border border-white/8 rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Скриншоты интерфейса
            </h2>

            {activeShot && (
              <div className="rounded-xl overflow-hidden bg-[#080910] border border-white/8 flex items-center justify-center max-h-[460px]">
                <img
                  src={activeShot}
                  alt={`${app.title} — интерфейс`}
                  referrerPolicy="no-referrer"
                  className="max-h-[440px] w-auto object-contain"
                />
              </div>
            )}

            <div className="flex gap-3 overflow-x-auto pb-1">
              {screenshots.map((shot, idx) => {
                const active = shot === activeShot;
                return (
                  <button
                    key={`${shot}-${idx}`}
                    type="button"
                    onClick={() => setActiveShot(shot)}
                    className={`shrink-0 h-28 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#080910] ${
                      active
                        ? 'border-blue-500 ring-2 ring-blue-500/30'
                        : 'border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={shot}
                      alt={`${app.title} скриншот ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-auto object-contain"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description & Compatibility */}
          <div className="bg-[#0F111C] border border-white/8 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white">О приложении</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
              {app.description}
            </p>

            <div className="pt-4 border-t border-white/8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-400">
              <div>
                Совместимость: <strong className="text-slate-200">{app.compatibility}</strong>
              </div>
              <div>
                Издатель: <strong className="text-slate-200">{app.publisher}</strong>
              </div>
              <div>
                Категории: <strong className="text-slate-200">{app.categories.join(', ')}</strong>
              </div>
              <div>
                Дата релиза / обновления: <strong className="text-slate-200">{app.releaseDate}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Official Download Module */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-[#0F111C] border border-white/10 rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-3 gap-2 py-3 border-b border-white/8 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-amber-300 font-bold tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {app.rating !== null ? app.rating.toFixed(1) : '—'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {app.ratingsCount !== null
                  ? `${app.ratingsCount.toLocaleString('ru-RU')} оценок`
                  : 'Нет данных'}
              </div>
            </div>
            <div>
              <div className="text-white font-bold tabular-nums">
                {app.sizeMb !== null
                  ? app.sizeMb >= 1024
                    ? `${(app.sizeMb / 1024).toFixed(1)} ГБ`
                    : `${Math.round(app.sizeMb)} МБ`
                  : 'Уточняется'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Размер</div>
            </div>
            <div>
              <div className="text-blue-400 font-bold">
                {app.isFree || app.priceUsd === 0
                  ? 'Бесплатно'
                  : app.priceUsd !== null
                  ? `$${app.priceUsd.toFixed(2)}`
                  : 'Оф. магазин'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Статус</div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-400">Совместимость</div>
            <div className="text-xs sm:text-sm font-medium text-slate-200 leading-relaxed">
              {app.compatibility}
            </div>
          </div>

          {/* Official Download Actions ONLY */}
          <div className="space-y-2.5">
            {isValidSafeUrl(app.downloadUrl) && (
              <a
                href={app.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Download className="w-4 h-4" />
                Скачать (официальный источник)
              </a>
            )}

            {isValidSafeUrl(app.officialWebsiteUrl) && (
              <a
                href={app.officialWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-[#151828] hover:bg-[#1C2035] border border-white/10 text-slate-200 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Globe className="w-4 h-4 text-blue-400" />
                Открыть официальный сайт
              </a>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {isValidSafeUrl(app.googlePlayUrl) && (
                <a
                  href={app.googlePlayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-[#151828] hover:bg-[#1C2035] border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  Google Play
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                </a>
              )}

              {isValidSafeUrl(app.appStoreUrl) && (
                <a
                  href={app.appStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-[#151828] hover:bg-[#1C2035] border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  App Store
                  <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                </a>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-white/8 flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <span>
              GAMEZONE направляет исключительно на официальные магазины и страницы разработчиков без модифицированных сборок.
            </span>
          </div>
        </aside>
      </div>

      {/* User Reviews */}
      <section className="bg-[#0F111C] border border-white/8 rounded-2xl p-6 space-y-6">
        <h2 className="font-display text-xl font-bold text-white">
          Отзывы о приложении ({reviews.length})
        </h2>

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
                      star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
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
                ? 'Поделитесь опытом использования приложения...'
                : 'Войдите в аккаунт, чтобы оставить отзыв...'
            }
            className="w-full bg-[#0D0F1A] border border-white/10 focus:border-blue-500 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:outline-none"
          />

          {reviewError && <div className="text-xs text-rose-400">{reviewError}</div>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submittingReview}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {user ? (submittingReview ? 'Отправка...' : 'Опубликовать отзыв') : 'Войти и оставить отзыв'}
            </button>
          </div>
        </form>

        {reviews.length === 0 ? (
          <p className="text-sm text-slate-400">Пока нет отзывов от пользователей GAMEZONE.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-xl bg-[#141726] border border-white/6 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-white">{rev.authorName}</div>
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

      {/* Similar Apps */}
      {similar.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-5">
            Похожие приложения
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {similar.map((sa) => (
              <AppCard key={sa.id} app={sa} onSelect={onSelectApp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
