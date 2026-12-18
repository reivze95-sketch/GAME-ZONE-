import React, { useEffect, useState } from 'react';
import { Trophy, Newspaper, ExternalLink, Info, RefreshCw } from 'lucide-react';
import type { EsportsResponse, NewsItem } from '../types/game';
import { GameArtwork } from './GameArtwork';

interface EsportsAndNewsPageProps {
  tab: 'esports' | 'news';
  onSelectGame: (gameId: string) => void;
}

export const EsportsAndNewsPage: React.FC<EsportsAndNewsPageProps> = ({
  tab,
  onSelectGame,
}) => {
  const [esports, setEsports] = useState<EsportsResponse | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsFilter, setNewsFilter] = useState<'all' | 'news' | 'update'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (tab === 'esports') {
      fetch('/api/esports')
        .then((r) => r.json())
        .then((data: EsportsResponse) => setEsports(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      fetch('/api/news')
        .then((r) => r.json())
        .then((data: { items?: NewsItem[] }) => setNews(data.items || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [tab]);

  if (tab === 'esports') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Hero Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0F111C]">
          <img
            src="/src/assets/images/esports_championship_stage_1797583976565.jpg"
            alt="Киберспортивная арена GAMEZONE"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07070C] via-[#07070C]/85 to-transparent" />
          <div className="relative p-6 sm:p-10 max-w-2xl">
            <div className="text-xs font-medium text-pink-400 mb-2 flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              Официальные турнирные серии
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Киберспорт GAMEZONE
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
              Ключевые киберспортивные дисциплины, официальные порталы лиг и проверенные турнирные объявления от разработчиков.
            </p>
          </div>
        </div>

        {/* Honest Live API Status Notice */}
        {esports && (
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-start gap-3 text-xs sm:text-sm text-blue-200">
            <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block mb-0.5">
                {esports.liveApiConnected
                  ? 'Живые турнирные сетки активны'
                  : 'Подключение живых результатов матчей'}
              </strong>
              {esports.providerNote}
            </div>
          </div>
        )}

        {/* Disciplines */}
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-5">
            Главные киберспортивные дисциплины
          </h2>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-56 bg-white/5 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(esports?.disciplines || []).map((d) => (
                <div
                  key={d.gameId}
                  className="bg-[#10121D] border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <GameArtwork
                      src={d.coverUrl}
                      alt={d.name}
                      title={d.name}
                      aspectClass="aspect-[16/9]"
                    />
                    <div className="p-4">
                      <h3 className="font-display font-bold text-lg text-white">
                        {d.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">{d.circuit}</p>
                    </div>
                  </div>
                  <div className="p-4 pt-0 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectGame(d.gameId)}
                      className="flex-1 py-2 rounded-lg bg-violet-600/20 hover:bg-violet-600 text-violet-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Страница игры
                    </button>
                    <a
                      href={d.officialPortal}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                      title="Официальный портал лиги"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Official Tournament & Competitive Announcements */}
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-5">
            Официальные анонсы турнирных дисциплин
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(esports?.announcements || []).map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-[#10121D] border border-white/8 hover:border-violet-500/40 flex gap-4 transition-colors"
              >
                <div className="w-28 shrink-0 rounded-lg overflow-hidden">
                  <GameArtwork
                    src={item.imageUrl}
                    alt={item.gameTitle}
                    title={item.gameTitle}
                    aspectClass="aspect-[16/9]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate-400">
                    {item.gameTitle} · {new Date(item.dateUnix * 1000).toLocaleDateString('ru-RU')}
                  </div>
                  <h3 className="font-display font-semibold text-sm text-white mt-1 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                    {item.summary}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // NEWS VIEW
  const filteredNews =
    newsFilter === 'all' ? news : news.filter((n) => n.category === newsFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#0F111C] border border-white/10 rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="text-xs font-medium text-violet-400 mb-2 flex items-center gap-1.5">
            <Newspaper className="w-4 h-4" />
            Прямая лента Steam News API
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Игровые новости и обновления
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
            Подлинные патчноуты, заметки разработчиков и официальные новости по крупнейшим играм — без выдуманных заголовков.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'Все материалы' },
              { id: 'news', label: 'Новости' },
              { id: 'update', label: 'Патчи и обновления' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setNewsFilter(f.id as typeof newsFilter)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  newsFilter === f.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[220px]">
          <img
            src="/src/assets/images/news_hardware_showcase_1797583976135.jpg"
            alt="Игровые новости и технологии"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-slate-400 py-8">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Загрузка свежих публикаций...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNews.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#10121D] border border-white/8 hover:border-violet-500/40 rounded-xl overflow-hidden flex flex-col transition-all hover:-translate-y-0.5"
            >
              <GameArtwork
                src={item.imageUrl}
                alt={item.gameTitle}
                title={item.gameTitle}
                aspectClass="aspect-[16/9]"
              />
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-400">
                    {item.gameTitle} · {item.category === 'update' ? 'Обновление' : 'Новость'} ·{' '}
                    {new Date(item.dateUnix * 1000).toLocaleDateString('ru-RU')}
                  </div>
                  <h3 className="mt-1.5 font-display font-bold text-base text-white line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <div className="pt-2 border-t border-white/6 flex items-center justify-between text-xs text-violet-400 font-semibold">
                  <span>{item.feedLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
