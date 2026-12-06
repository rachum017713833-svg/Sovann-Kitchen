import { useState } from 'react';
import type { Language, MenuItem, VisualTheme } from '../data/menu';

interface DishVisualProps {
  item: MenuItem;
  lang: Language;
}

const THEME_STYLES: Record<
  VisualTheme,
  { bg: string; plate: string; accent: string; secondary: string; ink: string }
> = {
  curry: {
    bg: 'from-[#F2EEE4] to-[#E6DFCF]',
    plate: '#FDFBF7',
    accent: '#C98A1C',
    secondary: '#133C2E',
    ink: '#3F3524',
  },
  pepper: {
    bg: 'from-[#EFECE8] to-[#E2DDD6]',
    plate: '#FAF8F5',
    accent: '#3B2F2F',
    secondary: '#133C2E',
    ink: '#2E2623',
  },
  herbs: {
    bg: 'from-[#ECF2ED] to-[#DCE7DF]',
    plate: '#FBFDFB',
    accent: '#1F5C45',
    secondary: '#C98A1C',
    ink: '#173A2C',
  },
  chili: {
    bg: 'from-[#F4ECE7] to-[#E9DBD2]',
    plate: '#FCF9F6',
    accent: '#A63A24',
    secondary: '#26533E',
    ink: '#4A251D',
  },
  coffee: {
    bg: 'from-[#EFEAE4] to-[#E2D9CE]',
    plate: '#FBF9F6',
    accent: '#593A22',
    secondary: '#C98A1C',
    ink: '#3A2617',
  },
  pandan: {
    bg: 'from-[#E9F1EC] to-[#D8E7DE]',
    plate: '#F9FCF9',
    accent: '#1E5A42',
    secondary: '#9E7822',
    ink: '#133C2E',
  },
  mango: {
    bg: 'from-[#F6F1E4] to-[#ECE2C8]',
    plate: '#FEFDF9',
    accent: '#D4921A',
    secondary: '#133C2E',
    ink: '#4B3611',
  },
  custard: {
    bg: 'from-[#F2ECE3] to-[#E6DAC8]',
    plate: '#FCF9F4',
    accent: '#B57322',
    secondary: '#294F3B',
    ink: '#463218',
  },
};

