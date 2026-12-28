import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { SmartCardVisual } from '../components/SmartCardVisual';
import { SITE_SETTINGS, SMART_CARD_DISCOUNT_TIERS } from '../data/siteData';
import { animateNumber } from '../hooks/useMotion';
import { STORAGE_MODE, lookupMemberByMobile } from '../lib/store';
import type { SmartCardMember } from '../types';

export function SmartCardPage({
  member,
  onMemberLoaded,
  onClearMember,
  onOpenRegister,
  onCheckNearby,
}: {
  member: SmartCardMember | null;
  onMemberLoaded: (m: SmartCardMember) => void;
  onClearMember: () => void;
  onOpenRegister: (source: string) => void;
  onCheckNearby: (force: boolean) => void;
}) {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const visitsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (member && visitsRef.current) {
      animateNumber(visitsRef.current, member.total_visits, { decimals: 0, duration: 550 });
    }
  }, [member]);

  const handleCheck = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setChecking(true);
    try {
      const found = await lookupMemberByMobile(mobile);
      onMemberLoaded(found);
      setMobile('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check card.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="page-view">
      <section className="smartcard-hero">
        <div className="container smartcard-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
              <span className="eyebrow eyebrow--turmeric">Digital Smart Card</span>
              <span className={`mode-pill ${STORAGE_MODE !== 'local' ? 'mode-pill--api' : ''}`}>
                {STORAGE_MODE === 'supabase'
                  ? 'Supabase Cloud Sync'
                  : STORAGE_MODE === 'api'
                    ? 'Live Cloud Sync'
                    : 'Local Preview Storage'}
              </span>
            </div>

            <h1 className="display-lg" style={{ color: 'var(--ivory)' }}>
              {member ? (
                <>
                  Welcome,
                  <br />
                  <span className="editorial-italic" style={{ color: 'var(--turmeric)' }}>
                    {member.full_name.split(' ')[0]}.
                  </span>
                </>
              ) : (
                <>
                  Check Your
                  <br />
                  <span className="editorial-italic" style={{ color: 'var(--turmeric)' }}>
                    Smart Card.
                  </span>
                </>
              )}
            </h1>

            <p className="lead-copy" style={{ color: 'rgba(253,248,238,0.78)', marginTop: '1.15rem', maxWidth: '44ch' }}>
              Enter your registered 10-digit mobile number to view your Raja’s Dosa House Smart Card
              and see how many times you have visited us.
            </p>

            <form className="lookup-inline-bar" onSubmit={handleCheck} style={{ maxWidth: '440px' }}>
              <label className="sr-only" htmlFor="sc-mobile-input">
                10-digit mobile number
              </label>
              <input
                id="sc-mobile-input"
                type="tel"
                inputMode="numeric"
                maxLength={14}
                placeholder="Enter 10-digit mobile number"
                required
                autoComplete="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
              <button type="submit" className="btn btn--turmeric" disabled={checking}>
                {checking ? 'Checking…' : 'Check Card'}
              </button>
            </form>
            {error && <div style={{ marginTop: '0.65rem', color: '#fca5a5', fontSize: '0.86rem' }}>{error}</div>}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.5rem' }}>
              <button type="button" className="btn btn--outline-light" onClick={() => onOpenRegister('web')}>
                {member ? 'Register New Card' : 'New Here? Get Free Smart Card'}
              </button>
              {member && (
                <button type="button" className="btn btn--outline-light" onClick={onClearMember}>
                  Check Another Number
                </button>
              )}
            </div>
          </div>

          <div>
            <SmartCardVisual member={member} entering />
            <div className="pc-tier-note" role="note" aria-label="Smart Card discount tiers">
              {SMART_CARD_DISCOUNT_TIERS.map((tier) => (
                <span key={tier.label}>
                  {tier.label}: <strong>{tier.discount}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          {member ? (
            <div
              style={{
                maxWidth: '440px',
                margin: '0 auto',
                textAlign: 'center',
                padding: '2.5rem 2rem',
                background: 'var(--white)',
                border: '1px solid var(--ivory-line)',
                borderTop: '3px solid var(--brass)',
              }}
            >
              <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>
                Total Restaurant Visits
              </div>
              <div
                ref={visitsRef}
                className="tabular"
                data-num-current="0"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(4rem,8vw,6rem)',
                  lineHeight: 1,
                  color: 'var(--obsidian)',
                }}
              >
                {member.total_visits}
              </div>
              <div
                style={{
                  marginTop: '0.85rem',
                  fontFamily: 'var(--font-editorial)',
                  fontStyle: 'italic',
                  fontSize: '1.3rem',
                  color: 'var(--muted)',
                }}
              >
                {member.total_visits === 1
                  ? '1 visit recorded at Raja’s Dosa House'
                  : `${member.total_visits} visits recorded at Raja’s Dosa House`}
              </div>
              <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem', justifyContent: 'center' }}>
                <button type="button" className="btn btn--turmeric btn--sm" onClick={() => onCheckNearby(true)}>
                  Enable {SITE_SETTINGS.geofence_radius_km} km Nearby Welcome
                </button>
                <a
                  href={SITE_SETTINGS.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--outline-dark btn--sm"
                >
                  Directions ↗
                </a>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: '580px', margin: '0 auto', textAlign: 'center' }}>
              <div className="eyebrow eyebrow--gold">Instant Lookup</div>
              <h2 className="display-md" style={{ margin: '0.65rem 0 0.9rem' }}>
                Enter your mobile number above.
              </h2>
              <p className="lead-copy">
                Your Smart Card and total restaurant visit count will appear right here. No password
                required.
              </p>
              {STORAGE_MODE === 'local' && (
                <p style={{ marginTop: '1.25rem', fontSize: '0.84rem', color: 'var(--muted)' }}>
                  Preview mode saves registrations in this browser’s <code>localStorage</code>. Add{' '}
                  <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
                  <code>.env</code> to activate Supabase cloud storage.
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
