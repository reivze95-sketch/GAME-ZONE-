import React, { useState } from 'react';
import { Download, Star, Smartphone } from 'lucide-react';
import type { AppItem } from '../types/game';
import { isValidSafeUrl } from '../lib/firebase';

interface AppCardProps {
  app: AppItem;
  onSelect: (appId: string) => void;
}

export const AppCard: React.FC<AppCardProps> = ({ app, onSelect }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const primaryPlatform = app.platforms.includes('Windows') || app.platforms.includes('Web')
    ? 'Mobile / ПК'
    : 'Android / iOS';

  const downloadHref = isValidSafeUrl(app.downloadUrl)
    ? app.downloadUrl
    : isValidSafeUrl(app.officialWebsiteUrl)
    ? app.officialWebsiteUrl
    : app.appStoreUrl;

  return (
    <article className="group bg-[#10121D] border border-white/8 hover:border-blue-500/45 rounded-xl p-4 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5">
      <div>
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={() => onSelect(app.id)}
            className="w-16 h-16 rounded-2xl overflow-hidden bg-[#171A2B] border border-white/10 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {!imgFailed && app.iconUrl ? (
              <img
                src={app.iconUrl}
                alt={`Иконка приложения ${app.title}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-900/60 to-blue-900/60 text-slate-300">
                <Smartphone className="w-6 h-6" />
              </div>
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
              <span className="truncate">{app.categories[0] || 'Приложение'}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 text-slate-300">{primaryPlatform}</span>
            </div>

            <button
              type="button"
              onClick={() => onSelect(app.id)}
              className="mt-0.5 text-left w-full font-display font-semibold text-base text-white group-hover:text-blue-300 transition-colors line-clamp-1 cursor-pointer"
            >
              {app.title}
            </button>

            <div className="text-xs text-slate-400 truncate mt-0.5">
              {app.developer}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-400 line-clamp-2 leading-relaxed">
          {app.description}
        </p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-white/6 gap-2">
        <div className="flex items-center gap-2.5 text-xs min-w-0">
          {app.rating !== null && (
            <span className="inline-flex items-center gap-1 font-medium text-amber-300 tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {app.rating.toFixed(1)}
            </span>
          )}

          {app.sizeMb !== null && (
            <span className="text-slate-400 tabular-nums whitespace-nowrap">
              {app.sizeMb >= 1024 ? `${(app.sizeMb / 1024).toFixed(1)} ГБ` : `${Math.round(app.sizeMb)} МБ`}
            </span>
          )}

          <span className="font-semibold text-blue-400 whitespace-nowrap">
            {app.isFree || app.priceUsd === 0
              ? 'Бесплатно'
              : app.priceUsd !== null
              ? `$${app.priceUsd.toFixed(2)}`
              : 'Оф. магазин'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isValidSafeUrl(downloadHref) ? (
            <a
              href={downloadHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 border border-blue-500/35 text-blue-200 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Скачать
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(app.id)}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white cursor-pointer"
            >
              Открыть
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
