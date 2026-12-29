import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE_SETTINGS } from '../data/siteData';
import type { SmartCardMember } from '../types';
import { BrandLogo } from './Brand';

export function GeoPopup({
  member,
  distanceKm,
  onClose,
}: {
  member: SmartCardMember | null;
  distanceKm: number | null;
  onClose: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!member || distanceKm === null) return;
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [member, distanceKm]);

  if (!member || distanceKm === null) return null;

  const distLabel = distanceKm < 0.2 ? 'Right near you' : `${distanceKm.toFixed(1)} km away`;

  const dismiss = () => {
    setVisible(false);
    window.setTimeout(onClose, 280);
  };

  return (
    <aside
      id="rdh-geo-popup"
      className={`geo-popup ${visible ? 'is-visible' : ''}`}
      role="dialog"
      aria-label="Raja's Dosa House nearby welcome message"
    >
      <div className="geo-popup-head">
        <BrandLogo variant="card" />
        <button type="button" className="geo-popup-close" onClick={dismiss} aria-label="Dismiss popup">
          ×
        </button>
      </div>
      <div className="geo-popup-badge">
        {distLabel} · Within {SITE_SETTINGS.geofence_radius_km} km
      </div>
      <h3 className="geo-popup-title">Welcome nearby, {member.full_name.split(' ')[0]}!</h3>
      <p className="geo-popup-copy">
        Hot pure vegetarian dosas, ghee pongal &amp; filter coffee are waiting at Raja’s Dosa House.
        Pay your full bill with Smart Card <strong>{member.rdh_code}</strong> to earn{' '}
        <strong>5% Wallet Cashback</strong> (below ₹1,000) or <strong>10% Wallet Cashback</strong>{' '}
        (₹1,000+).
      </p>
      <p className="geo-popup-addr">{SITE_SETTINGS.address}</p>
      <div className="geo-popup-actions">
        <a
          href={SITE_SETTINGS.maps_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--turmeric btn--sm"
        >
          Get Directions ↗
        </a>
        <Link to="/smart-card" className="btn btn--outline-light btn--sm" onClick={dismiss}>
          My Smart Card
        </Link>
      </div>
    </aside>
  );
}
