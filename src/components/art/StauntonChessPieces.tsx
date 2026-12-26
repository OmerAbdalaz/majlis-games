import { useId } from 'react';
import type { PieceTheme } from '../../types/games';
import type { PieceType } from '../../games/chess';
import { useChessSprite } from '../../utils/chessSprites';

// Exact Chess Club proportions per piece relative to one square (identical for white & black)
const PIECE_CHESS_CLUB_SPECS: Record<
  PieceType,
  { width: string; height: string; offsetY: string }
> = {
  k: { width: '86%', height: '122%', offsetY: '-10%' },
  q: { width: '84%', height: '115%', offsetY: '-8%' },
  b: { width: '80%', height: '106%', offsetY: '-6%' },
  n: { width: '82%', height: '104%', offsetY: '-5%' },
  r: { width: '80%', height: '96%', offsetY: '-4%' },
  p: { width: '72%', height: '84%', offsetY: '-3%' },
};

interface RenderPalette {
  ao: string;
  cavity: string;
  wallDark: string;
  wallMid: string;
  specular: string;
  bounce: string;
  eye: string;
  eyeSpec: string;
  edgeTint: string;
}

function getPalette(isWhite: boolean): RenderPalette {
  if (isWhite) {
    return {
      ao: '#4F3C24',
      cavity: '#5C472E',
      wallDark: '#7A6243',
      wallMid: '#A68C69',
      specular: '#FFFFFF',
      bounce: '#F7EFE2',
      eye: '#352614',
      eyeSpec: '#FFFFFF',
      edgeTint: '#8F7552',
    };
  }
  return {
    ao: '#010204',
    cavity: '#030508',
    wallDark: '#0C1118',
    wallMid: '#1C2532',
    specular: '#F4F8FF',
    bounce: '#8295B0',
    eye: '#DCE6F4',
    eyeSpec: '#FFFFFF',
    edgeTint: '#080B10',
  };
}

/**
 * Heavy wide 3D lathe-turned stepped pedestal base viewed from ~60° high angle.
 * Uses pure layered gradients, crisp ambient occlusion creases, and specular rim arcs.
 */
function RenderBase({
  uid,
  rx = 40,
  cy = 78,
  isWhite,
  pal,
}: {
  uid: string;
  rx?: number;
  cy?: number;
  isWhite: boolean;
  pal: RenderPalette;
}) {
  const ry = rx * 0.43;
  const rxMid = rx * 0.86;
  const ryMid = rxMid * 0.42;
  const rxTop = rx * 0.7;
  const ryTop = rxTop * 0.41;

  return (
    <g>
      {/* Grounded directional soft ambient occlusion shadow cast bottom-right */}
      <ellipse
        cx={53.5}
        cy={cy + 7.2}
        rx={rx * 1.04}
        ry={ry * 0.96}
        fill={`url(#rd-sh-${uid})`}
      />

      {/* Base bottom thick plinth skirt (outer rim) */}
      <ellipse
        cx={50}
        cy={cy + 4}
        rx={rx}
        ry={ry}
        fill={`url(#rd-cyl-${uid})`}
        stroke={pal.edgeTint}
        strokeOpacity="0.48"
        strokeWidth="0.45"
      />
      {/* Deep ambient occlusion crease along outer flange step */}
      <ellipse
        cx={50}
        cy={cy - 0.8}
        rx={rx * 0.97}
        ry={ry * 0.94}
        fill={pal.ao}
        fillOpacity={isWhite ? 0.3 : 0.78}
      />

      {/* Main wide turned saucer face */}
      <ellipse cx={50} cy={cy - 1.6} rx={rx * 0.96} ry={ry * 0.93} fill={`url(#rd-dome-${uid})`} />

      {/* Crisp glossy upper-left specular rim reflection on lower flange */}
      <path
        d={`M ${50 - rx * 0.8} ${cy + 1.4} A ${rx * 0.92} ${ry * 0.88} 0 0 0 ${50 + rx * 0.1} ${cy + ry * 0.97}`}
        fill="none"
        stroke={pal.specular}
        strokeOpacity={isWhite ? 0.86 : 0.6}
        strokeWidth="2.0"
        strokeLinecap="round"
      />
      {/* Secondary subtle bounce reflection on lower-right rim */}
      <path
        d={`M ${50 + rx * 0.35} ${cy + ry * 0.88} A ${rx * 0.9} ${ry * 0.85} 0 0 0 ${50 + rx * 0.84} ${cy + 2}`}
        fill="none"
        stroke={pal.bounce}
        strokeOpacity={isWhite ? 0.38 : 0.32}
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Stepped middle torus ring + ambient occlusion shadow underneath */}
      <ellipse
        cx={50}
        cy={cy - 4.3}
        rx={rxMid * 1.01}
        ry={ryMid * 1.02}
        fill={pal.ao}
        fillOpacity={isWhite ? 0.35 : 0.82}
      />
      <ellipse cx={50} cy={cy - 5.8} rx={rxMid} ry={ryMid} fill={`url(#rd-cyl-${uid})`} />
      <ellipse cx={50} cy={cy - 7.5} rx={rxMid * 0.94} ry={ryMid * 0.9} fill={`url(#rd-dome-${uid})`} />
      <path
        d={`M ${50 - rxMid * 0.78} ${cy - 4.2} A ${rxMid * 0.88} ${ryMid * 0.82} 0 0 0 ${50 + rxMid * 0.12} ${cy - 5.8 + ryMid * 0.9}`}
        fill="none"
        stroke={pal.specular}
        strokeOpacity={isWhite ? 0.88 : 0.58}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Inner third bevel ring stepping smoothly into stem */}
      <ellipse
        cx={50}
        cy={cy - 9.8}
        rx={rxTop}
        ry={ryTop}
        fill={pal.ao}
        fillOpacity={isWhite ? 0.38 : 0.8}
      />
      <ellipse cx={50} cy={cy - 11} rx={rxTop * 0.96} ry={ryTop * 0.92} fill={`url(#rd-cyl-${uid})`} />
    </g>
  );
}

