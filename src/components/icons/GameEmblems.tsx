import { useState } from 'react';
import type { GameId } from '../../types/games';
import iconSeega from '../../assets/images/icon_seega_3d_1798133136361.jpg';
import iconSafarjat from '../../assets/images/icon_safarjat_3d_1798133137718.jpg';
import iconKalbTafar from '../../assets/images/icon_kalb_tafar_3d_1798133137541.jpg';
import iconChess from '../../assets/images/icon_chess_3d_1798133140046.jpg';
import iconDama from '../../assets/images/icon_dama_3d_1798133138246.jpg';
import iconLudo from '../../assets/images/icon_ludo_3d_1798133141314.jpg';

export function BrandLogo({ size = 88 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_8px_24px_rgba(212,175,55,0.28)]"
    >
      <defs>
        <linearGradient id="goldMain" x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5DC84" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9A7618" />
        </linearGradient>
        <linearGradient id="emeraldCore" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16523B" />
          <stop offset="100%" stopColor="#082419" />
        </linearGradient>
      </defs>
      <path
        d="M60 6L76 22H98V44L114 60L98 76V98H76L60 114L44 98H22V76L6 60L22 44V22H44L60 6Z"
        fill="url(#emeraldCore)"
        stroke="url(#goldMain)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M60 15L72.5 27.5H92.5V47.5L105 60L92.5 72.5V92.5H72.5L60 105L47.5 92.5H27.5V72.5L15 60L27.5 47.5V27.5H47.5L60 15Z"
        stroke="url(#goldMain)"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="36" r="5" fill="url(#goldMain)" />
      <path d="M44 76H76V83H44V76Z" fill="url(#goldMain)" />
      <path d="M39 87H81C81 91 77 93 73 93H47C43 93 39 91 39 87Z" fill="url(#goldMain)" />
      <path d="M46 73L41 48L53 56L60 42L67 56L79 48L74 73H46Z" fill="url(#goldMain)" />
      <circle cx="60" cy="63" r="3.5" fill="#0A2E20" />
    </svg>
  );
}

const ICON_IMAGES: Partial<Record<GameId, { src: string; alt: string }>> = {
  seega: {
    src: iconSeega,
    alt: 'لعبة السيجة ثلاثية الأبعاد',
  },
  safarjat: {
    src: iconSafarjat,
    alt: 'لعبة صفرجت ثلاثية الأبعاد',
  },
  kalb_tafar: {
    src: iconKalbTafar,
    alt: 'لعبة كلب طفر ثلاثية الأبعاد',
  },
  chess: {
    src: iconChess,
    alt: 'لعبة الشطرنج ثلاثية الأبعاد',
  },
  dama: {
    src: iconDama,
    alt: 'لعبة الضامة ثلاثية الأبعاد',
  },
  ludo: {
    src: iconLudo,
    alt: 'لعبة الليدو ثلاثية الأبعاد',
  },
};

