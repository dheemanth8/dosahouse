import { Link } from 'react-router-dom';

export function BrandLogo({
  variant = 'nav',
  onLight = false,
}: {
  variant?: 'nav' | 'hero' | 'card' | 'footer';
  onLight?: boolean;
}) {
  const dosaColor = onLight ? '#2A0D0D' : '#FDF8EE';
  const houseColor = onLight ? '#B88400' : '#F9C91C';
  const doorColor = onLight ? '#FDF8EE' : '#2A0D0D';
  const scriptColor = onLight ? '#3D1515' : '#FDF8EE';

  return (
    <span className={`rdh-logo rdh-logo--${variant}`} aria-label="Raja's Dosa House">
      <svg viewBox="0 0 430 108" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
        <text
          className="logo-raja"
          x="10"
          y="34"
          fill={scriptColor}
          fontFamily="'Dancing Script', Georgia, serif"
          fontWeight="700"
          fontStyle="italic"
          fontSize="38"
          letterSpacing="0.5"
          transform="rotate(-6 10 34)"
        >
          Raja’s
        </text>
        <text
          className="logo-dosa-letter"
          x="78"
          y="88"
          fill={dosaColor}
          fontFamily="'Plus Jakarta Sans', 'Arial Rounded MT Bold', sans-serif"
          fontWeight="800"
          fontSize="52"
          letterSpacing="-1"
        >
          D
        </text>
        <g className="logo-dosa-bowl" transform="translate(142 69)">
          <circle r="21" fill={dosaColor} />
          <circle r="14.5" fill="#E85D2A" />
          <circle cx="-4.8" cy="-2.2" r="2.1" fill="#FDF8EE" />
          <circle cx="4.8" cy="-2.2" r="2.1" fill="#FDF8EE" />
          <path d="M -6.2 4.2 Q 0 10.6 6.2 4.2" fill="none" stroke="#FDF8EE" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M -11 -10 A 14.5 14.5 0 0 1 2 -14" fill="none" stroke="#F9C91C" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        </g>
        <text
          className="logo-dosa-letter"
          x="167"
          y="88"
          fill={dosaColor}
          fontFamily="'Plus Jakarta Sans', 'Arial Rounded MT Bold', sans-serif"
          fontWeight="800"
          fontSize="52"
          letterSpacing="-1"
        >
          SA
        </text>
        <text
          className="logo-house-letter"
          x="249"
          y="88"
          fill={houseColor}
          fontFamily="'Plus Jakarta Sans', 'Arial Rounded MT Bold', sans-serif"
          fontWeight="800"
          fontSize="50"
          letterSpacing="-1"
        >
          H
        </text>
        <g className="logo-house-letter" transform="translate(310 69)">
          <path d="M -20 -11 L 0 -30 L 20 -11" fill="none" stroke={houseColor} strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round" />
          <circle r="18.5" fill={houseColor} />
          <circle r="9" fill={doorColor} />
          <path d="M -6 17 L -6 4 L 6 4 L 6 17" fill="none" stroke={doorColor} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="-3.2" y="9" width="6.4" height="9.5" fill={doorColor} rx="0.8" />
        </g>
        <text
          className="logo-house-letter"
          x="331"
          y="88"
          fill={houseColor}
          fontFamily="'Plus Jakarta Sans', 'Arial Rounded MT Bold', sans-serif"
          fontWeight="800"
          fontSize="50"
          letterSpacing="-1"
        >
          USE
        </text>
      </svg>
    </span>
  );
}

export function GableCrest({
  className = '',
  stroke = '#D4AF37',
  size,
}: {
  className?: string;
  stroke?: string;
  size?: number;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="100" cy="108" r="78" strokeOpacity="0.4" />
        <path d="M 38 106 L 100 32 L 162 106" />
        <path d="M 56 106 L 100 54 L 144 106" strokeOpacity="0.65" />
        <circle cx="100" cy="112" r="28" stroke="#E85D2A" strokeWidth="2" />
        <path d="M 52 140 L 148 140" strokeOpacity="0.85" />
        <path d="M 74 152 L 126 152" strokeOpacity="0.45" />
        <line x1="100" y1="14" x2="100" y2="26" />
        <line x1="100" y1="112" x2="100" y2="112.1" strokeWidth="5" />
      </g>
    </svg>
  );
}

export function OrganicFlower({
  className = '',
  stroke = '#D4AF37',
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g transform="translate(200 200)" stroke={stroke} strokeWidth="1.2">
        <circle r="184" strokeOpacity="0.35" />
        <circle r="146" strokeDasharray="3 10" strokeOpacity="0.5" />
        <circle r="106" strokeOpacity="0.32" />
        <path d="M -130 20 L 0 -138 L 130 20 Z" strokeOpacity="0.55" />
        <path d="M -130 -20 L 0 138 L 130 -20 Z" strokeOpacity="0.22" />
      </g>
    </svg>
  );
}

export function ArrowLink({
  to,
  label,
  onDark = false,
  onClick,
}: {
  to: string;
  label: string;
  onDark?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`rdh-link-arrow ${onDark ? 'rdh-link-arrow--dark' : ''}`}
    >
      <span className="rdh-link-text">{label}</span>
      <span className="rdh-link-glyph" aria-hidden="true">→</span>
    </Link>
  );
}

export function VegMark({
  onDark = false,
  label = '100% Pure Vegetarian',
}: {
  onDark?: boolean;
  label?: string;
}) {
  return (
    <span className={`veg-mark ${onDark ? 'veg-mark--on-dark' : ''}`}>
      <span className="veg-box" aria-hidden="true" />
      {label}
    </span>
  );
}