/**
 * Heavyweight 60° High-Angle Sculpted 3D Chess Pieces (fills ~85% of square).
 * - Crisp, sharply distinct head silhouettes for instant recognition in fast play:
 *   - Pawn: short, compact, smooth spherical head (no notches/ridges)
 *   - Bishop: tall conical mitre with deep carved diagonal notch + small tip orb
 *   - Rook: wide cylindrical turret with 4 bold protruding merlons & deep dark inner hollow
 *   - Knight: sculpted 3/4 profile facing right with arched faceted mane, ears, defined muzzle & deep jaw undercut
 *   - Queen: flared royal coronet chalice with 8 pearlescent crown beads
 *   - King: imperial crown dome with crisp sculpted cross
 * - 100% offline embedded SVG (`viewBox="0 0 100 100"`)
 */
export function ChessPieceArt({
  type,
  isWhite,
  selected = false,
  allowOverflow = false,
  customFilter,
  className = '',
}: {
  type: PieceType;
  isWhite: boolean;
  theme?: PieceTheme;
  selected?: boolean;
  allowOverflow?: boolean;
  customFilter?: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const pal = getPalette(isWhite);
  const spriteUrl = useChessSprite(type, isWhite);

  if (spriteUrl) {
    // Crisp solid contrast, thin highlight rim on dark pieces, and clear down-left drop shadow
    const baseFilter = customFilter
      ? `${customFilter} drop-shadow(-4px 6px 5px rgba(0, 0, 0, 0.75))`
      : isWhite
        ? 'contrast(1.16) brightness(1.08) drop-shadow(-4px 6px 5px rgba(0, 0, 0, 0.75))'
        : 'contrast(1.16) brightness(1.08) drop-shadow(0 0 0.9px rgba(240, 246, 255, 0.48)) drop-shadow(-4px 6px 5px rgba(0, 0, 0, 0.75))';
    const pieceFilter = selected
      ? `drop-shadow(0 0 6px rgba(52, 211, 153, 0.9)) ${baseFilter}`
      : baseFilter;

    const spec = PIECE_CHESS_CLUB_SPECS[type];

    if (allowOverflow) {
      return (
        <div
          className={`pointer-events-none absolute inset-0 overflow-visible select-none ${className}`}
          aria-hidden="true"
        >
          <img
            src={spriteUrl}
            alt=""
            draggable={false}
            className="pointer-events-none absolute left-1/2 bottom-0 max-w-none max-h-none object-contain object-bottom select-none"
            style={{
              width: spec.width,
              height: spec.height,
              transform: `translate(-50%, ${spec.offsetY}) scaleX(1.18) scaleY(0.92)`,
              transformOrigin: 'center bottom',
              filter: pieceFilter,
            }}
          />
        </div>
      );
    }

    return (
      <div
        className={`flex h-full w-full items-center justify-center select-none pointer-events-none ${className}`}
        aria-hidden="true"
      >
        <img
          src={spriteUrl}
          alt=""
          draggable={false}
          className="object-contain object-center select-none pointer-events-none"
          style={{
            width: '86%',
            height: '86%',
            maxWidth: '92%',
            maxHeight: '92%',
            transform: 'scaleX(1.18) scaleY(0.92)',
            filter: pieceFilter,
          }}
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      className={`select-none ${className}`}
      style={{
        filter: selected ? 'drop-shadow(0 0 6px rgba(52, 211, 153, 0.72))' : undefined,
      }}
      aria-hidden="true"
    >
      <defs>
        {/* Top-left studio lit radial dome */}
        <radialGradient id={`rd-dome-${uid}`} cx="31%" cy="24%" r="78%">
          {isWhite ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="22%" stopColor="#FCF7EE" />
              <stop offset="56%" stopColor="#E4D5BF" />
              <stop offset="84%" stopColor="#AD9473" />
              <stop offset="100%" stopColor="#725A3C" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#C8D6E8" />
              <stop offset="16%" stopColor="#687890" />
              <stop offset="42%" stopColor="#263140" />
              <stop offset="76%" stopColor="#0E1218" />
              <stop offset="100%" stopColor="#040608" />
            </>
          )}
        </radialGradient>

        {/* Cylindrical 3D rendered shaft lighting (crisp top-left specular ribbon + dark core + subtle rim bounce) */}
        <linearGradient id={`rd-cyl-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          {isWhite ? (
            <>
              <stop offset="0%" stopColor="#947956" />
              <stop offset="12%" stopColor="#EBDBC4" />
              <stop offset="25%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#F8F0E3" />
              <stop offset="62%" stopColor="#D6C1A3" />
              <stop offset="88%" stopColor="#866C4A" />
              <stop offset="100%" stopColor="#B89F7D" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#222B37" />
              <stop offset="11%" stopColor="#5F718A" />
              <stop offset="22%" stopColor="#D2DFEE" />
              <stop offset="31%" stopColor="#4E5E74" />
              <stop offset="49%" stopColor="#1C232E" />
              <stop offset="78%" stopColor="#090C11" />
              <stop offset="92%" stopColor="#030406" />
              <stop offset="100%" stopColor="#3B485B" />
            </>
          )}
        </linearGradient>

        {/* Mirror-glossy spherical & conical orb gradient */}
        <radialGradient id={`rd-orb-${uid}`} cx="30%" cy="22%" r="74%">
          {isWhite ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="20%" stopColor="#FFFCF7" />
              <stop offset="52%" stopColor="#E6D6BF" />
              <stop offset="82%" stopColor="#AF9572" />
              <stop offset="100%" stopColor="#6A5337" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F4F8FF" />
              <stop offset="14%" stopColor="#8FA2BA" />
              <stop offset="38%" stopColor="#25303F" />
              <stop offset="76%" stopColor="#0B0F14" />
              <stop offset="100%" stopColor="#030406" />
            </>
          )}
        </radialGradient>

        {/* Sharp faceted 3D carving sheen (top-left lit plane to bottom-right shadow) */}
        <linearGradient id={`rd-facet-${uid}`} x1="12%" y1="8%" x2="88%" y2="92%">
          {isWhite ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="32%" stopColor="#F5EBDC" />
              <stop offset="68%" stopColor="#CEB797" />
              <stop offset="100%" stopColor="#886E4D" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#9DB0C8" />
              <stop offset="26%" stopColor="#46556B" />
              <stop offset="58%" stopColor="#1A222D" />
              <stop offset="100%" stopColor="#06080C" />
            </>
          )}
        </linearGradient>

        {/* Shaded recessed interior hollow gradient (for Rook interior courtyard & Queen bowl) */}
        <radialGradient id={`rd-well-${uid}`} cx="58%" cy="62%" r="58%">
          {isWhite ? (
            <>
              <stop offset="0%" stopColor="#8F7554" />
              <stop offset="48%" stopColor="#5D472D" />
              <stop offset="100%" stopColor="#3B2B18" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#1B232E" />
              <stop offset="45%" stopColor="#080B10" />
              <stop offset="100%" stopColor="#010203" />
            </>
          )}
        </radialGradient>

        {/* Deep soft diagonal ambient occlusion drop shadow */}
        <radialGradient id={`rd-sh-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.68" />
          <stop offset="54%" stopColor="#000000" stopOpacity="0.34" />
          <stop offset="84%" stopColor="#000000" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ==================== PAWN (البيدق — قصير برأس كروي أملس بسيط) ==================== */}
      {type === 'p' && (
        <g>
          <RenderBase uid={uid} rx={34.5} cy={79} isWhite={isWhite} pal={pal} />

          {/* Short compact conical 3D torso */}
          <path
            d="M 27.5 69.5 C 31.2 62.5, 34.5 55.5, 37 50 L 63 50 C 65.5 55.5, 68.8 62.5, 72.5 69.5 A 22.5 10 0 0 1 27.5 69.5 Z"
            fill={`url(#rd-cyl-${uid})`}
          />
          {/* Subtle AO crease directly beneath smooth collar */}
          <ellipse cx={50} cy={55} rx={19.5} ry={8.2} fill={pal.ao} fillOpacity={isWhite ? 0.36 : 0.8} />
          {/* Clean low circular turned collar flange */}
          <ellipse cx={50} cy={52.6} rx={19} ry={7.8} fill={`url(#rd-dome-${uid})`} />
          <path
            d="M 34 54.4 A 16.5 6.5 0 0 0 58 58.2"
            fill="none"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.86 : 0.56}
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Compact AO shadow cast by head sphere onto collar */}
          <ellipse cx={51.2} cy={50.5} rx={13.5} ry={5.2} fill={pal.ao} fillOpacity={isWhite ? 0.32 : 0.72} />

          {/* Simple completely smooth spherical head — zero notches, zero ridges */}
          <circle cx={50} cy={38.5} r={17.5} fill={`url(#rd-orb-${uid})`} />
          {/* Crisp top-left softbox reflection on smooth sphere */}
          <ellipse
            cx={42.4}
            cy={30.5}
            rx={6.8}
            ry={3.8}
            transform="rotate(-28 42.4 30.5)"
            fill="#FFFFFF"
            fillOpacity={isWhite ? 0.94 : 0.8}
          />
          <circle cx={38.5} cy={36.8} r={1.8} fill="#FFFFFF" fillOpacity={isWhite ? 0.7 : 0.48} />
          {/* Soft collar bounce light under sphere */}
          <path
            d="M 40 48.8 Q 50 54.2 60 48.8"
            fill="none"
            stroke={pal.bounce}
            strokeOpacity={isWhite ? 0.4 : 0.32}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* ==================== ROOK (الرخ — أسطوانة عريضة بـ 4 شرفات مسننة وتجويف مظلل) ==================== */}
      {type === 'r' && (
        <g>
          <RenderBase uid={uid} rx={39.5} cy={78} isWhite={isWhite} pal={pal} />

          {/* Broad stout cylindrical tower shaft */}
          <path
            d="M 22.5 68.5 C 25 56, 27.2 44.5, 28.2 35.5 L 71.8 35.5 C 72.8 44.5, 75 56, 77.5 68.5 A 27.5 12 0 0 1 22.5 68.5 Z"
            fill={`url(#rd-cyl-${uid})`}
          />
          {/* Crisp AO overhang shadow under flared turret */}
          <ellipse cx={50} cy={41.2} rx={25.5} ry={10.8} fill={pal.ao} fillOpacity={isWhite ? 0.38 : 0.84} />

          {/* Wide flared parapet skirt */}
          <path
            d="M 21.5 35.8 L 19.5 25 A 30.5 15 0 0 1 80.5 25 L 78.5 35.8 A 28.5 13.5 0 0 1 21.5 35.8 Z"
            fill={`url(#rd-cyl-${uid})`}
          />
          {/* Parapet top flat ring slab */}
          <ellipse cx={50} cy={24.8} rx={30.5} ry={15.2} fill={`url(#rd-dome-${uid})`} />

          {/* Deep dark shaded recessed inner courtyard visible from 60° above */}
          <ellipse cx={50} cy={24.6} rx={20.5} ry={10.2} fill={`url(#rd-well-${uid})`} />
          {/* Inner cylindrical back wall lip catching shadow/bounce */}
          <path
            d="M 30.5 24 A 19.5 9.6 0 0 1 69.5 24"
            fill="none"
            stroke={pal.ao}
            strokeOpacity={isWhite ? 0.52 : 0.9}
            strokeWidth="2.2"
          />
          <path
            d="M 32.5 26.8 A 18.2 7.8 0 0 0 67.5 26.8"
            fill="none"
            stroke={pal.bounce}
            strokeOpacity={isWhite ? 0.48 : 0.36}
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* 4 BOLD PROTRUDING 3D MERLONS (Top-Left, Top-Right, Bottom-Left, Bottom-Right) */}
          {/* 1) Back-Left Merlon */}
          <g>
            {/* Inner vertical dark wall dropping into well */}
            <path d="M 25 14 L 41 9.5 L 41 19 L 25 23.5 Z" fill={pal.wallDark} />
            {/* Sharp beveled flat top cap */}
            <path
              d="M 20.5 13.2 Q 28.5 7.2 40.5 6.8 L 43 13.2 Q 33.5 14.5 26.2 19.6 Z"
              fill={`url(#rd-facet-${uid})`}
            />
            <path
              d="M 21.5 13.2 Q 29 7.8 39.8 7.5"
              fill="none"
              stroke={pal.specular}
              strokeOpacity={isWhite ? 0.95 : 0.78}
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            {/* Crisp outer left rim highlight */}
            <path
              d="M 20.5 13.2 L 20.5 21.8 L 26.2 26.5 L 26.2 19.6 Z"
              fill={`url(#rd-cyl-${uid})`}
            />
          </g>

          {/* 2) Back-Right Merlon */}
          <g>
            {/* Inner vertical shadow wall plunging into well */}
            <path d="M 59 9.5 L 75 14 L 75 23.5 L 59 19 Z" fill={pal.wallDark} />
            {/* Flat sculpted top cap */}
            <path
              d="M 59.5 6.8 Q 71.5 7.2 79.5 13.2 L 73.8 19.6 Q 66.5 14.5 57 13.2 Z"
              fill={`url(#rd-facet-${uid})`}
            />
            <path
              d="M 60.2 7.5 Q 71 7.8 78.5 13.2"
              fill="none"
              stroke={pal.specular}
              strokeOpacity={isWhite ? 0.88 : 0.62}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Outer right vertical wall */}
            <path
              d="M 79.5 13.2 L 79.5 21.8 L 73.8 26.5 L 73.8 19.6 Z"
              fill={pal.wallMid}
            />
          </g>

          {/* 3) Front-Left Merlon (broad vertical face facing viewer + wide flat top cap) */}
          <g>
            {/* Cast AO shadow under front merlon into gap */}
            <path d="M 23.5 31 L 43 36.2 L 43 44.5 L 23.5 39 Z" fill={pal.ao} fillOpacity={isWhite ? 0.36 : 0.82} />
            {/* Thick vertical front block face */}
            <path
              d="M 21 26.8 Q 31 32.2 42.5 33.4 L 42.5 42.6 Q 31 41.2 21 35.8 Z"
              fill={`url(#rd-cyl-${uid})`}
            />
            {/* Crisp shadowed right side face inside front center embrasure gap */}
            <path d="M 42.5 33.4 L 44.5 28.2 L 44.5 36.5 L 42.5 42.6 Z" fill={pal.wallDark} />
            {/* Broad flat top cap (60° perspective) */}
            <path
              d="M 21 26.8 L 28.2 22.8 Q 35.5 26.5 44.5 28.2 L 42.5 33.4 Q 31 32.2 21 26.8 Z"
              fill={`url(#rd-facet-${uid})`}
            />
            {/* Sharp studio front-edge bevel highlight */}
            <path
              d="M 22 27 Q 31.2 32 41.6 33.2"
              fill="none"
              stroke={pal.specular}
              strokeOpacity={isWhite ? 0.95 : 0.78}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>

          {/* 4) Front-Right Merlon (broad shaded vertical face + flat top cap) */}
          <g>
            {/* Cast AO shadow */}
            <path d="M 57 36.2 L 76.5 31 L 76.5 39 L 57 44.5 Z" fill={pal.ao} fillOpacity={isWhite ? 0.38 : 0.84} />
            {/* Left vertical side face inside front center embrasure gap */}
            <path d="M 55.5 28.2 L 57.5 33.4 L 57.5 42.6 L 55.5 36.5 Z" fill={pal.wallDark} />
            {/* Broad vertical front block face */}
            <path
              d="M 57.5 33.4 Q 69 32.2 79 26.8 L 79 35.8 Q 69 41.2 57.5 42.6 Z"
              fill={`url(#rd-cyl-${uid})`}
            />
            {/* Flat top cap */}
            <path
              d="M 55.5 28.2 Q 64.5 26.5 71.8 22.8 L 79 26.8 Q 69 32.2 57.5 33.4 Z"
              fill={`url(#rd-facet-${uid})`}
            />
            {/* Sharp studio front-edge bevel highlight */}
            <path
              d="M 58.2 33.2 Q 68.8 32 77.8 27"
              fill="none"
              stroke={pal.specular}
              strokeOpacity={isWhite ? 0.82 : 0.56}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        </g>
      )}

      {/* ==================== KNIGHT (الحصان — بزاوية 3/4 لليمين بعرف مقوس وخطم وأنف بارزين) ==================== */}
      {type === 'n' && (
        <g>
          <RenderBase uid={uid} rx={39.5} cy={79} isWhite={isWhite} pal={pal} />

          {/* Depth-shaded rear right ear rising sharply behind forehead */}
          <path
            d="M 53.5 16.5 L 59.5 4.2 C 61.2 3.2, 62.8 4.4, 63 7 L 61.2 20 Z"
            fill={isWhite ? '#B59B78' : '#0E141C'}
          />
          <path
            d="M 59.6 6.2 L 57.5 15.5"
            fill="none"
            stroke={pal.ao}
            strokeOpacity={isWhite ? 0.35 : 0.8}
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Bold non-circular 3/4 profile Knight mass:
              arched faceted mane back (left) → sharp ears → straight sloping nasal bridge →
              defined squared muzzle/nose pointing RIGHT → deep jaw/chin undercut */}
          <path
            d="M 22 69
               C 19.5 57.5, 18.5 45, 21.5 33
               C 24.5 22, 31 13.5, 39.5 10.2
               L 45.2 2.4
               C 47.4 1.6, 49.6 3, 50.6 7
               L 51.8 12.8
               C 58.2 13.8, 63.5 17.5, 67.8 23.2
               L 79.8 36.2
               C 83.2 39.8, 86.2 42.8, 86.8 46.8
               C 87.2 50.2, 84.5 52.8, 80.2 53.4
               L 74.2 54
               C 70.8 54, 68 51.8, 64.5 50.5
               C 59.5 48.6, 54.5 48.2, 51.8 51.2
               C 49.4 53.8, 50 58, 53.6 62
               C 57.2 66, 63.2 68.5, 70 70.6
               A 25.5 10.6 0 0 1 22 69 Z"
            fill={`url(#rd-cyl-${uid})`}
          />

          {/* Sharp sculpted arched mane crest flange along back-left spine */}
          <path
            d="M 22 68.5
               C 19.2 57, 18.5 44.5, 21.5 33
               C 24.5 21.5, 31.2 13, 40.5 9.8
               L 42.5 15.5
               C 35.5 19.5, 30.8 27, 29 36.5
               C 27.2 46, 28 57, 32 67.5 Z"
            fill={`url(#rd-facet-${uid})`}
          />
          {/* Deep carved scalloped mane ridges breaking the back curve */}
          {[
            'M 25 22 C 31.5 23.5, 37.5 21.8, 41.2 18.2',
            'M 21.2 33 C 28.5 34.8, 35.2 33, 39.8 29',
            'M 19.5 45 C 27.5 46.8, 34.8 44.8, 39.6 40.5',
            'M 20.5 56.8 C 28.2 58.2, 35 56.5, 39.8 52.5',
          ].map((d, i) => (
            <g key={i}>
              <path
                d={d}
                fill="none"
                stroke={pal.ao}
                strokeOpacity={isWhite ? 0.48 : 0.9}
                strokeWidth="3.0"
                strokeLinecap="round"
              />
              <path
                d={d}
                transform="translate(0 -1.9)"
                fill="none"
                stroke={pal.specular}
                strokeOpacity={isWhite ? 0.94 : 0.68}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
          ))}
          {/* Sharp glowing ridge highlight sweeping up the mane spine */}
          <path
            d="M 22.8 64 C 20 51.5, 20.2 39, 24.2 27.5 C 27.4 18.5, 33.4 12.2, 41 9.6"
            fill="none"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.9 : 0.62}
            strokeWidth="2.1"
            strokeLinecap="round"
          />

          {/* Foreground pointed sculpted ear inner hollow */}
          <path
            d="M 45.6 5.2 C 47.4 7.5, 47.8 11.2, 46.8 14.5 L 43 13 C 43.2 9.8, 44 7, 45.6 5.2 Z"
            fill={pal.ao}
            fillOpacity={isWhite ? 0.34 : 0.8}
          />
          {/* Ear crisp front highlight */}
          <path
            d="M 44.8 3.6 L 40.4 10.6"
            fill="none"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.96 : 0.82}
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Deep concave throat/chin undercut shadow separating snout from chest */}
          <path
            d="M 52 50 C 46 56, 48.5 64.5, 62 69.5 L 70 70.6 C 63 68, 57.5 65.5, 53.8 62 C 50.2 58, 49.5 53.8, 52 50 Z"
            fill={pal.ao}
            fillOpacity={isWhite ? 0.44 : 0.92}
          />

          {/* Sharp chiseled 3/4 nasal bridge & muzzle side plane pointing RIGHT */}
          <path
            d="M 52 14
               C 59 16, 65 20.5, 69.2 26
               L 84 42.5
               C 85.8 44.6, 86.4 47.2, 85.4 49.2
               L 76.5 48.5
               L 62.5 34.5
               Z"
            fill={`url(#rd-facet-${uid})`}
            fillOpacity={isWhite ? 0.85 : 0.9}
          />
          {/* Razor-sharp specular sweep along forehead & straight bridge of snout */}
          <path
            d="M 52.8 14.5 L 67 24.5 L 82.8 42.5"
            fill="none"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.96 : 0.86}
            strokeWidth="3.0"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Crisp rounded glossy cheek bone & jaw facet */}
          <path
            d="M 42 29 C 47.5 29.5, 53.5 34, 54.5 40.5 C 55.2 44.8, 52.5 48.5, 48 49 C 42 49.5, 38.5 43.5, 38.5 37.5 C 38.5 33, 39.8 29, 42 29 Z"
            fill={pal.specular}
            fillOpacity={isWhite ? 0.44 : 0.28}
          />
          {/* Carved jawline bevel separating head from muscular neck */}
          <path
            d="M 47.5 49.5 C 54 47.5, 62 46.5, 70 48.2"
            fill="none"
            stroke={pal.ao}
            strokeOpacity={isWhite ? 0.46 : 0.92}
            strokeWidth="2.0"
            strokeLinecap="round"
          />
          {/* Carved mouth notch / parted lip line on muzzle */}
          <path
            d="M 73.5 51 L 82.8 50.8"
            fill="none"
            stroke={pal.ao}
            strokeOpacity={isWhite ? 0.56 : 0.95}
            strokeWidth="1.9"
            strokeLinecap="round"
          />

          {/* Sharp brow ridge overhanging glossy sculpted eye */}
          <path
            d="M 53 24.5 C 57.5 22.8, 62 24, 64.5 27"
            fill="none"
            stroke={pal.ao}
            strokeOpacity={isWhite ? 0.46 : 0.88}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <ellipse cx={58.8} cy={27.8} rx={4.0} ry={2.3} transform="rotate(-10 58.8 27.8)" fill={pal.eye} />
          <circle cx={58.0} cy={27.1} r={1.25} fill={pal.eyeSpec} />

          {/* Crisp deeply carved oval nostril at tip of nose */}
          <ellipse
            cx={80.8}
            cy={46.2}
            rx={3.0}
            ry={1.65}
            transform="rotate(32 80.8 46.2)"
            fill={pal.ao}
          />
        </g>
      )}

      {/* ==================== BISHOP (الفيل — قمة مخروطية أطول بشق مائل عميق ومظلل وكرة صغيرة) ==================== */}
      {type === 'b' && (
        <g>
          <RenderBase uid={uid} rx={37.5} cy={79} isWhite={isWhite} pal={pal} />

          {/* Tall slender sculpted waist */}
          <path
            d="M 27.2 69 C 31.8 57.5, 34.8 48.5, 36.5 41.5 L 63.5 41.5 C 65.2 48.5, 68.2 57.5, 72.8 69 A 22.8 10.2 0 0 1 27.2 69 Z"
            fill={`url(#rd-cyl-${uid})`}
          />
          {/* Deep AO groove + turned double collar ring */}
          <ellipse cx={50} cy={47} rx={22.2} ry={9.2} fill={pal.ao} fillOpacity={isWhite ? 0.36 : 0.82} />
          <ellipse cx={50} cy={44.2} rx={21.5} ry={8.8} fill={`url(#rd-dome-${uid})`} />
          <path
            d="M 31.5 46 A 19.5 7.4 0 0 0 59.5 50.6"
            fill="none"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.88 : 0.58}
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* AO shadow directly under conical mitre base */}
          <ellipse cx={50} cy={41.6} rx={17.5} ry={7.4} fill={pal.ao} fillOpacity={isWhite ? 0.32 : 0.78} />

          {/* Tall sharp conical Bishop mitre (dramatically taller & more tapered than Pawn) */}
          <path
            d="M 31.5 39.5
               C 28.5 31, 35.5 18.5, 46.8 11.2
               C 48.5 10.1, 51.5 10.1, 53.2 11.2
               C 64.5 18.5, 71.5 31, 68.5 39.5
               A 19 8.2 0 0 1 31.5 39.5 Z"
            fill={`url(#rd-orb-${uid})`}
          />

          {/* Subtle right-side shaded contour giving crisp conical volume */}
          <path
            d="M 52.5 11.5 C 63.5 18.8, 70.5 30.8, 67.5 39.5 C 64 41.2, 60.5 42, 57 42 C 62 32.5, 59 20.5, 52.5 11.5 Z"
            fill={pal.ao}
            fillOpacity={isWhite ? 0.16 : 0.45}
          />

          {/* Bold softbox highlight running along left slope of conical mitre */}
          <path
            d="M 45.2 14.5 C 37.5 21.2, 33.5 29.8, 35.5 36.2"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={isWhite ? 0.94 : 0.78}
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* DEEP CARVED DIAGONAL MITRE NOTCH (شق مائل عميق ومظلل) */}
          <path
            d="M 51.8 15.8 L 67.5 30.2 L 62.6 35.2 L 46.8 20.4 Z"
            fill={pal.cavity}
          />
          {/* Deep inner shadow wall inside the upper half of the carved slot */}
          <path
            d="M 51.8 15.8 L 67.5 30.2 L 65.2 32.6 L 49.4 18 Z"
            fill={pal.ao}
            fillOpacity={isWhite ? 0.55 : 0.95}
          />
          {/* Sharp lower lit bevel lip catching light along the notch cut */}
          <path
            d="M 46.6 20.8 L 62.2 35.4"
            fill="none"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.96 : 0.76}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Upper inner rim catchlight edge */}
          <path
            d="M 52.2 15.8 L 67.4 30"
            fill="none"
            stroke={pal.bounce}
            strokeOpacity={isWhite ? 0.4 : 0.34}
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Small crisp spherical finial orb perched cleanly at apex */}
          <ellipse cx={50} cy={11.8} rx={4.2} ry={1.8} fill={pal.ao} fillOpacity={isWhite ? 0.35 : 0.8} />
          <circle cx={50} cy={8.2} r={5.6} fill={`url(#rd-orb-${uid})`} />
          <circle cx={47.8} cy={6.2} r={1.85} fill="#FFFFFF" fillOpacity={isWhite ? 0.96 : 0.86} />
        </g>
      )}

      {/* ==================== QUEEN (الوزير) ==================== */}
      {type === 'q' && (
        <g>
          <RenderBase uid={uid} rx={40.5} cy={78} isWhite={isWhite} pal={pal} />

          {/* Heavy graceful waist */}
          <path
            d="M 23.5 68 C 28 54.5, 31.5 44.5, 33.5 37 L 66.5 37 C 68.5 44.5, 72 54.5, 76.5 68 A 26.5 11.6 0 0 1 23.5 68 Z"
            fill={`url(#rd-cyl-${uid})`}
          />
          <ellipse cx={50} cy={43} rx={24} ry={9.8} fill={pal.ao} fillOpacity={isWhite ? 0.36 : 0.82} />
          <ellipse cx={50} cy={40} rx={23.5} ry={9.6} fill={`url(#rd-dome-${uid})`} />

          {/* Wide flared royal coronet chalice viewed from high angle */}
          <path
            d="M 27.5 35 L 20.5 20.5 A 29.5 13.8 0 0 1 79.5 20.5 L 72.5 35 A 23.5 10.5 0 0 1 27.5 35 Z"
            fill={`url(#rd-cyl-${uid})`}
          />
          {/* Deep shadowed interior bowl */}
          <ellipse cx={50} cy={20.8} rx={26} ry={11.5} fill={`url(#rd-well-${uid})`} />

          {/* Inner glossy domed cap */}
          <ellipse cx={50} cy={19.8} rx={18.2} ry={8.8} fill={`url(#rd-orb-${uid})`} />

          {/* Ring of 8 sculptural pearlescent crown beads */}
          {[
            [21.5, 19.2, 4.8],
            [30, 11.2, 4.7],
            [42.5, 7.6, 4.7],
            [57.5, 7.6, 4.7],
            [70, 11.2, 4.7],
            [78.5, 19.2, 4.8],
            [33, 28.8, 4.8],
            [67, 28.8, 4.8],
          ].map(([bx, by, br], i) => (
            <g key={i}>
              <circle cx={bx} cy={by + 1} r={br} fill={pal.ao} fillOpacity={isWhite ? 0.34 : 0.72} />
              <circle cx={bx} cy={by} r={br} fill={`url(#rd-orb-${uid})`} />
              <circle cx={bx - 1.5} cy={by - 1.6} r={1.45} fill="#FFFFFF" fillOpacity={isWhite ? 0.94 : 0.78} />
            </g>
          ))}

          {/* Top central crown finial jewel */}
          <circle cx={50} cy={15.2} r={6.4} fill={`url(#rd-orb-${uid})`} />
          <circle cx={47.5} cy={12.9} r={2.1} fill="#FFFFFF" fillOpacity={isWhite ? 0.95 : 0.85} />
        </g>
      )}

      {/* ==================== KING (الملك) ==================== */}
      {type === 'k' && (
        <g>
          <RenderBase uid={uid} rx={41} cy={78} isWhite={isWhite} pal={pal} />

          {/* Broad royal King torso */}
          <path
            d="M 22.5 68 C 27 54.5, 31 44.5, 33 36.5 L 67 36.5 C 69 44.5, 73 54.5, 77.5 68 A 27.5 12 0 0 1 22.5 68 Z"
            fill={`url(#rd-cyl-${uid})`}
          />
          <ellipse cx={50} cy={43} rx={24.5} ry={10.2} fill={pal.ao} fillOpacity={isWhite ? 0.36 : 0.82} />
          <ellipse cx={50} cy={40} rx={24} ry={9.8} fill={`url(#rd-dome-${uid})`} />

          {/* Thick broad high-angle imperial crown dome */}
          <path
            d="M 24 34 C 19 21.5, 32 12.2, 50 12.2 C 68 12.2, 81 21.5, 76 34 A 26.5 11.8 0 0 1 24 34 Z"
            fill={`url(#rd-orb-${uid})`}
          />
          <path
            d="M 26.5 28 A 25.5 9.8 0 0 0 73.5 28"
            fill="none"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.86 : 0.6}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <ellipse
            cx={38.5}
            cy={21.2}
            rx={8}
            ry={4.8}
            transform="rotate(-24 38.5 21.2)"
            fill="#FFFFFF"
            fillOpacity={isWhite ? 0.92 : 0.68}
          />

          {/* Bold sculpted 3D Cross Finial */}
          <path
            d="M 46.2 3.2
               L 53.8 3.2
               L 53.8 9.2
               L 61.5 9.2
               L 61.5 16
               L 53.8 16
               L 53.8 22.8
               L 46.2 22.8
               L 46.2 16
               L 38.5 16
               L 38.5 9.2
               L 46.2 9.2 Z"
            fill={pal.ao}
            fillOpacity={isWhite ? 0.36 : 0.8}
            transform="translate(1 1.6)"
          />
          <path
            d="M 46.2 2.5
               L 53.8 2.5
               L 53.8 8.6
               L 61.5 8.6
               L 61.5 15.2
               L 53.8 15.2
               L 53.8 22
               L 46.2 22
               L 46.2 15.2
               L 38.5 15.2
               L 38.5 8.6
               L 46.2 8.6 Z"
            fill={`url(#rd-dome-${uid})`}
          />
          <line
            x1="47.6"
            y1="4.2"
            x2="52.4"
            y2="4.2"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.95 : 0.78}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="40.2"
            y1="10.2"
            x2="46.2"
            y2="10.2"
            stroke={pal.specular}
            strokeOpacity={isWhite ? 0.9 : 0.68}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
