import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { SMART_CARD_DISCOUNT_NOTE } from '../data/siteData';
import { StoreError, registerMember } from '../lib/store';
import type { SmartCardMember } from '../types';

export function RegisterModal({
  open,
  source = 'web',
  onClose,
  onSuccess,
}: {
  open: boolean;
  source?: string;
  onClose: () => void;
  onSuccess: (member: SmartCardMember, alreadyExisted: boolean) => void;
}) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    document.body.classList.add('no-scroll');
    const t = window.setTimeout(() => nameRef.current?.focus(), 80);
    return () => {
      window.clearTimeout(t);
      document.body.classList.remove('no-scroll');
    };
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    setSubmitting(true);
    try {
      const member = await registerMember({ fullName, mobile, source });
      setFullName('');
      setMobile('');
      onSuccess(member, false);
    } catch (err) {
      if (err instanceof StoreError && err.code === 'already_registered' && err.member) {
        onSuccess(err.member, true);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to register right now.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-root is-open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reg-modal-title"
        data-lenis-prevent
      >
        <div className="modal-header-maroon">
          <div>
            <div className="eyebrow eyebrow--turmeric" style={{ marginBottom: '0.35rem' }}>
              Complimentary Membership
            </div>
            <h2
              id="reg-modal-title"
              style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 400, margin: 0 }}
            >
              Claim Your Smart Card
            </h2>
            <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'rgba(253,248,238,0.75)' }}>
              {SMART_CARD_DISCOUNT_NOTE} · Instant RDH-XXXX code
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close registration modal">
            ×
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="form-error">{error}</div>}
          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="reg-fullname">Full Name</label>
              <input
                ref={nameRef}
                id="reg-fullname"
                type="text"
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. Ananya Reddy"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reg-mobile">Mobile Number</label>
              <input
                id="reg-mobile"
                type="tel"
                required
                inputMode="numeric"
                maxLength={14}
                placeholder="10-digit Indian mobile number"
                autoComplete="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn--turmeric btn--lg" style={{ width: '100%', marginTop: '0.5rem' }} disabled={submitting}>
              {submitting ? 'Creating Card…' : 'Create My Smart Card'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
