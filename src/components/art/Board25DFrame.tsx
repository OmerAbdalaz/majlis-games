import type { ReactNode } from 'react';
import type { PieceTheme } from '../../types/games';

interface Board25DFrameProps {
  theme: PieceTheme;
  isTilted: boolean;
  /** Optional tilt preset ('chess' uses steeper 750px / 48deg pro table angle) */
  tiltVariant?: 'default' | 'chess';
  /** Optional custom wood frame color override (e.g. warm walnut for Chess) */
  frameColorOverride?: string;
  /** Optional bright gold trim override */
  goldTrimOverride?: string;
  /** Max sizing classes tailored to grid aspect ratio */
  className?: string;
  /** Inner frame padding classes */
  innerClassName?: string;
  children: ReactNode;
}

/**
 * Isometric 3D Table Frame:
 * - Tilted strongly at perspective: 900px; rotateX(38deg)
 * - Thick extruded wooden table slab/base underneath (true 3D front apron + lower plinth)
 * - Gleaming antique gold outer & inner bevel rims with brass corner studs
 * - Preserves 3D transform space (NO overflow-hidden clipping!) so counter-rotated upright pieces rise above the board!
 */
export function Board25DFrame({
  theme,
  isTilted,
  tiltVariant = 'default',
  frameColorOverride,
  goldTrimOverride,
  className = '',
  innerClassName = 'p-2.5 sm:p-3',
  children,
}: Board25DFrameProps) {
  const isChess = tiltVariant === 'chess';
  const frameColor = frameColorOverride ?? theme.boardFrame;
  const goldTrim = goldTrimOverride ?? '#DFB848';

  return (
    <div
      className={`relative flex w-full items-center justify-center ${
        isChess ? 'chess-stage-48' : 'board-25d-stage'
      } ${className}`}
    >
      {/* Deep grounding table pool shadow resting on the velvet floor */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute ${
          isChess ? '-bottom-9 h-20' : '-bottom-7 h-16'
        } inset-x-0 rounded-[100%] bg-black/75 blur-2xl transition-all duration-300 ${
          isTilted ? 'opacity-100 scale-x-105' : 'opacity-60 scale-x-95'
        }`}
      />

      {/* Isometric rotated wooden game table */}
      <div
        className={`relative w-full ${
          isTilted ? (isChess ? 'chess-tilt-48' : 'board-25d-tilt') : 'board-25d-flat'
        }`}
        style={{ transformStyle: isTilted ? 'preserve-3d' : 'flat' }}
      >
        {/* Lower extruded wooden pedestal block (gives unmistakable thick table slab height) */}
        {isTilted && (
          <>
            {/* Solid deep table bottom shadow plate */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1.5 inset-y-1.5 rounded-[24px]"
              style={{
                transform: isChess ? 'translateZ(-46px)' : 'translateZ(-36px)',
                background: '#090502',
                boxShadow: '0 28px 50px rgba(0,0,0,0.88)',
              }}
            />

            {/* Thick front wooden apron wall attached cleanly below the front edge (never overlaps rank-1 squares) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-full ${
                isChess ? 'h-[28px]' : 'h-[36px]'
              } origin-top rounded-b-[18px]`}
              style={{
                transform: 'translateZ(-1px) rotateX(-90deg)',
                background: `linear-gradient(180deg, color-mix(in srgb, ${frameColor} 76%, #8a562c 24%) 0%, color-mix(in srgb, ${frameColor} 78%, #221207 22%) 48%, #180c04 100%)`,
                borderTop: `2.5px solid ${goldTrim}`,
                borderBottom: `2px solid #8A6512`,
                borderLeft: `2px solid ${goldTrim}bb`,
                borderRight: `2px solid ${goldTrim}bb`,
                boxShadow: 'inset 0 4px 10px rgba(255,235,175,0.2), inset 0 -6px 12px rgba(0,0,0,0.68)',
              }}
            >
              {/* Wood grain & subtle horizontal brass molding line on the front slab */}
              <div
                className="h-full w-full opacity-25"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent 0px, transparent 10px, rgba(255,232,175,0.22) 11px, transparent 12px, transparent 26px, rgba(0,0,0,0.45) 27px)',
                }}
              />
              <div
                className="absolute inset-x-3 top-1/2 h-[2px] -translate-y-1/2 rounded-full opacity-75"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, ${goldTrim} 16%, #FFF2B8 50%, ${goldTrim} 84%, transparent 100%)`,
                }}
              />
            </div>

            {/* Stepped lower brass lip tucked under the front apron */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-1 -bottom-1 top-1 rounded-[24px]"
              style={{
                transform: 'translateZ(-18px)',
                background: `linear-gradient(180deg, #4f3117 0%, ${frameColor} 55%, #1a0f07 100%)`,
                boxShadow: `0 0 0 1.5px ${goldTrim}88`,
              }}
            />
          </>
        )}

        {/* Main gleaming top wooden frame & antique gold bevel border */}
        <div
          className={`relative rounded-[20px] sm:rounded-[24px] ${innerClassName}`}
          style={{
            transformStyle: isTilted ? 'preserve-3d' : 'flat',
            background: `linear-gradient(155deg, color-mix(in srgb, ${frameColor} 76%, #ffe6b8 24%) 0%, ${frameColor} 40%, color-mix(in srgb, ${frameColor} 64%, #000000 36%) 100%)`,
            boxShadow: `
              0 0 0 3px ${goldTrim},
              0 0 0 5.5px #221409,
              0 0 0 7px ${goldTrim}80,
              inset 0 2px 2px rgba(255,248,214,0.45),
              inset 0 -3px 8px rgba(0,0,0,0.58)
            `,
          }}
        >
          {/* Decorative wood grain overlay (does NOT clip preserve-3d children) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[24px] opacity-[0.16]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(93deg, transparent 0px, transparent 6px, rgba(255,235,190,0.22) 7px, transparent 8px, transparent 16px, rgba(0,0,0,0.34) 17px)',
            }}
          />

          {/* Four gleaming brass corner medallions */}
          <CornerStud pos="top-1.5 left-1.5" gold={goldTrim} />
          <CornerStud pos="top-1.5 right-1.5" gold={goldTrim} />
          <CornerStud pos="bottom-1.5 left-1.5" gold={goldTrim} />
          <CornerStud pos="bottom-1.5 right-1.5" gold={goldTrim} />

          {/* Recessed playing surface well — NO overflow-hidden so upright 3D pieces rise freely! */}
          <div
            className="relative rounded-[12px] sm:rounded-[14px]"
            style={{
              transformStyle: isTilted ? 'preserve-3d' : 'flat',
              boxShadow: `
                inset 0 4px 12px rgba(0,0,0,0.7),
                inset 0 0 0 2px ${goldTrim}aa,
                0 1px 0 rgba(255,244,200,0.28)
              `,
            }}
          >
            {children}

            {/* Soft warm studio sheen sitting flat ON the playing board (under upright pieces via z-0) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[12px] sm:rounded-[14px]"
              style={{
                background:
                  'linear-gradient(150deg, rgba(255,250,224,0.12) 0%, rgba(255,250,224,0.03) 34%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.12) 100%)',
                transform: 'translateZ(0.5px)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function CornerStud({ pos, gold }: { pos: string; gold: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute ${pos} z-20 h-2.5 w-2.5 rounded-full`}
      style={{
        background: `radial-gradient(circle at 32% 28%, #FFFBE0 0%, ${gold} 48%, #5B3E07 100%)`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.75), inset 0 0 0 0.6px rgba(255,250,220,0.6)',
      }}
    />
  );
}
