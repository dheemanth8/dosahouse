import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Ambient3DField } from '../components/Ambient3DField';
import { SmartCardVisual } from '../components/SmartCardVisual';
import {
  SITE_SETTINGS,
  SMART_CARD_WALLET_TIERS,
  computeWalletCashback,
} from '../data/siteData';
import { animateNumber } from '../hooks/useMotion';
import { formatDateShort, inr } from '../lib/format';
import {
  STORAGE_MODE,
  creditLocalWalletCashback,
  lookupMemberByMobile,
  redeemLocalWallet,
} from '../lib/store';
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

  // Local preview billing simulator state
  const [billInput, setBillInput] = useState('1200');
  const [redeemInput, setRedeemInput] = useState('');
  const [simMsg, setSimMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const balanceRef = useRef<HTMLDivElement>(null);
  const earnedRef = useRef<HTMLDivElement>(null);
  const visitsRef = useRef<HTMLDivElement>(null);

  const walletBalance = Number(member?.wallet_balance || 0);
  const totalEarned = Number(member?.total_cashback_earned || 0);
  const history = member?.wallet_history || [];
  const preview = computeWalletCashback(Number(billInput || 0));

  useEffect(() => {
    if (!member) return;
    if (balanceRef.current) {
      animateNumber(balanceRef.current, walletBalance, { prefix: '₹', decimals: 2, duration: 550 });
    }
    if (earnedRef.current) {
      animateNumber(earnedRef.current, totalEarned, { prefix: '₹', decimals: 2, duration: 600 });
    }
    if (visitsRef.current) {
      animateNumber(visitsRef.current, member.total_visits, { decimals: 0, duration: 500 });
    }
  }, [member, walletBalance, totalEarned]);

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

  const handleCreditDemo = (e: FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setSimMsg(null);
    try {
      const amt = Number(billInput);
      const { pct, credit } = computeWalletCashback(amt);
      const updated = creditLocalWalletCashback(
        member.rdh_code,
        amt,
        `Full bill ${inr(amt, 2)} paid (${pct}% wallet cashback)`,
      );
      onMemberLoaded(updated);
      setSimMsg({
        kind: 'success',
        text: `${inr(credit, 2)} (${pct}%) added to your Wallet for a ${inr(amt, 2)} bill.`,
      });
    } catch (err) {
      setSimMsg({ kind: 'error', text: err instanceof Error ? err.message : 'Unable to credit wallet.' });
    }
  };

  const handleRedeemDemo = (e: FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setSimMsg(null);
    try {
      const amt = Number(redeemInput);
      const updated = redeemLocalWallet(member.rdh_code, amt, 'Redeemed on dining bill');
      onMemberLoaded(updated);
      setRedeemInput('');
      setSimMsg({
        kind: 'success',
        text: `Redeemed ${inr(amt, 2)} from Wallet balance.`,
      });
    } catch (err) {
      setSimMsg({ kind: 'error', text: err instanceof Error ? err.message : 'Unable to redeem.' });
    }
  };

  return (
    <div className="page-view">
      <section className="smartcard-hero">
        <Ambient3DField density={54} />
        <div className="container smartcard-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
              <span className="eyebrow eyebrow--turmeric">Digital Smart Card Wallet</span>
              <span className={`mode-pill ${STORAGE_MODE !== 'local' ? 'mode-pill--api' : ''}`}>
                {STORAGE_MODE === 'supabase'
                  ? 'Supabase Cloud Wallet'
                  : STORAGE_MODE === 'api'
                    ? 'Live Cloud Sync'
                    : 'Local Preview Storage'}
              </span>
            </div>

            <h1 className="smartcard-anton-title">
              {member ? (
                <>
                  Welcome,
                  <br />
                  <span>{member.full_name.split(' ')[0]}.</span>
                </>
              ) : (
                <>
                  Smart
                  <br />
                  <span>Wallet.</span>
                </>
              )}
            </h1>

            <p className="lead-copy" style={{ color: 'rgba(253,248,238,0.84)', marginTop: '1.15rem', maxWidth: '46ch' }}>
              Every visit earns real rewards. Get{' '}
              <strong style={{ color: 'var(--turmeric)' }}>5% back</strong> on bills below ₹1,000 and{' '}
              <strong style={{ color: 'var(--turmeric)' }}>10% back</strong> on ₹1,000 or more —
              saved straight to your Raja’s Wallet for your next meal.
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
                {checking ? 'Checking…' : 'Open Wallet'}
              </button>
            </form>
            {error && <div style={{ marginTop: '0.65rem', color: '#fca5a5', fontSize: '0.86rem' }}>{error}</div>}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.5rem' }}>
              <button type="button" className="btn btn--outline-light" onClick={() => onOpenRegister('web')}>
                {member ? 'Register New Wallet' : 'New Here? Get Free Smart Wallet'}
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
            <div className="pc-tier-note" role="note" aria-label="Smart Card wallet cashback tiers">
              {SMART_CARD_WALLET_TIERS.map((tier) => (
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
          {/* How Reliance-style Cashback Wallet works */}
          <div className="wallet-how-grid">
            <div className="wallet-how-step">
              <span className="tabular">01</span>
              <h3>Dine &amp; Pay Normally</h3>
              <p>Enjoy your tiffins and pay your regular bill at the counter.</p>
            </div>
            <div className="wallet-how-step">
              <span className="tabular">02</span>
              <h3>Earn Up to 10% Back</h3>
              <p>Get <strong>5% cashback</strong> below ₹1,000, or <strong>10%</strong> on bills of ₹1,000 and above.</p>
            </div>
            <div className="wallet-how-step">
              <span className="tabular">03</span>
              <h3>Redeem Next Visit</h3>
              <p>Share your RDH code anytime to use your saved wallet balance.</p>
            </div>
          </div>

          {member ? (
            <div className="wallet-dashboard">
              {/* 3 KPI Stat Cards */}
              <div className="wallet-kpi-grid">
                <div className="wallet-kpi wallet-kpi--primary">
                  <div className="wallet-kpi__label">Available Wallet Balance</div>
                  <div ref={balanceRef} className="wallet-kpi__val tabular" data-num-current="0">
                    {inr(walletBalance, 2)}
                  </div>
                  <div className="wallet-kpi__sub">Ready to redeem on future visits</div>
                </div>
                <div className="wallet-kpi">
                  <div className="wallet-kpi__label">Total Cashback Earned</div>
                  <div ref={earnedRef} className="wallet-kpi__val tabular" data-num-current="0">
                    {inr(totalEarned, 2)}
                  </div>
                  <div className="wallet-kpi__sub">Lifetime rewards credited</div>
                </div>
                <div className="wallet-kpi">
                  <div className="wallet-kpi__label">Total Restaurant Visits</div>
                  <div ref={visitsRef} className="wallet-kpi__val tabular" data-num-current="0">
                    {member.total_visits}
                  </div>
                  <div className="wallet-kpi__sub">Recorded at Raja’s Dosa House</div>
                </div>
              </div>

              {/* Local preview interactive billing simulator (hidden in live Supabase mode) */}
              {STORAGE_MODE === 'local' && (
                <div className="wallet-sim-panel">
                  <div className="wallet-sim-head">
                    <div>
                      <div className="eyebrow">Preview Mode · Local Test Only</div>
                      <h3>Try Adding Cashback to Wallet</h3>
                    </div>
                    <span className="wallet-sim-badge">
                      {preview.pct}% Cashback → +{inr(preview.credit, 2)} added to Wallet
                    </span>
                  </div>

                  {simMsg && (
                    <div className={simMsg.kind === 'success' ? 'form-success' : 'form-error'}>
                      {simMsg.text}
                    </div>
                  )}

                  <div className="wallet-sim-forms">
                    <form onSubmit={handleCreditDemo} className="wallet-sim-form">
                      <label htmlFor="sim-bill">Customer Bill Amount (₹)</label>
                      <div className="wallet-sim-row">
                        <input
                          id="sim-bill"
                          type="number"
                          min="1"
                          step="1"
                          required
                          value={billInput}
                          onChange={(e) => setBillInput(e.target.value)}
                          placeholder="e.g. 500 or 1200"
                        />
                        <button type="submit" className="btn btn--turmeric btn--sm">
                          + Credit {preview.pct}%
                        </button>
                      </div>
                    </form>

                    <form onSubmit={handleRedeemDemo} className="wallet-sim-form">
                      <label htmlFor="sim-redeem">Redeem From Wallet (₹)</label>
                      <div className="wallet-sim-row">
                        <input
                          id="sim-redeem"
                          type="number"
                          min="1"
                          step="0.01"
                          max={walletBalance || undefined}
                          required
                          value={redeemInput}
                          onChange={(e) => setRedeemInput(e.target.value)}
                          placeholder={`Max ${walletBalance.toFixed(2)}`}
                        />
                        <button
                          type="submit"
                          className="btn btn--maroon btn--sm"
                          disabled={walletBalance <= 0}
                        >
                          Redeem
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Wallet Passbook / Transaction Ledger */}
              <div className="wallet-passbook">
                <div className="wallet-passbook__head">
                  <h3>Wallet Passbook</h3>
                  <span className="eyebrow">
                    {history.length} {history.length === 1 ? 'entry' : 'entries'}
                  </span>
                </div>

                {history.length === 0 ? (
                  <p className="wallet-passbook__empty">
                    Your passbook is empty for now. Share your code{' '}
                    <strong>{member.rdh_code}</strong> at billing to start earning rewards on every
                    visit.
                  </p>
                ) : (
                  <div className="wallet-ledger">
                    {history.map((tx) => {
                      const isCredit = tx.txn_type === 'cashback_credit';
                      return (
                        <div className="wallet-ledger-row" key={tx.id}>
                          <div>
                            <div className="wallet-ledger-title">
                              {isCredit ? 'Cashback Credited' : 'Wallet Redeemed'}
                              {isCredit && tx.cashback_pct > 0 && (
                                <span className="wallet-pct-pill">{tx.cashback_pct}%</span>
                              )}
                            </div>
                            <div className="wallet-ledger-meta">
                              {formatDateShort(tx.created_at)}
                              {isCredit && tx.bill_amount > 0
                                ? ` · Full Bill ${inr(tx.bill_amount, 2)}`
                                : tx.note
                                  ? ` · ${tx.note}`
                                  : ''}
                            </div>
                          </div>
                          <div className="wallet-ledger-amt">
                            <strong className={isCredit ? 'is-credit tabular' : 'is-redeem tabular'}>
                              {isCredit ? '+' : '−'}
                              {inr(tx.amount, 2)}
                            </strong>
                            <span className="tabular">Bal {inr(tx.balance_after, 2)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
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
              <div className="eyebrow eyebrow--gold">Instant Wallet Lookup</div>
              <h2 className="display-md" style={{ margin: '0.65rem 0 0.9rem' }}>
                Check your wallet in seconds.
              </h2>
              <p className="lead-copy">
                Enter your registered mobile number above to view your wallet balance, total
                rewards earned, and recent visits.
              </p>
              {STORAGE_MODE === 'local' && (
                <p style={{ marginTop: '1.25rem', fontSize: '0.84rem', color: 'var(--muted)' }}>
                  Running in browser preview mode with sample wallet testing enabled. Connect
                  Supabase in <code>.env</code> to sync real customer wallets.
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
