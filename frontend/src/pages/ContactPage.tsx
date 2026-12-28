import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { SITE_SETTINGS } from '../data/siteData';
import { generateQrMatrix } from '../lib/qr';
import { submitContactMessage } from '../lib/store';

export function ContactPage({ onToast }: { onToast: (msg: string, kind: 'success' | 'error') => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  const qrUrl = `${window.location.origin}/qr`;
  const qr = useMemo(() => generateQrMatrix(qrUrl), [qrUrl]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSending(true);
    try {
      const msg = await submitContactMessage({ name, phone, message });
      setFeedback({ kind: 'success', text: msg });
      setName('');
      setPhone('');
      setMessage('');
      onToast('Message received by our team.', 'success');
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Unable to send message.';
      setFeedback({ kind: 'error', text });
      onToast(text, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-view">
      <section className="page-hero-editorial">
        <div className="container">
          <div className="eyebrow">Visit Us · NH-40 Corridor</div>
          <h1 className="display-xl" style={{ marginTop: '0.75rem' }}>
            VISIT <span className="editorial-italic">RAJA’S.</span>
          </h1>
          <p className="lead-copy" style={{ maxWidth: '50ch', marginTop: '1.25rem' }}>
            Indoor and outdoor seating along the Hyderabad–Tirupati pilgrimage highway in Allagadda.
            Come hungry early, or pause for evening tiffins.
          </p>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container contact-grid">
          <div data-reveal="">
            <dl className="info-list">
              <div>
                <dt>Address &amp; Directions</dt>
                <dd>
                  {SITE_SETTINGS.address}
                  <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
                    <a
                      href={SITE_SETTINGS.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--turmeric btn--sm"
                    >
                      Open in Google Maps ↗
                    </a>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.74rem', letterSpacing: '0.08em', color: 'var(--muted)' }}>
                      15.1171° N, 78.5085° E
                    </span>
                  </div>
                </dd>
              </div>
              <div>
                <dt>Morning Tiffins</dt>
                <dd>{SITE_SETTINGS.hours_morning}</dd>
              </div>
              <div>
                <dt>Evening Tiffins</dt>
                <dd>{SITE_SETTINGS.hours_evening}</dd>
              </div>
              <div>
                <dt>Dining &amp; Parcel</dt>
                <dd>
                  {SITE_SETTINGS.seating} · ₹{SITE_SETTINGS.parcel_charge} extra per parcel
                </dd>
              </div>
            </dl>

            <div style={{ marginTop: '2.5rem' }}>
              <div className="qr-frame">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox={`0 0 ${qr.total} ${qr.total}`}
                  width={170}
                  height={170}
                  role="img"
                  aria-label={`QR Code for ${qrUrl}`}
                >
                  <rect width={qr.total} height={qr.total} fill="#FFFFFF" />
                  <g fill="#2A0D0D">
                    {qr.modules.map(([x, y]) => (
                      <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
                    ))}
                  </g>
                </svg>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
                  Scan For Instant Smart Card
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>5%–10% OFF · {qrUrl}</div>
              </div>
            </div>
          </div>

          <div
            data-reveal=""
            data-delay="1"
            style={{
              background: 'var(--white)',
              border: '1px solid var(--ivory-line)',
              padding: 'clamp(1.75rem,3.5vw,2.75rem)',
            }}
          >
            <div className="eyebrow">Direct Inquiry</div>
            <h2 className="display-md" style={{ margin: '0.5rem 0 1.5rem' }}>
              Send a message.
            </h2>
            {feedback && (
              <div className={feedback.kind === 'success' ? 'form-success' : 'form-error'}>
                {feedback.text}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="c-name">Full Name</label>
                <input
                  id="c-name"
                  type="text"
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="c-phone">Mobile Number (optional)</label>
                <input
                  id="c-phone"
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="c-msg">Message</label>
                <textarea
                  id="c-msg"
                  rows={4}
                  required
                  placeholder="Group breakfast booking, feedback, or questions..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn--turmeric btn--lg" style={{ width: '100%' }} disabled={sending}>
                {sending ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
