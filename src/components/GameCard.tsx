import React from 'react';
import { Heart, ShoppingBag, Play, Star } from 'lucide-react';
import type { GameItem } from '../types/game';
import { GameArtwork } from './GameArtwork';
import { useStore } from '../context/StoreContext';

interface GameCardProps {
  game: GameItem;
  onSelect: (gameId: string) => void;
  onPlayBrowser?: (game: GameItem) => void;
  rankIndex?: number;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  onSelect,
  onPlayBrowser,
  rankIndex,
}) => {
  const { addToCart, toggleFavorite, isFavorite } = useStore();
  const fav = isFavorite(game.id);
  const platformLabel = game.platforms.includes('Web Browser')
    ? 'Браузер'
    : game.platforms.includes('Mobile')
    ? 'Mobile'
    : 'PC';

  return (
    <article className="group bg-[#10121D] border border-white/8 hover:border-violet-500/40 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelect(game.id)}
        className="relative block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <GameArtwork
          src={game.coverUrl}
          alt={`Обложка игры ${game.title}`}
          title={game.title}
          subtitle={game.developer}
          aspectClass="aspect-[16/9]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10121D] via-transparent to-transparent opacity-60 pointer-events-none" />
        {typeof rankIndex === 'number' && (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm border border-white/10 font-mono text-xs font-bold text-violet-300 tabular-nums">
            #{rankIndex}
          </div>
        )}
        {game.discountPercent > 0 && (
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-pink-600/90 text-white font-mono text-xs font-bold tabular-nums">
            -{game.discountPercent}%
          </div>
        )}
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate">
            <span className="truncate">{game.categories[0] || 'Game'}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0 text-slate-300">{platformLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{game.developer}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(game.id)}
            className="mt-1 text-left w-full font-display font-semibold text-base text-white group-hover:text-violet-300 transition-colors line-clamp-1 cursor-pointer"
          >
            {game.title}
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/6">
          <div className="flex items-center gap-3 min-w-0">
            {game.rating !== null && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 tabular-nums shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {game.rating.toFixed(1)}
              </span>
            )}

            {game.isFree || game.priceUsd === 0 ? (
              <span className="text-sm font-semibold text-blue-400 whitespace-nowrap">
                Бесплатно
              </span>
            ) : game.priceUsd !== null ? (
              <div className="flex items-baseline gap-1.5 tabular-nums">
                {game.discountPercent > 0 && game.originalPriceUsd !== null && (
                  <span className="text-xs text-slate-500 line-through">
                    ${game.originalPriceUsd.toFixed(2)}
                  </span>
                )}
                <span className="text-sm font-bold text-white">
                  ${game.priceUsd.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="text-xs font-medium text-slate-400 truncate">
                Оф. магазин
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorite(game)}
              aria-label={fav ? 'Убрать из избранного' : 'В избранное'}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                fav
                  ? 'bg-pink-500/20 border-pink-500/40 text-pink-400'
                  : 'bg-white/5 border-white/8 text-slate-400 hover:text-pink-300'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-pink-400' : ''}`} />
            </button>

            {game.isBrowserPlayable && game.builtinEngineId && onPlayBrowser ? (
              <button
                type="button"
                onClick={() => onPlayBrowser(game)}
                aria-label="Играть в браузере"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Play className="w-3 h-3 fill-white" />
                Играть
              </button>
            ) : game.isFree || game.priceUsd !== null ? (
              <button
                type="button"
                onClick={() => addToCart(game)}
                aria-label="Добавить в корзину"
                className="p-2 rounded-lg bg-violet-600/20 hover:bg-violet-600 border border-violet-500/30 text-violet-200 hover:text-white transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(game.id)}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                Открыть
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
