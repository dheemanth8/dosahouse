import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../hooks/useMotion';

export const INTRO_SESSION_KEY = 'rdh_luxury_intro_seen_v6';

function shouldPlayIntro(forceShow: boolean): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const replay = forceShow || params.get('intro') === '1';
  if (replay) return true;
  if (prefersReducedMotion()) return false;
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

export function IntroOverlay({
  forceShow = false,
  onDone,
}: {
  forceShow?: boolean;
  onDone?: () => void;
}) {
  const [visible, setVisible] = useState<boolean>(() => shouldPlayIntro(forceShow));
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [videoAvailable, setVideoAvailable] = useState(false);
  const leavingRef = useRef(false);
  const endTimerRef = useRef<number | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const triggerExit = () => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);
    document.body.classList.remove('no-scroll');
    if (endTimerRef.current !== null) window.clearTimeout(endTimerRef.current);
    endTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      setReady(false);
      setLeaving(false);
      leavingRef.current = false;
      onDoneRef.current?.();
    }, 950);
  };

  useEffect(() => {
    if (!visible) return;
    const params = new URLSearchParams(window.location.search);
    const replay = forceShow || params.get('intro') === '1';

    document.body.classList.add('no-scroll');
    if (!replay) {
      try {
        sessionStorage.setItem(INTRO_SESSION_KEY, '1');
      } catch {
        // ignore
      }
    }

    const tReady = window.setTimeout(() => setReady(true), 60);
    const tExit = window.setTimeout(() => {
      if (!videoAvailable) triggerExit();
    }, 2250);

    return () => {
      window.clearTimeout(tReady);
      window.clearTimeout(tExit);
      if (endTimerRef.current !== null) window.clearTimeout(endTimerRef.current);
      document.body.classList.remove('no-scroll');
    };
  }, [forceShow, visible, videoAvailable]);

  if (!visible) return null;

  return (
    <div
      className={`lux-intro ${ready ? 'is-ready' : ''} ${leaving ? 'is-leaving' : ''}`}
      role="presentation"
      aria-hidden={leaving}
    >
      {/* Optional drop-in Higgsfield 3D intro video (/videos/intro-character.mp4) */}
      <video
        className="lux-intro__video"
        src="/videos/intro-character.mp4"
        autoPlay
        muted
        playsInline
        onCanPlay={() => setVideoAvailable(true)}
        onEnded={triggerExit}
        onError={() => setVideoAvailable(false)}
        style={{ display: videoAvailable ? 'block' : 'none' }}
      />

      {!videoAvailable && (
        <>
          <div className="lux-intro__shutter lux-intro__shutter--top" aria-hidden="true" />
          <div className="lux-intro__shutter lux-intro__shutter--bottom" aria-hidden="true" />

          <div className="lux-intro__center">
            <div className="lux-intro__crest">
              <div className="lux-intro__photo-ring">
                <img src="/images/hero-dosa.jpg" alt="" />
              </div>
              <svg className="lux-intro__arc" viewBox="0 0 220 220" aria-hidden="true">
                <circle cx="110" cy="110" r="104" fill="none" stroke="rgba(212,175,55,0.28)" strokeWidth="1" />
                <circle className="lux-intro__arc-draw" cx="110" cy="110" r="104" fill="none" stroke="#F9C91C" strokeWidth="2.2" />
              </svg>
            </div>

            <div className="lux-intro__kicker">Est. 2023 &nbsp;·&nbsp; Allagadda &nbsp;·&nbsp; NH-40</div>
            <div className="lux-intro__brand">
              RAJA’S <span>DOSA HOUSE</span>
            </div>
            <div className="lux-intro__tagline">100% Pure Vegetarian South Indian Craft</div>

            <div className="lux-intro__meter" aria-hidden="true">
              <span />
            </div>
          </div>
        </>
      )}

      <button type="button" className="lux-intro__skip" onClick={triggerExit}>
        Skip →
      </button>
    </div>
  );
}
