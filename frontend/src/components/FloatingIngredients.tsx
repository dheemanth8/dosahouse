import { useState } from 'react';

export type IngredientKind = 'plate' | 'chilli' | 'leaf' | 'cashew';

export function ChilliSvg({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 180 120" className="story-hero__svg" aria-hidden="true">
      <defs>
        <linearGradient id={`ch-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF4124" />
          <stop offset="48%" stopColor="#C81010" />
          <stop offset="100%" stopColor="#6D0505" />
        </linearGradient>
        <linearGradient id={`st-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#52C457" />
          <stop offset="100%" stopColor="#1B5E20" />
        </linearGradient>
      </defs>
      <path
        d="M142 30 C154 20, 166 16, 173 20 C175 22, 166 32, 152 38"
        fill="none"
        stroke={`url(#st-${id})`}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M134 26 C144 26, 154 34, 150 45 C140 50, 128 42, 124 34 Z"
        fill={`url(#st-${id})`}
      />
      <path
        d="M134 34 C112 28, 72 40, 42 74 C28 90, 14 102, 12 108 C16 112, 34 104, 58 88 C94 64, 126 56, 146 44 C150 38, 142 34, 134 34 Z"
        fill={`url(#ch-${id})`}
      />
      <path
        d="M126 40 C98 40, 68 58, 42 82"
        fill="none"
        stroke="rgba(255,255,255,0.52)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <ellipse cx="104" cy="48" rx="6" ry="2.5" transform="rotate(-22 104 48)" fill="rgba(255,255,255,0.72)" />
    </svg>
  );
}

export function CurryLeafSvg({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 160 120" className="story-hero__svg" aria-hidden="true">
      <defs>
        <linearGradient id={`lf-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6DC44F" />
          <stop offset="55%" stopColor="#2E7D32" />
          <stop offset="100%" stopColor="#144519" />
        </linearGradient>
      </defs>
      <path d="M18 96 Q78 60 144 26" stroke="#2B5A20" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M40 80 C24 58, 34 34, 56 36 C60 54, 54 72, 40 80 Z" fill={`url(#lf-${id})`} />
      <path d="M74 62 C58 38, 70 16, 94 20 C98 40, 90 56, 74 62 Z" fill={`url(#lf-${id})`} />
      <path d="M108 44 C98 22, 114 8, 134 14 C136 30, 124 40, 108 44 Z" fill={`url(#lf-${id})`} />
      <path d="M56 76 C76 92, 100 84, 98 62 C82 58, 66 64, 56 76 Z" fill={`url(#lf-${id})`} />
      <path d="M90 56 C108 72, 130 66, 128 46 C112 42, 98 46, 90 56 Z" fill={`url(#lf-${id})`} />
      <path d="M46 66 Q48 52 52 42 M80 50 Q84 36 88 26" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function CashewSvg({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 110 100" className="story-hero__svg" aria-hidden="true">
      <defs>
        <radialGradient id={`cs-${id}`} cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FFE8AD" />
          <stop offset="52%" stopColor="#E6AE4C" />
          <stop offset="88%" stopColor="#B86B19" />
          <stop offset="100%" stopColor="#7C3F0D" />
        </radialGradient>
      </defs>
      <path
        d="M36 16 C64 8, 92 26, 92 54 C92 78, 72 90, 56 84 C44 80, 46 66, 54 58 C60 52, 58 40, 46 42 C34 44, 24 54, 18 46 C10 34, 18 22, 36 16 Z"
        fill={`url(#cs-${id})`}
      />
      <ellipse cx="48" cy="24" rx="14" ry="5" transform="rotate(-14 48 24)" fill="rgba(255,255,255,0.52)" />
      <ellipse cx="78" cy="52" rx="6" ry="12" transform="rotate(10 78 52)" fill="rgba(130,58,10,0.34)" />
    </svg>
  );
}

export function FloatingIngredient({
  id,
  kind,
  src,
  alt,
  centerStyle = false,
}: {
  id: string;
  kind: IngredientKind;
  src: string;
  alt: string;
  centerStyle?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (kind === 'plate') {
    return (
      <div className={`story-hero__medallion ${centerStyle ? 'is-center' : ''}`}>
        <img src={src} alt={alt} draggable={false} />
      </div>
    );
  }

  if (!imgFailed) {
    return (
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="story-hero__cutout"
        onError={() => setImgFailed(true)}
      />
    );
  }

  if (kind === 'chilli') return <ChilliSvg id={id} />;
  if (kind === 'leaf') return <CurryLeafSvg id={id} />;
  return <CashewSvg id={id} />;
}
