import { useState } from 'react';
import { SITE_SETTINGS, SMART_CARD_DISCOUNT_TIERS } from '../data/siteData';
import { formatDateShort } from '../lib/format';
import type { SmartCardMember } from '../types';
import { BrandLogo, OrganicFlower, VegMark } from './Brand';

export function SmartCardVisual({
  member,
  entering = false,
  floating = true,
}: {
  member: SmartCardMember | null;
  entering?: boolean;
  floating?: boolean;
}) {
  const [flipped, setFlipped] = useState(false);

  const code = member ? member.rdh_code : 'RDH-XXXX';
  const name = member ? member.full_name : 'Your Name Here';
  const since = member ? `Since ${formatDateShort(member.created_at)}` : '5%–10% Off Every Visit';

  const toggleFlip = () => setFlipped((prev) => !prev);

  return (
    <div className="physical-card-wrap">
      <div
        className={`card-3d-tilt-shell ${flipped ? 'is-flipped' : ''} ${floating ? 'is-floating' : ''}`}
        data-tilt="12"
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={
          flipped
            ? "Raja's Dosa House Smart Card back showing discount tiers. Click or press Enter to flip to front."
            : "Raja's Dosa House Digital Smart Card front. Click or press Enter to flip for discount rules."
        }
        onClick={toggleFlip}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
          }
        }}
      >
        <div className="card-3d-flipper">
          {/* FRONT FACE */}
          <article className={`physical-card card-3d-front ${entering ? 'is-entering' : ''}`}>
            <div className="physical-card-shine" aria-hidden="true" />
            <OrganicFlower className="physical-card-pattern" stroke="#D4AF37" />

            <div className="pc-top">
              <div>
                <BrandLogo variant="card" />
                <div
                  style={{
                    marginTop: '0.3rem',
                    fontSize: '0.6rem',
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'rgba(253,248,238,0.62)',
                  }}
                >
                  Digital Smart Card
                </div>
              </div>
              <div className="pc-badge-10">5%–10% OFF</div>
            </div>

            <div className="pc-middle">
              <div className="pc-label">Membership ID</div>
              <div className="pc-code tabular">{code}</div>
              <div className="pc-discount-note">
                Below ₹1,000: <strong>5% OFF</strong> · Above ₹1,000: <strong>10% OFF</strong>
              </div>
            </div>

            <div className="pc-bottom">
              <div>
                <div className="pc-label">Member Name</div>
                <div className="pc-name">{name}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <VegMark onDark label="Pure Veg" />
                <div
                  style={{
                    fontSize: '0.62rem',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: 'rgba(253,248,238,0.65)',
                    marginTop: '0.25rem',
                  }}
                >
                  {since}
                </div>
              </div>
            </div>
          </article>

          {/* BACK FACE */}
          <div className="physical-card card-3d-back" aria-hidden={!flipped}>
            <div className="physical-card-shine" aria-hidden="true" />
            <div className="card-3d-magstrip" aria-hidden="true" />

            <div className="card-3d-back-body">
              <div className="card-3d-tier-grid">
                {SMART_CARD_DISCOUNT_TIERS.map((tier) => (
                  <div className="card-3d-tier-box" key={tier.label}>
                    <span>{tier.label}</span>
                    <strong>{tier.discount}</strong>
                  </div>
                ))}
              </div>

              <div className="card-3d-sig-strip">
                <span>{name}</span>
                <span className="tabular">{code}</span>
              </div>

              <div className="card-3d-back-foot">
                <span>{SITE_SETTINGS.hours_morning}</span>
                <span>NH-40 · Allagadda</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className={`card-3d-flip-hint ${flipped ? 'is-flipped' : ''}`}
        onClick={toggleFlip}
      >
        <span aria-hidden="true">↻</span>
        {flipped ? 'Show Front' : 'Flip Card 3D'}
      </button>
    </div>
  );
}
