import { useId } from 'react';
import type { CardBackMotif, GameSkin } from '../data/skins';
import type { PieceTheme } from '../types/games';
import { LudoPawnArt } from './art/GamePieces25D';

/** Reusable miniature luxury SVG preview for any of the 70 game skins */
export function SkinPreviewArt({
  skin,
  className = '',
}: {
  skin: GameSkin;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');

  if (skin.gameId === 'chess') {
    return (
      <div
        className={`relative flex h-24 w-full items-center justify-center overflow-hidden rounded-xl p-1.5 ${className}`}
        style={{
          background: `linear-gradient(150deg, ${skin.boardFrame} 0%, #090603 100%)`,
          border: `1.5px solid ${skin.boardBorder}`,
        }}
      >
        {/* Mini 4×2 Marble Board Background */}
        <div
          dir="ltr"
          className="grid h-full w-full grid-cols-4 grid-rows-2 overflow-hidden rounded-lg border border-black/40"
        >
          {Array.from({ length: 8 }, (_, idx) => {
            const r = Math.floor(idx / 4);
            const c = idx % 4;
            const light = (r + c) % 2 === 0;
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: light ? skin.squareLight : skin.squareDark,
                }}
              />
            );
          })}
        </div>

        {/* Sculpted White King + Dark Knight silhouette */}
        <svg
          viewBox="0 0 120 68"
          className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.72)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`cp1-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={skin.p1Accent} />
              <stop offset="55%" stopColor={skin.p1Fill} />
              <stop offset="100%" stopColor={skin.p1Border} />
            </linearGradient>
            <linearGradient id={`cp2-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={skin.p2Accent} />
              <stop offset="50%" stopColor={skin.p2Fill} />
              <stop offset="100%" stopColor={skin.p2Border} />
            </linearGradient>
          </defs>
          {/* Light King */}
          <g transform="translate(22, 6)">
            <rect x="16" y="4" width="4" height="10" rx="1" fill={skin.p1Fill} stroke={skin.p1Border} strokeWidth="0.9" />
            <rect x="13" y="7" width="10" height="4" rx="1" fill={skin.p1Fill} stroke={skin.p1Border} strokeWidth="0.9" />
            <path
              d="M9 48 C11 36, 13 26, 12 18 C12 14, 24 14, 24 18 C23 26, 25 36, 27 48 Z"
              fill={`url(#cp1-${uid})`}
              stroke={skin.p1Border}
              strokeWidth="1.4"
            />
            <ellipse cx="18" cy="49" rx="13" ry="5" fill={`url(#cp1-${uid})`} stroke={skin.p1Border} strokeWidth="1.4" />
          </g>
          {/* Dark Queen / Crown */}
          <g transform="translate(62, 8)">
            <circle cx="10" cy="11" r="2.2" fill={skin.p2Border} />
            <circle cx="18" cy="8" r="2.4" fill={skin.p2Border} />
            <circle cx="26" cy="11" r="2.2" fill={skin.p2Border} />
            <path
              d="M8 46 C10 34, 12 24, 9 14 L15 21 L18 11 L21 21 L27 14 C24 24, 26 34, 28 46 Z"
              fill={`url(#cp2-${uid})`}
              stroke={skin.p2Border}
              strokeWidth="1.4"
            />
            <ellipse cx="18" cy="47" rx="13" ry="5" fill={`url(#cp2-${uid})`} stroke={skin.p2Border} strokeWidth="1.4" />
          </g>
        </svg>
      </div>
    );
  }

  if (skin.gameId === 'ludo') {
    const previewTheme: PieceTheme = {
      id: 'royal_gold',
      name: skin.name,
      boardFrame: skin.boardFrame,
      boardBorder: skin.boardBorder,
      squareLight: skin.squareLight,
      squareDark: skin.squareDark,
      boardFelt: skin.boardFelt,
      p1Fill: skin.p1Fill,
      p1Border: skin.p1Border,
      p1Text: skin.p1Text,
      p1Accent: skin.p1Accent,
      p2Fill: skin.p2Fill,
      p2Border: skin.p2Border,
      p2Text: skin.p2Text,
      p2Accent: skin.p2Accent,
      highlight: skin.highlight,
    };
    const players: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];

    return (
      <div
        className={`relative flex h-24 w-full items-center justify-center gap-0.5 overflow-hidden rounded-xl px-2 py-2 ${className}`}
        style={{
          background: `radial-gradient(circle at 50% 25%, ${skin.boardFelt} 0%, ${skin.boardFrame} 100%)`,
          border: `1.5px solid ${skin.boardBorder}`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 h-7 rounded-md opacity-25"
          style={{
            background: `linear-gradient(90deg, ${skin.squareLight} 0%, ${skin.squareDark} 100%)`,
          }}
        />
        {players.map((p) => (
          <div key={p} className="relative z-10 h-[72px] w-12 shrink-0">
            <LudoPawnArt
              isP1={p === 1}
              playerNum={p}
              theme={previewTheme}
              shape={skin.ludoShape ?? 'pawn'}
              finish={skin.finish}
              className="h-full w-full"
            />
          </div>
        ))}
      </div>
    );
  }

  if (
    skin.gameId === 'connect4' ||
    skin.gameId === 'safarjat' ||
    skin.gameId === 'hareeg'
  ) {
    return (
      <OrnateMotifPreview
        motif={skin.motif ?? 'gold_arabesque'}
        skin={skin}
        uid={uid}
        className={className}
      />
    );
  }

  // Seega, Kalb Tafar, Dama: tactile stones/discs resting on themed board bed
  const isSeega = skin.gameId === 'seega';
  const isDama = skin.gameId === 'dama';

  return (
    <div
      className={`relative flex h-24 w-full items-center justify-center gap-3 overflow-hidden rounded-xl p-2 ${className}`}
      style={{
        background: isSeega
          ? `radial-gradient(circle at 35% 30%, ${skin.seegaSandLight ?? '#F0D49B'} 0%, ${skin.seegaSandMid ?? '#C99D5C'} 65%, ${skin.seegaSandDark ?? '#8A5D28'} 100%)`
          : `linear-gradient(145deg, ${skin.boardFrame} 0%, ${skin.boardFelt} 100%)`,
        border: `1.5px solid ${skin.boardBorder}`,
      }}
    >
      {!isSeega && (
        <div
          dir="ltr"
          className="pointer-events-none absolute inset-1.5 grid grid-cols-4 grid-rows-2 overflow-hidden rounded-lg opacity-85"
        >
          {Array.from({ length: 8 }, (_, idx) => {
            const light = (Math.floor(idx / 4) + (idx % 4)) % 2 === 0;
            return (
              <div
                key={idx}
                style={{ backgroundColor: light ? skin.squareLight : skin.squareDark }}
              />
            );
          })}
        </div>
      )}

      {/* Two side-by-side 2.5D stones / discs */}
      {[true, false].map((isP1, i) => {
        const hi = isP1 ? skin.p1Accent : skin.p2Accent;
        const mid = isP1 ? skin.p1Fill : skin.p2Fill;
        const rim = isP1 ? skin.p1Border : skin.p2Border;
        return (
          <svg
            key={i}
            viewBox="0 0 80 80"
            className="relative z-10 h-14 w-14 drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)]"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={`st-${uid}-${i}`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor={hi} />
                <stop offset="52%" stopColor={mid} />
                <stop offset="100%" stopColor={rim} />
              </radialGradient>
            </defs>
            <ellipse cx="40" cy="48" rx="28" ry="20" fill={rim} />
            <ellipse cx="40" cy="40" rx="28" ry="20" fill={`url(#st-${uid}-${i})`} stroke={skin.boardBorder} strokeWidth="2.2" />
            {isDama ? (
              <>
                <ellipse cx="40" cy="40" rx="19" ry="13" fill="none" stroke={rim} strokeOpacity="0.6" strokeWidth="2" />
                {isP1 && (
                  <path d="M31 44 L29 34 L36 38 L40 31 L44 38 L51 34 L49 44 Z" fill={skin.p1Accent} stroke={rim} strokeWidth="1.2" />
                )}
              </>
            ) : isSeega && isP1 ? (
              <>
                <path d="M22 40 C31 36, 49 36, 58 40 C49 44, 31 44, 22 40 Z" fill="#2A1B06" />
                <ellipse cx="34" cy="29" rx="9" ry="3.5" fill="#FFFFFF" fillOpacity="0.55" />
              </>
            ) : (
              <ellipse cx="33" cy="29" rx="9.5" ry="4" transform="rotate(-15 33 29)" fill="#FFFFFF" fillOpacity="0.48" />
            )}
          </svg>
        );
      })}
    </div>
  );
}

/** Ornate Motif Preview for Connect4, Safarjat and Hareeg card backs */
function OrnateMotifPreview({
  motif,
  skin,
  uid,
  className = '',
}: {
  motif: CardBackMotif;
  skin: GameSkin;
  uid: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex h-24 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl px-3 py-2 ${className}`}
      style={{
        background: `linear-gradient(150deg, ${skin.boardFrame} 0%, ${skin.boardFelt} 100%)`,
        border: `1.5px solid ${skin.boardBorder}`,
      }}
    >
      {/* Card-back / medallion twin miniature showcase */}
      {[skin.p1Fill, skin.p2Fill].map((accentFill, idx) => (
        <div
          key={idx}
          className="relative flex h-18 w-13 items-center justify-center overflow-hidden rounded-lg shadow-[0_6px_12px_rgba(0,0,0,0.55)]"
          style={{
            background:
              idx === 0
                ? `linear-gradient(145deg, ${skin.squareDark} 0%, ${skin.boardFrame} 100%)`
                : `linear-gradient(145deg, ${skin.boardFelt} 0%, #090C12 100%)`,
            border: `2px solid ${skin.boardBorder}`,
          }}
        >
          <svg viewBox="0 0 60 84" className="h-full w-full" aria-hidden="true">
            <rect
              x="4"
              y="4"
              width="52"
              height="76"
              rx="6"
              fill="none"
              stroke={skin.boardBorder}
              strokeOpacity="0.65"
              strokeWidth="1.4"
            />
            <rect
              x="8"
              y="8"
              width="44"
              height="68"
              rx="4"
              fill="none"
              stroke={accentFill}
              strokeOpacity="0.35"
              strokeDasharray="3 2"
              strokeWidth="1"
            />
            {/* Geometric ornate medallion per motif */}
            <polygon
              points="30,18 44,42 30,66 16,42"
              fill={accentFill}
              fillOpacity="0.24"
              stroke={skin.boardBorder}
              strokeWidth="1.5"
            />
            {motif === 'imperial_crown' ? (
              <path
                d="M19 48 L17 34 L25 40 L30 30 L35 40 L43 34 L41 48 Z"
                fill={skin.p1Fill}
                stroke={skin.boardBorder}
                strokeWidth="1"
              />
            ) : motif === 'sudanese_weave' ? (
              <g stroke={skin.boardBorder} strokeWidth="1.4" fill="none">
                <polygon points="30,24 41,42 30,60 19,42" />
                <line x1="19" y1="42" x2="41" y2="42" />
                <line x1="30" y1="24" x2="30" y2="60" />
              </g>
            ) : (
              <circle
                id={`orb-${uid}-${idx}`}
                cx="30"
                cy="42"
                r="9"
                fill={accentFill}
                stroke="#FFF7CC"
                strokeWidth="1.4"
              />
            )}
          </svg>
        </div>
      ))}
    </div>
  );
}
