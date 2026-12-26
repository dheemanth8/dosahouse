import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../hooks/useMotion';

export const INTRO_SESSION_KEY = 'rdh_dawn_intro_seen_v3';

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
  const onDoneRef = useRef(onDone);
  const skipTimerRef = useRef<number | null>(null);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!visible) return;

    const params = new URLSearchParams(window.location.search);
    const replay = forceShow || params.get('intro') === '1';

    document.body.classList.add('no-scroll');

    const tReady = window.setTimeout(() => {
      setReady(true);
      if (!replay) {
        try {
          sessionStorage.setItem(INTRO_SESSION_KEY, '1');
        } catch {
          // ignore
        }
      }
    }, 60);

    const tLeave = window.setTimeout(() => {
      setLeaving(true);
      document.body.classList.remove('no-scroll');
    }, 2400);

    const tEnd = window.setTimeout(() => {
      setVisible(false);
      setReady(false);
      setLeaving(false);
      onDoneRef.current?.();
    }, 3650);

    return () => {
      window.clearTimeout(tReady);
      window.clearTimeout(tLeave);
      window.clearTimeout(tEnd);
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
        skipTimerRef.current = null;
      }
      document.body.classList.remove('no-scroll');
    };
  }, [forceShow, visible]);

  if (!visible) return null;

  const handleSkip = () => {
    if (leaving) return;
    setLeaving(true);
    document.body.classList.remove('no-scroll');
    if (skipTimerRef.current !== null) window.clearTimeout(skipTimerRef.current);
    skipTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      setReady(false);
      setLeaving(false);
      onDoneRef.current?.();
    }, 1220);
  };

  return (
    <div
      className={`dawn-intro ${ready ? 'is-ready' : ''} ${leaving ? 'is-leaving' : ''}`}
      role="presentation"
      aria-hidden={leaving}
    >
      <div className="dawn-intro__panel dawn-intro__panel--left" aria-hidden="true" />
      <div className="dawn-intro__panel dawn-intro__panel--right" aria-hidden="true" />
      <div className="dawn-intro__grain" aria-hidden="true" />
      <div className="dawn-intro__glow" aria-hidden="true" />

      <div className="dawn-intro__stage">
        <svg
          className="dawn-intro__arch"
          viewBox="0 0 400 460"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            className="dawn-intro__arch-outer"
            d="M 22 444 L 22 212 C 22 108 102 36 200 18 C 298 36 378 108 378 212 L 378 444 Z"
            stroke="#D4AF37"
            strokeWidth="1.2"
            strokeOpacity="0.82"
          />
          <path
            className="dawn-intro__arch-inner"
            d="M 38 430 L 38 214 C 38 124 110 58 200 40 C 290 58 362 124 362 214 L 362 430 Z"
            stroke="#F9C91C"
            strokeWidth="0.7"
            strokeOpacity="0.38"
          />
          <g className="dawn-intro__apex">
            <rect x="195" y="13" width="10" height="10" fill="#F9C91C" transform="rotate(45 200 18)" />
          </g>
        </svg>

        <span className="dawn-intro__mask">
          <span className="dawn-intro__overline" style={{ display: 'block' }}>
            Est. 2023 &nbsp;·&nbsp; Allagadda, NH-40
          </span>
        </span>

        <span className="dawn-intro__mask">
          <span className="dawn-intro__script" style={{ display: 'block' }}>
            Raja’s
          </span>
        </span>

        <span className="dawn-intro__mask">
          <span className="dawn-intro__title" style={{ display: 'block' }}>
            Dosa House
          </span>
        </span>

        <span className="dawn-intro__rule" aria-hidden="true" />

        <span className="dawn-intro__mask">
          <span className="dawn-intro__sub" style={{ display: 'block' }}>
            100% Pure Vegetarian Tiffins
          </span>
        </span>
      </div>

      <div className="dawn-intro__progress" aria-hidden="true">
        <span>Opening</span>
        <div className="dawn-intro__track">
          <div className="dawn-intro__bar" />
        </div>
        <span>06:30 AM</span>
      </div>

      <button type="button" className="dawn-intro__skip" onClick={handleSkip}>
        Skip →
      </button>
    </div>
  );
}
