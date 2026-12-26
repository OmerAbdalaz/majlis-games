import { useId } from 'react';
import type { PieceTheme } from '../../types/games';
import type { CardBackMotif, LudoShape, SkinFinish } from '../../data/skins';

/**
 * Glossy sculpted Cowrie Shell (ودع لامع) for Seega, Safarjat, and Kalb Tafar.
 * Features pearlescent dome shading, carved serrated dorsal aperture, rim light, and soft ground shadow.
 */
export function CowrieShellArt({
  theme,
  selected = false,
  className = '',
  isLightVariant = false,
}: {
  theme: PieceTheme;
  selected?: boolean;
  className?: string;
  isLightVariant?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const fillTop = isLightVariant ? '#FFFDF5' : theme.p1Accent;
  const fillMid = isLightVariant ? '#F2E5C6' : theme.p1Fill;
  const fillEdge = isLightVariant ? '#AA9163' : theme.p1Border;

  return (
    <svg
      viewBox="0 0 100 100"
      className={`overflow-visible select-none transition-transform duration-150 ${
        selected ? '-translate-y-1.5 scale-110' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`cw-body-${uid}`} cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor={fillTop} />
          <stop offset="38%" stopColor={fillMid} />
          <stop offset="82%" stopColor={fillEdge} />
          <stop offset="100%" stopColor="#3D2A07" />
        </radialGradient>
        <linearGradient id={`cw-rim-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFBE6" stopOpacity="0.85" />
          <stop offset="100%" stopColor={fillEdge} stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={`cw-shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.62" />
          <stop offset="68%" stopColor="#000" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Realistic ground contact shadow */}
      <ellipse
        cx="50"
        cy={selected ? 74 : 68}
        rx={selected ? 35 : 37}
        ry={selected ? 18 : 20}
        fill={`url(#cw-shadow-${uid})`}
      />

      {/* Lower thickness base bevel */}
      <ellipse cx="50" cy="56" rx="35" ry="27" fill="#3C2908" />

      {/* Main glossy cowrie dome */}
      <ellipse
        cx="50"
        cy="47"
        rx="35"
        ry="27"
        fill={`url(#cw-body-${uid})`}
        stroke={selected ? '#FFF5BF' : `url(#cw-rim-${uid})`}
        strokeWidth={selected ? 3.4 : 1.8}
      />

      {/* Organic pearlescent side contour glow */}
      <ellipse
        cx="50"
        cy="47"
        rx="28"
        ry="20"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1.4"
      />

      {/* Sculpted cowrie aperture slit (فتحة الودع المسننة) */}
      <path
        d="M 25 48 C 36 43, 64 43, 75 48 C 64 53, 36 53, 25 48 Z"
        fill="#2B1C06"
        stroke="#FFF0BE"
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />
      {[33, 40, 47, 54, 61, 67].map((x) => (
        <g key={x}>
          <line
            x1={x}
            y1="40.5"
            x2={x + (x < 50 ? 0.8 : -0.8)}
            y2="45.8"
            stroke="#FFF4CC"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeOpacity="0.82"
          />
          <line
            x1={x}
            y1="54.5"
            x2={x + (x < 50 ? 0.8 : -0.8)}
            y2="49.5"
            stroke="#E7CE8A"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeOpacity="0.68"
          />
        </g>
      ))}

      {/* Upper studio specular gloss reflection */}
      <ellipse
        cx="41"
        cy="31"
        rx="15"
        ry="5.5"
        transform="rotate(-14 41 31)"
        fill="#FFFFFF"
        fillOpacity="0.62"
      />
      <ellipse
        cx="31"
        cy="36"
        rx="4"
        ry="2"
        transform="rotate(-22 31 36)"
        fill="#FFFFFF"
        fillOpacity="0.48"
      />

      {selected && (
        <ellipse
          cx="50"
          cy="47"
          rx="41"
          ry="33"
          fill="none"
          stroke="#FFE68C"
          strokeWidth="2.5"
          strokeOpacity="0.85"
        />
      )}
    </svg>
  );
}

/**
 * Polished smooth River Pebble (حصى مصقول) with mineral gradient, rim bevel, and realistic shadow.
 */
export function RiverPebbleArt({
  theme,
  selected = false,
  className = '',
  isIvory = false,
}: {
  theme: PieceTheme;
  selected?: boolean;
  className?: string;
  isIvory?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const topColor = isIvory ? '#FFFFFF' : theme.p2Accent;
  const midColor = isIvory ? '#E8DEC8' : theme.p2Fill;
  const rimColor = isIvory ? '#8A7B5F' : theme.p2Border;
  const baseDark = isIvory ? '#5A4D37' : '#08120E';

  return (
    <svg
      viewBox="0 0 100 100"
      className={`overflow-visible select-none transition-transform duration-150 ${
        selected ? '-translate-y-1.5 scale-110' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`pb-body-${uid}`} cx="36%" cy="28%" r="74%">
          <stop offset="0%" stopColor={topColor} />
          <stop offset="44%" stopColor={midColor} />
          <stop offset="86%" stopColor={baseDark} />
          <stop offset="100%" stopColor="#050907" />
        </radialGradient>
        <radialGradient id={`pb-shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.65" />
          <stop offset="68%" stopColor="#000" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Contact shadow */}
      <ellipse
        cx="50"
        cy={selected ? 75 : 69}
        rx={selected ? 34 : 36}
        ry={selected ? 18 : 20}
        fill={`url(#pb-shadow-${uid})`}
      />

      {/* Lower stone thickness edge */}
      <path
        d="M17 55 C16 74, 34 83, 52 82 C72 81, 84 71, 83 54 C82 39, 68 30, 49 30 C30 30, 18 40, 17 55 Z"
        fill={baseDark}
      />

      {/* Main smooth river pebble body (organic silhouette) */}
      <path
        d="M17 47 C16 66, 33 74, 51 73 C71 72, 84 62, 83 45 C82 30, 67 21, 48 21 C29 21, 18 32, 17 47 Z"
        fill={`url(#pb-body-${uid})`}
        stroke={selected ? '#FFF5BF' : rimColor}
        strokeWidth={selected ? 3.2 : 2}
      />

      {/* Subtle carved mineral bezel band */}
      <path
        d="M27 47 C27 60, 39 65, 51 64 C65 63, 73 56, 73 45 C72 35, 62 29, 49 29 C35 29, 27 36, 27 47 Z"
        fill="none"
        stroke={rimColor}
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />

      {/* Natural mineral specks */}
      <circle cx="62" cy="54" r="2.1" fill="#FFFFFF" fillOpacity="0.16" />
      <circle cx="57" cy="40" r="1.4" fill="#FFFFFF" fillOpacity="0.14" />
      <circle cx="38" cy="56" r="1.6" fill="#000000" fillOpacity="0.22" />

      {/* Wet glossy overhead specular shine */}
      <ellipse
        cx="41"
        cy="32"
        rx="14"
        ry="5.2"
        transform="rotate(-16 41 32)"
        fill="#FFFFFF"
        fillOpacity={isIvory ? 0.72 : 0.42}
      />
      <circle cx="58" cy="30" r="2.3" fill="#FFFFFF" fillOpacity={isIvory ? 0.55 : 0.28} />

      {selected && (
        <ellipse
          cx="50"
          cy="47"
          rx="40"
          ry="32"
          fill="none"
          stroke="#FFE68C"
          strokeWidth="2.4"
          strokeOpacity="0.88"
        />
      )}
    </svg>
  );
}

/**
 * Glossy roasted Sudanese Date Pit (نواة بلح مصقولة) nestled realistically inside sandy Seega pits.
 * Features rich mahogany-espresso curvature, signature deep central groove, warm amber edge rim, and soft contact shadow.
 */
export function DatePitArt({
  selected = false,
  className = '',
}: {
  selected?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 100 100"
      className={`overflow-visible select-none transition-transform duration-150 ${
        selected ? '-translate-y-1.5 scale-110' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`dp-body-${uid}`} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#8F5530" />
          <stop offset="35%" stopColor="#5A2F16" />
          <stop offset="78%" stopColor="#2F1609" />
          <stop offset="100%" stopColor="#160903" />
        </radialGradient>
        <linearGradient id={`dp-groove-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#120702" />
          <stop offset="50%" stopColor="#2C1306" />
          <stop offset="100%" stopColor="#0F0501" />
        </linearGradient>
        <radialGradient id={`dp-shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2B1605" stopOpacity="0.72" />
          <stop offset="68%" stopColor="#2B1605" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#2B1605" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft contact shadow resting on the sand floor */}
      <ellipse
        cx="51"
        cy={selected ? 73 : 66}
        rx={selected ? 34 : 36}
        ry={selected ? 16 : 19}
        fill={`url(#dp-shadow-${uid})`}
      />

      <g transform="rotate(-14 50 50)">
        {/* Lower thickness underside bevel */}
        <path
          d="M15 55 C16 40, 32 32, 50 32 C68 32, 84 40, 85 55 C84 70, 68 78, 50 78 C32 78, 16 70, 15 55 Z"
          fill="#1B0B03"
        />

        {/* Main smooth tapered date pit silhouette */}
        <path
          d="M15 47 C16 32, 31 24, 50 24 C69 24, 84 32, 85 47 C84 62, 69 70, 50 70 C31 70, 16 62, 15 47 Z"
          fill={`url(#dp-body-${uid})`}
          stroke={selected ? '#FFF5BF' : '#9E6A40'}
          strokeWidth={selected ? 3.2 : 1.5}
        />

        {/* Signature central longitudinal crease/groove */}
        <path
          d="M23 47 C36 44, 64 44, 77 47 C64 51, 36 51, 23 47 Z"
          fill={`url(#dp-groove-${uid})`}
        />
        <path
          d="M26 49.5 C38 52, 62 52, 74 49.5"
          fill="none"
          stroke="#B57B4C"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Warm natural specular sheen on roasted shell */}
        <ellipse
          cx="43"
          cy="34"
          rx="16"
          ry="4.8"
          transform="rotate(-4 43 34)"
          fill="#FFF2DC"
          fillOpacity="0.44"
        />
        <ellipse
          cx="62"
          cy="36"
          rx="4.2"
          ry="1.8"
          fill="#FFE8C2"
          fillOpacity="0.28"
        />

        {/* Subtle dry woody tip details at both ends */}
        <circle cx="19" cy="47" r="2.2" fill="#2A1306" stroke="#8C5932" strokeWidth="0.7" />
        <circle cx="81" cy="47" r="2.2" fill="#2A1306" stroke="#8C5932" strokeWidth="0.7" />
      </g>

      {selected && (
        <ellipse
          cx="50"
          cy="48"
          rx="41"
          ry="31"
          fill="none"
          stroke="#FFE68C"
          strokeWidth="2.5"
          strokeOpacity="0.9"
        />
      )}
    </svg>
  );
}

export { ChessPieceArt } from './StauntonChessPieces';

/**
 * Richly turned 2.5D Dama (Checkers) Disc with thick side rim skirt,
 * concentric lathe grooves, specular gloss arc, and stacked double-decker royal crown for kings.
 */
export function DamaDiscArt({
  isP1,
  isKing,
  theme,
  selected = false,
  className = '',
}: {
  isP1: boolean;
  isKing: boolean;
  theme: PieceTheme;
  selected?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const hi = isP1 ? theme.p1Accent : theme.p2Accent;
  const mid = isP1 ? theme.p1Fill : theme.p2Fill;
  const rim = isP1 ? theme.p1Border : theme.p2Border;
  const side = isP1 ? '#6A4E10' : '#09110D';

  return (
    <svg
      viewBox="0 0 100 100"
      className={`overflow-visible select-none transition-transform duration-150 ${
        selected ? '-translate-y-1.5 scale-110' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`dm-top-${uid}`} cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="46%" stopColor={mid} />
          <stop offset="100%" stopColor={side} />
        </radialGradient>
        <radialGradient id={`dm-sh-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.65" />
          <stop offset="70%" stopColor="#000" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="50" cy={selected ? 74 : 69} rx="39" ry="24" fill={`url(#dm-sh-${uid})`} />

      {/* Thick lathe-turned cylinder side skirt */}
      <ellipse cx="50" cy={isKing ? 62 : 57} rx="37" ry="29" fill={side} stroke={rim} strokeWidth="1.5" />

      {/* Bottom disc face */}
      <ellipse
        cx="50"
        cy={isKing ? 54 : 47}
        rx="37"
        ry="29"
        fill={`url(#dm-top-${uid})`}
        stroke={selected ? '#FFF5BF' : rim}
        strokeWidth={selected ? 3.2 : 2.2}
      />

      {/* Double-decker king stacked disc */}
      {isKing && (
        <>
          <ellipse cx="50" cy="48" rx="35" ry="26" fill={side} />
          <ellipse
            cx="50"
            cy="39"
            rx="35"
            ry="26"
            fill={`url(#dm-top-${uid})`}
            stroke={selected ? '#FFF5BF' : rim}
            strokeWidth={selected ? 3 : 2.2}
          />
        </>
      )}

      {/* Concentric carved lathe grooves */}
      <ellipse
        cx="50"
        cy={isKing ? 39 : 47}
        rx="26"
        ry="19"
        fill="none"
        stroke={rim}
        strokeOpacity="0.65"
        strokeWidth="2.4"
      />
      <ellipse
        cx="50"
        cy={isKing ? 39 : 47}
        rx="18"
        ry="13"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1.4"
      />

      {/* Specular glossy light arc */}
      <path
        d={isKing ? 'M 26 27 A 28 20 0 0 1 66 21' : 'M 26 35 A 28 20 0 0 1 66 29'}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Embossed gold royal crown for Kings */}
      {isKing && (
        <path
          d="M36 46 L33 32 L43 38 L50 28 L57 38 L67 32 L64 46 Z"
          fill="#FFF2B2"
          stroke={side}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/**
 * Luxury 3D Ludo Pieces with 10 truly distinct geometric silhouettes:
 * pawn, cube, cylinder, pyramid, star8, crown, shield5, hexagon, tower, orb.
 */
export function LudoPawnArt({
  isP1,
  playerNum,
  theme,
  shape = 'pawn',
  finish = 'classic',
  highlight = false,
  hinted = false,
  className = '',
}: {
  isP1: boolean;
  playerNum?: 1 | 2 | 3 | 4;
  theme: PieceTheme;
  shape?: LudoShape;
  finish?: SkinFinish;
  highlight?: boolean;
  hinted?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const resolvedPlayer: 1 | 2 | 3 | 4 = playerNum ?? (isP1 ? 1 : 2);
  const metallicCollar = finish === 'metallic' || finish === 'gem';
  const palette =
    resolvedPlayer === 1
      ? {
          hi: '#FFF8B8',
          mid: theme.p1Fill || '#FACC15',
          deep: '#C68808',
          dark: '#613E03',
          collarHi: metallicCollar ? '#FFF4B8' : '#FFFFFF',
          collarMid: metallicCollar ? '#D4AF37' : '#FFF3B0',
          rim: finish === 'metallic' ? '#FFE27A' : '#B47908',
        }
      : resolvedPlayer === 2
        ? {
            hi: '#FFD0D0',
            mid: theme.p2Fill || '#EF4444',
            deep: '#B91C1C',
            dark: '#570A0A',
            collarHi: metallicCollar ? '#FFF4B8' : '#FFFFFF',
            collarMid: metallicCollar ? '#D4AF37' : '#FDE68A',
            rim: finish === 'metallic' ? '#F5C451' : '#7F1D1D',
          }
        : resolvedPlayer === 3
          ? {
              hi: '#C8FDE0',
              mid: '#22C55E',
              deep: '#15803D',
              dark: '#063218',
              collarHi: metallicCollar ? '#FFF4B8' : '#FFFFFF',
              collarMid: metallicCollar ? '#D4AF37' : '#FEF3C7',
              rim: finish === 'metallic' ? '#F5C451' : '#14532D',
            }
          : {
              hi: '#DBEAFE',
              mid: '#3B82F6',
              deep: '#1D4ED8',
              dark: '#0F225C',
              collarHi: metallicCollar ? '#FFF4B8' : '#FFFFFF',
              collarMid: metallicCollar ? '#D4AF37' : '#FEF3C7',
              rim: finish === 'metallic' ? '#F5C451' : '#1E3A8A',
            };
  const { hi, mid, deep, dark, collarHi, collarMid, rim } = palette;
  const strokeMain = highlight ? '#FFFBE0' : rim;

  return (
    <svg
      viewBox="0 0 88 106"
      className={`overflow-visible select-none transition-transform duration-150 ${
        highlight
          ? '-translate-y-1.5 scale-110 drop-shadow-[0_0_10px_rgba(255,232,120,0.92)]'
          : 'drop-shadow-[0_4px_5px_rgba(0,0,0,0.48)]'
      } ${className}`}
      style={
        finish === 'crystal'
          ? { opacity: 0.94, filter: 'brightness(1.12) saturate(1.16)' }
          : finish === 'wood'
            ? { filter: 'sepia(0.18) contrast(1.06)' }
            : undefined
      }
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`lp-head-${uid}`} cx="34%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="16%" stopColor={hi} />
          <stop offset="56%" stopColor={mid} />
          <stop offset="90%" stopColor={deep} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`lp-cone-${uid}`} x1="16%" y1="0%" x2="88%" y2="0%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="28%" stopColor={mid} />
          <stop offset="72%" stopColor={deep} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`lp-collar-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={collarMid} />
          <stop offset="40%" stopColor={collarHi} />
          <stop offset="100%" stopColor={collarMid} />
        </linearGradient>
        <linearGradient id={`lp-base-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="42%" stopColor={mid} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`lp-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF6C2" />
          <stop offset="45%" stopColor="#E6B93D" />
          <stop offset="100%" stopColor="#8C5E08" />
        </linearGradient>
        <radialGradient id={`lp-sh-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.68" />
          <stop offset="65%" stopColor="#000000" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft realistic circular cast shadow */}
      <ellipse cx="44" cy="88" rx="33" ry="12.5" fill={`url(#lp-sh-${uid})`} />

      {/* Highlight selection halo around base */}
      {(highlight || hinted) && (
        <ellipse
          cx="44"
          cy="81"
          rx="35"
          ry="14.5"
          fill="none"
          stroke={hinted ? '#34D399' : '#FFF7C2'}
          strokeWidth="4"
          strokeOpacity="0.96"
        />
      )}

      {/* Shared Beveled 3D Pedestal Skirt */}
      <ellipse
        cx="44"
        cy="82"
        rx="29.5"
        ry="11.5"
        fill={dark}
        stroke={highlight ? '#FFF7CC' : rim}
        strokeWidth="2.2"
      />
      <ellipse
        cx="44"
        cy="78.5"
        rx="28.5"
        ry="10.5"
        fill={`url(#lp-base-${uid})`}
        stroke={highlight ? '#FFF9D6' : '#FFFFFF'}
        strokeOpacity={highlight ? 0.95 : 0.4}
        strokeWidth="1.4"
      />

      {/* 1. Classic Glossy 3D Pawn */}
      {shape === 'pawn' && (
        <>
          <path
            d="M 19 77 C 21 63, 29 50, 34 40 L 54 40 C 59 50, 67 63, 69 77 C 69 83, 58 86.5, 44 86.5 C 30 86.5, 19 83, 19 77 Z"
            fill={`url(#lp-cone-${uid})`}
            stroke={strokeMain}
            strokeWidth="1.9"
          />
          <ellipse cx="44" cy="42.5" rx="14.5" ry="4.5" fill={dark} fillOpacity="0.48" />
          <ellipse
            cx="44"
            cy="39.5"
            rx="15.5"
            ry="5.2"
            fill={`url(#lp-collar-${uid})`}
            stroke={rim}
            strokeWidth="1.4"
          />
          <circle
            cx="44"
            cy="23"
            r="19"
            fill={`url(#lp-head-${uid})`}
            stroke={strokeMain}
            strokeWidth="2"
          />
          <ellipse
            cx="36.5"
            cy="15.2"
            rx="7.4"
            ry="4.2"
            transform="rotate(-28 36.5 15.2)"
            fill="#FFFFFF"
            fillOpacity="0.88"
          />
          <circle cx="31.5" cy="23" r="2.3" fill="#FFFFFF" fillOpacity="0.54" />
          <path
            d="M 28.5 52 C 26.2 61, 25 68, 25.2 74"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.58"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </>
      )}

      {/* 2. Golden Diamond Isometric Cube */}
      {shape === 'cube' && (
        <>
          {/* Top bright isometric face */}
          <polygon
            points="44,11 72,27 44,43 16,27"
            fill={hi}
            stroke={`url(#lp-gold-${uid})`}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Left mid-lit isometric face */}
          <polygon
            points="16,27 44,43 44,78 16,62"
            fill={`url(#lp-cone-${uid})`}
            stroke={strokeMain}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Right deeper shaded isometric face */}
          <polygon
            points="44,43 72,27 72,62 44,78"
            fill={deep}
            stroke={strokeMain}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Recessed diamond inset on top & front edge specular */}
          <polygon
            points="44,17 59,27 44,37 29,27"
            fill={mid}
            stroke="#FFF8D6"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon points="44,21 51,27 44,33 37,27" fill="#FFFFFF" fillOpacity="0.72" />
          <line x1="44" y1="43" x2="44" y2="77" stroke="#FFF6C2" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="22" y1="36" x2="22" y2="57" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}

      {/* 3. Royal Rounded Cylinder */}
      {shape === 'cylinder' && (
        <>
          {/* Cylindrical barrel */}
          <path
            d="M 20 28 L 20 74 C 20 81, 30.7 85, 44 85 C 57.3 85, 68 81, 68 74 L 68 28 Z"
            fill={`url(#lp-cone-${uid})`}
            stroke={strokeMain}
            strokeWidth="2"
          />
          {/* Gold royal waist & rim bands */}
          <path
            d="M 20 53 C 20 59, 31 62.5, 44 62.5 C 57 62.5, 68 59, 68 53"
            fill="none"
            stroke={`url(#lp-gold-${uid})`}
            strokeWidth="4.2"
          />
          <path
            d="M 20 39 C 20 45, 31 48.5, 44 48.5 C 57 48.5, 68 45, 68 39"
            fill="none"
            stroke={`url(#lp-gold-${uid})`}
            strokeWidth="3.2"
          />
          {/* Recessed bevel top rim & domed cap */}
          <ellipse
            cx="44"
            cy="28"
            rx="24"
            ry="9.5"
            fill={hi}
            stroke={`url(#lp-gold-${uid})`}
            strokeWidth="2.6"
          />
          <ellipse
            cx="44"
            cy="27.5"
            rx="16.5"
            ry="6.2"
            fill={mid}
            stroke="#FFF8D6"
            strokeWidth="1.2"
          />
          <ellipse cx="40" cy="25.5" rx="6" ry="2.2" fill="#FFFFFF" fillOpacity="0.72" />
          <line x1="27" y1="38" x2="27" y2="71" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}

      {/* 4. Pharaoh Stepped Pyramid */}
      {shape === 'pyramid' && (
        <>
          {/* Bright left pyramid face */}
          <polygon
            points="44,8 14,76 44,83"
            fill={hi}
            stroke={strokeMain}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Deep right pyramid face */}
          <polygon
            points="44,8 44,83 74,76"
            fill={deep}
            stroke={strokeMain}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Subtle horizontal masonry tier carvings */}
          <polyline points="23,56 44,61 65,56" fill="none" stroke={dark} strokeOpacity="0.45" strokeWidth="1.5" />
          <polyline points="30,40 44,44 58,40" fill="none" stroke={dark} strokeOpacity="0.45" strokeWidth="1.5" />
          {/* Gleaming golden pyramidion apex */}
          <polygon
            points="44,8 34.5,29 44,32.5 53.5,29"
            fill={`url(#lp-gold-${uid})`}
            stroke="#FFF8D6"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line x1="44" y1="10" x2="44" y2="82" stroke="#FFF9D6" strokeOpacity="0.85" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="39" y1="22" x2="23" y2="66" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {/* 5. Sculpted 8-Pointed Star */}
      {shape === 'star8' && (
        <>
          {/* Upright tapered stem */}
          <path
            d="M 32 76 L 37 54 L 51 54 L 56 76 C 56 80, 32 80, 32 76 Z"
            fill={`url(#lp-cone-${uid})`}
            stroke={rim}
            strokeWidth="1.6"
          />
          {/* Extruded dark depth edge */}
          <g transform="translate(0, 3.2)">
            <rect x="24" y="18" width="40" height="40" rx="3" fill={dark} />
            <rect x="24" y="18" width="40" height="40" rx="3" transform="rotate(45 44 38)" fill={dark} />
          </g>
          {/* Overlapping twin squares forming crisp 8-point star */}
          <rect
            x="24"
            y="18"
            width="40"
            height="40"
            rx="3"
            fill={deep}
            stroke={`url(#lp-gold-${uid})`}
            strokeWidth="2.2"
          />
          <rect
            x="24"
            y="18"
            width="40"
            height="40"
            rx="3"
            transform="rotate(45 44 38)"
            fill={`url(#lp-head-${uid})`}
            stroke={strokeMain}
            strokeWidth="2"
          />
          {/* Inner 8-pointed gold medallion */}
          <circle cx="44" cy="38" r="10.5" fill={`url(#lp-gold-${uid})`} stroke={dark} strokeWidth="1.5" />
          <circle cx="44" cy="38" r="5.5" fill={hi} />
          <circle cx="41.5" cy="35.5" r="2.2" fill="#FFFFFF" fillOpacity="0.9" />
        </>
      )}

      {/* 6. Royal Sultan Crown */}
      {shape === 'crown' && (
        <>
          {/* Crown shadow rear spires */}
          <path
            d="M 21 63 L 16 26 L 30 43 L 44 14 L 58 43 L 72 26 L 67 63 Z"
            fill={dark}
            transform="translate(0, 3.5)"
          />
          {/* Sculpted crown body */}
          <path
            d="M 20 65 L 15 27 L 30 44 L 44 14 L 58 44 L 73 27 L 68 65 Z"
            fill={`url(#lp-head-${uid})`}
            stroke={`url(#lp-gold-${uid})`}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Bejeweled orb finials on spires */}
          <circle cx="15" cy="25" r="4.5" fill={`url(#lp-gold-${uid})`} stroke={dark} strokeWidth="1.2" />
          <circle cx="44" cy="12.5" r="5.5" fill={`url(#lp-gold-${uid})`} stroke={dark} strokeWidth="1.2" />
          <circle cx="73" cy="25" r="4.5" fill={`url(#lp-gold-${uid})`} stroke={dark} strokeWidth="1.2" />
          {/* Royal gold headband & central gem */}
          <path
            d="M 19 63 C 19 59, 69 59, 69 63 L 67 74 C 67 78, 21 78, 21 74 Z"
            fill={`url(#lp-gold-${uid})`}
            stroke={dark}
            strokeWidth="1.6"
          />
          <polygon points="44,34 50,45 44,54 38,45" fill={hi} stroke="#FFFFFF" strokeWidth="1.3" />
          <circle cx="42.5" cy="42" r="2" fill="#FFFFFF" fillOpacity="0.88" />
        </>
      )}

      {/* 7. Pentagonal Knight Shield */}
      {shape === 'shield5' && (
        <>
          <path
            d="M 33 77 L 36 59 L 52 59 L 55 77 Z"
            fill={dark}
          />
          {/* 3D depth rim */}
          <polygon
            points="44,12 72,24 67,56 44,74 21,56 16,24"
            transform="translate(0, 3.5)"
            fill={dark}
          />
          {/* Pentagonal shield main armor */}
          <polygon
            points="44,11 72,23 67,55 44,73 21,55 16,23"
            fill={`url(#lp-cone-${uid})`}
            stroke={`url(#lp-gold-${uid})`}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Split half-tone heraldry */}
          <polygon
            points="44,15 44,69 64,53 68,26"
            fill={deep}
            fillOpacity="0.58"
          />
          {/* Embossed inner shield chevron emblem */}
          <polyline
            points="27,34 44,47 61,34"
            fill="none"
            stroke="#FFF8D6"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon
            points="44,20 51,28 44,36 37,28"
            fill={hi}
            stroke="#FFFFFF"
            strokeWidth="1.1"
          />
        </>
      )}

      {/* 8. Hexagonal Faceted Gemstone */}
      {shape === 'hexagon' && (
        <>
          {/* Gold prong cradle */}
          <path
            d="M 27 77 L 23 60 L 65 60 L 61 77 C 61 81, 27 81, 27 77 Z"
            fill={`url(#lp-gold-${uid})`}
            stroke={dark}
            strokeWidth="1.6"
          />
          {/* Hexagonal outer silhouette */}
          <polygon
            points="44,9 70,24 70,54 44,69 18,54 18,24"
            fill={deep}
            stroke={strokeMain}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Brilliant crown facets */}
          <polygon points="44,9 70,24 56,31 44,21" fill={mid} />
          <polygon points="44,9 18,24 32,31 44,21" fill={hi} />
          <polygon points="18,24 32,31 32,47 18,54" fill={mid} />
          <polygon points="70,24 56,31 56,47 70,54" fill={dark} fillOpacity="0.72" />
          <polygon points="32,47 44,57 44,69 18,54" fill={deep} />
          <polygon points="56,47 44,57 44,69 70,54" fill={dark} />
          {/* Inner hexagonal table facet */}
          <polygon
            points="44,21 56,31 56,47 44,57 32,47 32,31"
            fill={`url(#lp-head-${uid})`}
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="1.4"
          />
          <polygon points="38,26 44,22 49,26 41,35 35,31" fill="#FFFFFF" fillOpacity="0.82" />
        </>
      )}

      {/* 9. Armored Fortress Tower */}
      {shape === 'tower' && (
        <>
          {/* Tapered stone/metal castle body */}
          <path
            d="M 24 77 L 28 31 L 60 31 L 64 77 C 64 81, 24 81, 24 77 Z"
            fill={`url(#lp-cone-${uid})`}
            stroke={strokeMain}
            strokeWidth="2"
          />
          {/* Armored gold belt bands */}
          <rect x="25.5" y="51" width="37" height="5" rx="2" fill={`url(#lp-gold-${uid})`} stroke={dark} strokeWidth="1.1" />
          {/* Crenellated battlement top */}
          <path
            d="M 21 31 L 21 13 L 31 13 L 31 20 L 39 20 L 39 11 L 49 11 L 49 20 L 57 20 L 57 13 L 67 13 L 67 31 Z"
            fill={`url(#lp-head-${uid})`}
            stroke={`url(#lp-gold-${uid})`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Arched fortress arrow slit */}
          <path
            d="M 39 48 L 39 38 C 39 34, 49 34, 49 38 L 49 48 Z"
            fill={dark}
            stroke={hi}
            strokeWidth="1.2"
          />
          <line x1="31" y1="36" x2="30" y2="71" stroke="#FFFFFF" strokeOpacity="0.52" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {/* 10. Luminous Crystal Orb */}
      {shape === 'orb' && (
        <>
          {/* Ornate 3-prong gold pedestal cradle */}
          <path
            d="M 29 76 C 30 62, 34 55, 38 48 L 50 48 C 54 55, 58 62, 59 76 Z"
            fill={`url(#lp-gold-${uid})`}
            stroke={dark}
            strokeWidth="1.6"
          />
          <ellipse cx="44" cy="52" rx="18" ry="5.5" fill={`url(#lp-gold-${uid})`} stroke={dark} strokeWidth="1.5" />
          {/* Translucent radiant crystal sphere */}
          <circle
            cx="44"
            cy="30"
            r="22.5"
            fill={`url(#lp-head-${uid})`}
            stroke={strokeMain}
            strokeWidth="2"
          />
          {/* Internal crystal refraction caustic ring */}
          <ellipse
            cx="46"
            cy="37"
            rx="14"
            ry="8"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          {/* Sharp studio specular oval + star glints */}
          <ellipse
            cx="35.5"
            cy="20"
            rx="8.5"
            ry="4.8"
            transform="rotate(-30 35.5 20)"
            fill="#FFFFFF"
            fillOpacity="0.92"
          />
          <path
            d="M 55 17 L 56.8 21.2 L 61 23 L 56.8 24.8 L 55 29 L 53.2 24.8 L 49 23 L 53.2 21.2 Z"
            fill="#FFFFFF"
            fillOpacity="0.88"
          />
        </>
      )}

      <path
        d="M 33 83.5 A 22 6 0 0 0 55 83.5"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.34"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Illustrated 2.5D beveled ivory Die with extruded bottom face and recessed emerald pips.
 */
export function LudoDieArt({ value, size = 46 }: { value: number; size?: number }) {
  const pips: Record<number, [number, number][]> = {
    1: [[50, 44]],
    2: [[28, 25], [72, 63]],
    3: [[28, 25], [50, 44], [72, 63]],
    4: [[28, 25], [72, 25], [28, 63], [72, 63]],
    5: [[28, 25], [72, 25], [50, 44], [28, 63], [72, 63]],
    6: [[28, 22], [72, 22], [28, 44], [72, 44], [28, 66], [72, 66]],
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-label={`نرد ${value}`}
      className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]"
    >
      <defs>
        <linearGradient id="die-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F4EBD3" />
          <stop offset="100%" stopColor="#D7C399" />
        </linearGradient>
      </defs>
      {/* Extruded 2.5D thickness base */}
      <rect x="8" y="14" width="84" height="80" rx="18" fill="#8C7447" />
      {/* Main beveled top face */}
      <rect
        x="8"
        y="6"
        width="84"
        height="78"
        rx="18"
        fill="url(#die-top)"
        stroke="#B8922E"
        strokeWidth="3"
      />
      <rect x="14" y="12" width="72" height="66" rx="13" fill="none" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
      {(pips[value] ?? pips[1]).map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y + 1.5} r="8.8" fill="#FFFFFF" fillOpacity="0.6" />
          <circle cx={x} cy={y} r="8.4" fill="#0B2D20" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Heavy embossed metallic/ivory coin disc for Connect 4 vertical wooden rack.
 */
export function Connect4DiscArt({
  isP1,
  theme,
  motif,
  win = false,
  className = '',
}: {
  isP1: boolean;
  theme: PieceTheme;
  motif?: CardBackMotif;
  win?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const hi = isP1 ? theme.p1Accent : theme.p2Accent;
  const mid = isP1 ? theme.p1Fill : theme.p2Fill;
  const edge = isP1 ? theme.p1Border : theme.p2Border;

  return (
    <svg viewBox="0 0 100 100" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`c4d-${uid}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="44%" stopColor={mid} />
          <stop offset="86%" stopColor={edge} />
          <stop offset="100%" stopColor="#1F1606" />
        </radialGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="45"
        fill={`url(#c4d-${uid})`}
        stroke={win ? '#FFF5B8' : edge}
        strokeWidth={win ? 5 : 3}
      />
      <circle cx="50" cy="50" r="34" fill="none" stroke={edge} strokeOpacity="0.55" strokeWidth="3.2" />
      <circle cx="50" cy="50" r="24" fill="none" stroke="#FFFFFF" strokeOpacity="0.32" strokeWidth="1.6" />
      {motif === 'imperial_crown' ? (
        <path
          d="M36 58 L33 43 L43 49 L50 38 L57 49 L67 43 L64 58 Z"
          fill="#FFF2B2"
          fillOpacity="0.65"
          stroke={edge}
          strokeWidth="1.5"
        />
      ) : motif && motif !== 'gold_arabesque' ? (
        <polygon
          points="50,33 65,50 50,67 35,50"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="2"
        />
      ) : null}
      <ellipse
        cx="38"
        cy="28"
        rx="18"
        ry="7"
        transform="rotate(-24 38 28)"
        fill="#FFFFFF"
        fillOpacity="0.58"
      />
    </svg>
  );
}
