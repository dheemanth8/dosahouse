import type { SmartCardMember } from '../types';
import { formatDateShort } from '../lib/format';
import { BrandLogo, OrganicFlower, VegMark } from './Brand';

export function SmartCardVisual({
  member,
  entering = false,
}: {
  member: SmartCardMember | null;
  entering?: boolean;
}) {
  const code = member ? member.rdh_code : 'RDH-XXXX';
  const name = member ? member.full_name : 'Your Name Here';
  const since = member ? `Since ${formatDateShort(member.created_at)}` : '5%–10% Off Every Visit';

  return (
    <div className="physical-card-wrap">
      <article
        className={`physical-card ${entering ? 'is-entering' : ''}`}
        data-tilt="7"
        aria-label="Raja's Dosa House Digital Smart Card"
      >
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
    </div>
  );
}