function CulinaryArtwork({ item, lang }: DishVisualProps) {
  const palette = THEME_STYLES[item.visualTheme] || THEME_STYLES.herbs;

  return (
    <div
      className={`relative h-full w-full bg-gradient-to-br ${palette.bg} flex flex-col items-center justify-center p-5 select-none overflow-hidden`}
    >
      {/* Subtle architectural botanical backdrop */}
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full max-w-[260px] max-h-[195px]"
        aria-hidden="true"
      >
        {/* Minimal ceramic plate / coaster shadow */}
        <ellipse cx="160" cy="134" rx="76" ry="52" fill="rgba(24,26,24,0.06)" />

        {item.visualTheme === 'pandan' || item.visualTheme === 'coffee' ? (
          /* Tall fluted beverage glass motif */
          <g>
            <ellipse cx="160" cy="186" rx="46" ry="12" fill={palette.plate} stroke="rgba(24,26,24,0.08)" />
            <path
              d="M128 62 L192 62 L184 180 C184 186 136 186 136 180 Z"
              fill={palette.plate}
              stroke="rgba(24,26,24,0.14)"
              strokeWidth="1.5"
            />
            <path
              d="M132 88 L188 88 L182 176 C182 181 138 181 138 176 Z"
              fill={palette.accent}
              fillOpacity="0.82"
            />
            {/* Ice cubes & pandan/lemongrass stalk */}
            <rect
              x="142"
              y="96"
              width="16"
              height="16"
              rx="3"
              transform="rotate(-10 150 104)"
              fill="#FFFFFF"
              fillOpacity="0.45"
            />
            <rect
              x="162"
              y="102"
              width="15"
              height="15"
              rx="3"
              transform="rotate(14 169 109)"
              fill="#FFFFFF"
              fillOpacity="0.4"
            />
            <line
              x1="168"
              y1="168"
              x2="196"
              y2="42"
              stroke={palette.secondary}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M188 74 C205 60 218 68 210 84 C202 96 188 90 188 74 Z"
              fill={palette.accent}
              fillOpacity="0.7"
            />
            <circle cx="145" cy="78" r="10" fill={palette.secondary} fillOpacity="0.22" />
            <path
              d="M137 78 Q145 68 153 78"
              fill="none"
              stroke={palette.secondary}
              strokeWidth="1.5"
            />
          </g>
        ) : item.visualTheme === 'custard' ? (
          /* Steamed Pumpkin Custard (Sankhya Lapov) motif */
          <g>
            <ellipse cx="160" cy="128" rx="74" ry="48" fill={palette.plate} stroke="rgba(24,26,24,0.08)" />
            {/* Ribbed kabocha pumpkin shell */}
            <path
              d="M108 118 C108 154 212 154 212 118 C212 96 190 88 160 88 C130 88 108 96 108 118 Z"
              fill={palette.secondary}
            />
            {/* Golden custard center */}
            <ellipse cx="160" cy="108" rx="38" ry="18" fill={palette.accent} />
            <ellipse cx="160" cy="106" rx="28" ry="11" fill="#E8B968" fillOpacity="0.6" />
            {/* Subtle carving ribs */}
            <path d="M132 124 Q138 144 146 146" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
            <path d="M188 124 Q182 144 174 146" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
            <path d="M160 128 L160 148" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
            {/* Steam wisps */}
            <path d="M148 76 Q144 66 150 56" fill="none" stroke={palette.ink} strokeOpacity="0.22" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M168 72 Q164 62 170 52" fill="none" stroke={palette.ink} strokeOpacity="0.22" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ) : (
          /* Wok-fried Lemongrass Chicken & herbs ceramic bowl motif */
          <g>
            <ellipse cx="160" cy="126" rx="76" ry="50" fill={palette.plate} stroke="rgba(24,26,24,0.09)" strokeWidth="1.5" />
            <ellipse cx="160" cy="124" rx="58" ry="36" fill="rgba(24,26,24,0.04)" />
            {/* Savory glazed chicken medallions */}
            <ellipse cx="144" cy="118" rx="18" ry="12" fill={palette.accent} fillOpacity="0.88" />
            <ellipse cx="174" cy="114" rx="17" ry="11" fill={palette.accent} fillOpacity="0.78" />
            <ellipse cx="160" cy="134" rx="20" ry="12" fill={palette.accent} fillOpacity="0.92" />
            {/* Holy basil & lemongrass leaves */}
            <path d="M126 128 C114 114 128 98 140 112 C136 122 132 126 126 128 Z" fill={palette.secondary} />
            <path d="M186 130 C200 118 194 98 178 110 C180 120 182 126 186 130 Z" fill={palette.secondary} />
            <path d="M156 102 C152 88 168 84 168 100 Z" fill={palette.secondary} fillOpacity="0.85" />
            {/* Fine red chili rings & roasted peanut dots */}
            <circle cx="152" cy="124" r="3" fill="#E65A3E" />
            <circle cx="170" cy="128" r="2.8" fill="#E65A3E" />
            <circle cx="144" cy="134" r="2.4" fill="#E9C788" />
            <circle cx="165" cy="115" r="2.2" fill="#E9C788" />
            <circle cx="155" cy="138" r="2.2" fill="#E9C788" />
          </g>
        )}
      </svg>

      <span
        className="mt-1 text-xs font-medium tracking-wide text-center max-w-[90%] truncate"
        style={{ color: palette.ink, opacity: 0.72 }}
      >
        {lang === 'km' ? item.name.km : item.name.en}
      </span>
    </div>
  );
}

export function DishVisual({ item, lang }: DishVisualProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(item.image) && !imageFailed;

  if (!showImage) {
    return <CulinaryArtwork item={item} lang={lang} />;
  }

  return (
    <img
      src={item.image}
      alt={lang === 'km' ? `${item.name.km} — ${item.name.en}` : item.name.en}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setImageFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
    />
  );
}