function Connect4Icon3D({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-label="لعبة أربعة في صف ثلاثية الأبعاد"
      className="h-full w-full"
    >
      <defs>
        <radialGradient id="c4Bg" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#144F38" />
          <stop offset="100%" stopColor="#051B12" />
        </radialGradient>
        <linearGradient id="c4Wood" x1="18" y1="24" x2="102" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7A4C29" />
          <stop offset="50%" stopColor="#4B2B15" />
          <stop offset="100%" stopColor="#2A1609" />
        </linearGradient>
        <linearGradient id="c4GoldRim" x1="16" y1="20" x2="104" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCE79D" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#856113" />
        </linearGradient>
        <radialGradient id="c4DiscGold" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF5CC" />
          <stop offset="40%" stopColor="#E6BE4E" />
          <stop offset="85%" stopColor="#9B7215" />
          <stop offset="100%" stopColor="#5D4208" />
        </radialGradient>
        <radialGradient id="c4DiscIvory" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#ECE1C7" />
          <stop offset="90%" stopColor="#A9997A" />
          <stop offset="100%" stopColor="#6D5E45" />
        </radialGradient>
        <radialGradient id="c4Hole" cx="50%" cy="65%" r="60%">
          <stop offset="0%" stopColor="#03110B" />
          <stop offset="100%" stopColor="#0A291D" />
        </radialGradient>
        <filter id="c4Shadow" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.55" />
        </filter>
      </defs>

      <rect width="120" height="120" fill="url(#c4Bg)" />

      {/* Subtle golden outer vignette ring */}
      <rect x="8" y="8" width="104" height="104" rx="22" stroke="url(#c4GoldRim)" strokeOpacity="0.32" strokeWidth="1.5" />

      {/* 3D Wooden Connect-4 Frame tilted slightly */}
      <g filter="url(#c4Shadow)" transform="translate(0 2)">
        {/* Stand legs */}
        <path d="M16 90L24 98H96L104 90H16Z" fill="#231207" stroke="url(#c4GoldRim)" strokeWidth="1.2" />
        {/* Side extrusion depth */}
        <rect x="17" y="30" width="88" height="62" rx="10" fill="#231207" />
        {/* Front carved wood plate */}
        <rect x="15" y="25" width="88" height="62" rx="10" fill="url(#c4Wood)" stroke="url(#c4GoldRim)" strokeWidth="2.8" />
        {/* Inner brass bevel */}
        <rect x="20" y="30" width="78" height="52" rx="6" fill="none" stroke="url(#c4GoldRim)" strokeOpacity="0.4" strokeWidth="1.1" />

        {/* 4x3 grid of glossy 3D discs & deep holes */}
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((col) => {
            const cx = 31 + col * 19;
            const cy = 40 + row * 16;
            const isWinGold =
              (row === 2 && col === 0) ||
              (row === 1 && col === 1) ||
              (row === 0 && col === 2);
            const isIvory =
              (row === 2 && col === 1) ||
              (row === 2 && col === 2) ||
              (row === 1 && col === 2);
            return (
              <g key={`${row}-${col}`}>
                <circle cx={cx} cy={cy} r="7.2" fill="url(#c4Hole)" stroke="#8B6824" strokeOpacity="0.55" strokeWidth="0.9" />
                {isWinGold && (
                  <circle cx={cx} cy={cy} r="6.4" fill="url(#c4DiscGold)" />
                )}
                {isIvory && (
                  <circle cx={cx} cy={cy} r="6.4" fill="url(#c4DiscIvory)" />
                )}
              </g>
            );
          }),
        )}

        {/* Gleaming 4th winning disc hovering above column 4 */}
        <circle cx="88" cy="18" r="8" fill="url(#c4DiscGold)" stroke="#FFF3BF" strokeWidth="1" />
        <ellipse cx="85.2" cy="14.5" rx="2.8" ry="1.4" fill="#FFFFFF" fillOpacity="0.65" />
      </g>
    </svg>
  );
}

function HareegIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-label="لعبة الحريق">
      <rect width="120" height="120" rx="18" fill="#082419" />
      <rect x="25" y="25" width="47" height="66" rx="8" fill="#A51F32" stroke="#F5DC84" strokeWidth="3" transform="rotate(-12 25 25)" />
      <rect x="49" y="28" width="47" height="66" rx="8" fill="#F5EFE0" stroke="#D4AF37" strokeWidth="3" transform="rotate(9 49 28)" />
      <text x="72" y="72" textAnchor="middle" fill="#A51F32" fontSize="29" fontWeight="900">+4</text>
      <circle cx="61" cy="51" r="7" fill="#2563EB" />
      <circle cx="75" cy="48" r="7" fill="#EAB308" />
      <circle cx="62" cy="65" r="7" fill="#16A34A" />
    </svg>
  );
}

function BackgammonIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-label="لعبة الطاولة">
      <rect width="120" height="120" rx="18" fill="#082419" />
      <rect x="17" y="19" width="86" height="82" rx="9" fill="#6B3D20" stroke="#D4AF37" strokeWidth="3" />
      <rect x="57" y="24" width="6" height="72" fill="#29180E" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M${26 + i * 10} 28 L${34 + i * 10} 60 L${42 + i * 10} 28Z`} fill={i % 2 ? '#E8CA68' : '#1E5B42'} />
          <path d={`M${26 + i * 10} 92 L${34 + i * 10} 60 L${42 + i * 10} 92Z`} fill={i % 2 ? '#1E5B42' : '#E8CA68'} />
        </g>
      ))}
      <circle cx="42" cy="47" r="7" fill="#F5EFE0" stroke="#8A6A24" strokeWidth="2" />
      <circle cx="76" cy="73" r="7" fill="#171717" stroke="#E8CA68" strokeWidth="2" />
      <circle cx="83" cy="43" r="7" fill="#F5EFE0" stroke="#8A6A24" strokeWidth="2" />
    </svg>
  );
}

export function GameEmblem({ gameId, size = 64 }: { gameId: GameId; size?: number }) {
  const [imgError, setImgError] = useState(false);
  const imgData = ICON_IMAGES[gameId];

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-[#0A2E20] shadow-[0_8px_20px_rgba(0,0,0,0.42)]"
      style={{ width: size, height: size }}
    >
      {imgData && !imgError ? (
        <img
          src={imgData.src}
          alt={imgData.alt}
          referrerPolicy="no-referrer"
          loading="eager"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : gameId === 'hareeg' ? (
        <HareegIcon size={size} />
      ) : gameId === 'backgammon' ? (
        <BackgammonIcon size={size} />
      ) : (
        <Connect4Icon3D size={size} />
      )}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#F5DC84]/25"
        aria-hidden="true"
      />
    </div>
  );
}
