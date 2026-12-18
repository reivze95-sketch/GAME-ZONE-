import React, { useState, useEffect } from 'react';
import { Gamepad2 } from 'lucide-react';

interface GameArtworkProps {
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

const ACCENT_PALETTES = [
  'from-violet-950/90 via-[#121324] to-blue-950/90',
  'from-indigo-950/90 via-[#131221] to-rose-950/85',
  'from-blue-950/90 via-[#0F1322] to-violet-950/90',
  'from-[#1B112B] via-[#0F111D] to-[#132138]',
];

function hashTitle(t: string): number {
  let h = 0;
  for (let i = 0; i < t.length; i++) {
    h = (h * 31 + t.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export const GameArtwork: React.FC<GameArtworkProps> = ({
  src,
  alt,
  title,
  subtitle,
  className = '',
  aspectClass = 'aspect-[16/9]',
  priority = false,
}) => {
  const [failed, setFailed] = useState(!src);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(!src);
    setLoaded(false);
  }, [src]);

  const palette = ACCENT_PALETTES[hashTitle(title) % ACCENT_PALETTES.length];

  return (
    <div className={`relative overflow-hidden bg-[#10121C] ${aspectClass} ${className}`}>
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : null}

      {/* Sleek Fallback or Loading Surface */}
      {(failed || !loaded) && (
        <div
          className={`absolute inset-0 bg-gradient-to-br ${palette} flex flex-col items-center justify-center p-4 text-center border border-white/5`}
        >
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-2.5 text-violet-300">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <span className="font-display font-semibold text-sm text-white/90 line-clamp-2 max-w-[90%]">
            {title}
          </span>
          {subtitle && (
            <span className="text-[11px] text-slate-400 mt-1 line-clamp-1">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
