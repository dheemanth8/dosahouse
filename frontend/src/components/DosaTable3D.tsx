import { DISH_WORLDS } from './DosaWorldCarousel';

/**
 * 3D perspective curved dining table showcasing all 6 signature dishes
 * (inspired by the oval tabletop shot in the reference video).
 * Clicking any plate smoothly selects that dish in the hero carousel above!
 */
export function DosaTable3D({
  activeIndex,
  onPickDish,
}: {
  activeIndex: number;
  onPickDish: (idx: number) => void;
}) {
  const positions = [
    { left: '22%', top: '34%', size: 0.92 },
    { left: '50%', top: '23%', size: 0.86 },
    { left: '78%', top: '34%', size: 0.92 },
    { left: '28%', top: '68%', size: 1.04 },
    { left: '56%', top: '76%', size: 1.08 },
    { left: '80%', top: '64%', size: 1.0 },
  ];

  return (
    <section className="dining-table-band" aria-label="Choose a dish from the royal dining table">
      <div className="container dining-table-head">
        <div className="eyebrow eyebrow--turmeric">02 · The Royal Tiffin Table</div>
        <h2 className="display-lg" style={{ color: '#fdf8ee', marginTop: '0.55rem' }}>
          Pick your <em>plate.</em>
        </h2>
        <p className="dining-table-sub">
          Tap any dish on the table to rotate the showcase world above straight to it.
        </p>
      </div>

      <div className="dining-table-scene">
        <div className="dining-table-surface">
          <div className="dining-table-slats" aria-hidden="true" />
          {DISH_WORLDS.map((d, i) => {
            const p = positions[i];
            const isActive = i === activeIndex;
            return (
              <button
                key={d.id}
                type="button"
                className={`table-plate-btn ${isActive ? 'is-active' : ''}`}
                style={{
                  left: p.left,
                  top: p.top,
                  transform: `translate(-50%, -50%) scale(${p.size})`,
                }}
                onClick={() => {
                  onPickDish(i);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label={`Showcase ${d.bigWord}`}
              >
                <div className="table-plate-btn__disc">
                  <img src={d.image} alt={d.bigWord} loading="lazy" />
                </div>
                <span className="table-plate-btn__name">{d.bigWord}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p
        style={{
          textAlign: 'center',
          fontSize: '0.72rem',
          color: 'rgba(253,248,238,0.54)',
          marginTop: '1.25rem',
          paddingInline: '1rem',
          letterSpacing: '0.04em',
        }}
      >
        *Images shown are AI-generated for representation purposes only.
      </p>
    </section>
  );
}
