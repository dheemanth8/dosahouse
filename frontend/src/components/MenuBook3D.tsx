import { useMemo, useRef, useState } from 'react';
import { MENU_CATEGORIES, MENU_ITEMS, PARCEL_CHARGE } from '../data/siteData';
import { inr } from '../lib/format';
import type { MenuItem } from '../types';

interface BookSpread {
  id: string;
  chapterNum: string;
  title: string;
  description: string;
  image?: string;
  leftItems: MenuItem[];
  rightItems: MenuItem[];
}

function getCategoryPhoto(catId: string): string {
  switch (catId) {
    case 'pongal':
      return '/images/ghee-pongal.jpg';
    case 'idly-vada':
      return '/images/sambar-idly-vada.jpg';
    case 'dosas':
      return '/images/ghee-kaju-podi.jpg';
    case 'pesarattu':
      return '/images/ravva-pesarattu.jpg';
    case 'hot-drinks':
      return '/images/filter-coffee.jpg';
    case 'cool-drinks':
      return '/images/cool-drinks.jpg';
    case 'tiffin-specials':
      return '/images/mini-tiffin.jpg';
    default:
      return '/images/hero-dosa.jpg';
  }
}

function MenuEntryRow({ item }: { item: MenuItem }) {
  return (
    <div className="book-entry">
      <span className="book-entry__num tabular">
        {item.code_label || String(item.num).padStart(2, '0')}
      </span>
      <div className="book-entry__body">
        <div className="book-entry__name">{item.name}</div>
        {(item.timing !== 'all' || item.subtitle) && (
          <div className="book-entry__meta">
            {item.timing === 'morning' && <span className="book-tag book-tag--am">Morning</span>}
            {item.timing === 'evening' && <span className="book-tag book-tag--pm">Evening</span>}
            {item.subtitle && <span>{item.subtitle}</span>}
          </div>
        )}
      </div>
      <span className="book-entry__dots" aria-hidden="true" />
      <span className="book-entry__price tabular">{inr(item.price)}</span>
    </div>
  );
}

function LeftPageContent({ spread, pageNum, hasPrev }: { spread: BookSpread; pageNum: number; hasPrev: boolean }) {
  return (
    <>
      <div className="book-page__head">
        <span className="book-chapter-num tabular">Chapter {spread.chapterNum}</span>
        <span className="book-house-mark">Raja’s Dosa House</span>
      </div>
      <h2 className="book-title">{spread.title}</h2>
      <p className="book-desc">{spread.description}</p>
      {spread.image && (
        <div className="book-photo-frame">
          <img src={spread.image} alt={spread.title} loading="lazy" />
        </div>
      )}
      <div className="book-entries">
        {spread.leftItems.map((item) => (
          <MenuEntryRow key={item.num} item={item} />
        ))}
      </div>
      <div className="book-page__foot tabular">
        <span className="book-turn-hint">{hasPrev ? '← Tap left page for prev' : 'Cover Start'}</span>
        <span>P.{pageNum}</span>
      </div>
    </>
  );
}

function RightPageContent({ spread, pageNum, hasNext }: { spread: BookSpread; pageNum: number; hasNext: boolean }) {
  return (
    <>
      <div className="book-page__head">
        <span className="book-chapter-num">Allagadda · NH-40</span>
        <span className="book-house-mark">Wallet · 5–10% Cashback</span>
      </div>
      <div className="book-entries book-entries--right">
        {spread.rightItems.length > 0 ? (
          spread.rightItems.map((item) => <MenuEntryRow key={item.num} item={item} />)
        ) : (
          <div className="book-note-card">
            <strong>Freshly Prepared Daily</strong>
            <p>
              Served sizzling hot off seasoned iron tawas during morning (6:30–11:30 AM) and
              evening (4:30–9:30 PM) hours.
            </p>
          </div>
        )}
      </div>
      <div className="book-footer-tip">
        ₹{PARCEL_CHARGE}/- extra per parcel · Earn 5% back below ₹1,000 · 10% back on ₹1,000+
      </div>
      <div className="book-page__foot tabular">
        <span>P.{pageNum}</span>
        <span className="book-turn-hint">{hasNext ? 'Tap right page for next →' : 'End of Menu'}</span>
      </div>
    </>
  );
}

const TURN_MS = 680;

export function MenuBook3D({
  activeCategory,
  searchQuery,
  onCategoryChange,
}: {
  activeCategory: string;
  searchQuery: string;
  onCategoryChange: (cat: string) => void;
}) {
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('left');
  const [turn, setTurn] = useState<{ dir: 'next' | 'prev'; targetIdx: number } | null>(null);
  const [turnActive, setTurnActive] = useState(false);
  const timerRef = useRef<number | null>(null);

  const spreads = useMemo<BookSpread[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const cats = MENU_CATEGORIES.filter((c) => c.id !== 'all');

    if (q) {
      const hits = MENU_ITEMS.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.subtitle || '').toLowerCase().includes(q) ||
          String(i.num) === q,
      );
      const mid = Math.ceil(hits.length / 2);
      return [
        {
          id: 'search',
          chapterNum: '∞',
          title: `Search: “${searchQuery.trim()}”`,
          description: `${hits.length} matching ${hits.length === 1 ? 'dish' : 'dishes'} found in our menu book.`,
          image: hits[0]?.image,
          leftItems: hits.slice(0, mid),
          rightItems: hits.slice(mid),
        },
      ];
    }

    const list: BookSpread[] = [];
    let ch = 1;
    for (const c of cats) {
      const items = MENU_ITEMS.filter((i) => i.category === c.id);
      if (!items.length) continue;
      const chunkSize = 14;
      for (let start = 0; start < items.length; start += chunkSize) {
        const chunk = items.slice(start, start + chunkSize);
        const mid = Math.ceil(chunk.length / 2);
        list.push({
          id: `${c.id}-${start}`,
          chapterNum: String(ch).padStart(2, '0'),
          title: start === 0 ? c.label : `${c.label} (cont.)`,
          description: c.description,
          image: start === 0 ? getCategoryPhoto(c.id) : undefined,
          leftItems: chunk.slice(0, mid),
          rightItems: chunk.slice(mid),
        });
      }
      ch += 1;
    }
    return list;
  }, [searchQuery]);

  const effectiveIdx = useMemo(() => {
    if (searchQuery.trim() || activeCategory === 'all') {
      return Math.min(spreadIdx, Math.max(0, spreads.length - 1));
    }
    const found = spreads.findIndex((s) => s.id.startsWith(`${activeCategory}-`));
    return found >= 0 ? found : 0;
  }, [spreadIdx, spreads, activeCategory, searchQuery]);

  const current = spreads[effectiveIdx];
  const target = turn ? spreads[turn.targetIdx] : null;
  const hasPrev = effectiveIdx > 0;
  const hasNext = effectiveIdx < spreads.length - 1;

  const startTurn = (dir: 'next' | 'prev', explicitIdx?: number) => {
    if (turn) return;
    const targetIdx =
      explicitIdx !== undefined
        ? explicitIdx
        : dir === 'next'
          ? effectiveIdx + 1
          : effectiveIdx - 1;
    if (targetIdx < 0 || targetIdx >= spreads.length || targetIdx === effectiveIdx) return;

    setTurn({ dir, targetIdx });
    // Trigger 3D hinged rotation on next animation frame
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setTurnActive(true));
    });

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setSpreadIdx(targetIdx);
      setMobileSide('left');
      setTurn(null);
      setTurnActive(false);
    }, TURN_MS);
  };

  if (!current) {
    return <div className="book-empty">No menu chapters available.</div>;
  }

  return (
    <div className="menu-book-shell">
      {/* Category Bookmark Ribbons */}
      <div className="book-bookmarks" role="tablist" aria-label="Jump to menu chapter">
        {MENU_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
          const targetIdx = spreads.findIndex((s) => s.id.startsWith(`${cat.id}-`));
          const isActive = current.id.startsWith(`${cat.id}-`);
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`book-bookmark ${isActive ? 'is-active' : ''}`}
              onClick={() => {
                if (targetIdx >= 0) {
                  onCategoryChange('all');
                  if (targetIdx !== effectiveIdx) {
                    startTurn(targetIdx > effectiveIdx ? 'next' : 'prev', targetIdx);
                  }
                }
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* ================= DESKTOP 3D REAL HINGED BOOK ================= */}
      <div className="book-stage book-stage--desktop">
        <div className="real-book">
          {/* Base Left Page (revealed underneath when left page flips back) */}
          <div
            className={`real-book__page real-book__page--left ${hasPrev ? 'is-clickable' : ''}`}
            role={hasPrev ? 'button' : undefined}
            tabIndex={hasPrev ? 0 : undefined}
            aria-label={hasPrev ? 'Turn to previous page' : undefined}
            onClick={() => hasPrev && startTurn('prev')}
            onKeyDown={(e) => {
              if (hasPrev && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                startTurn('prev');
              }
            }}
          >
            <LeftPageContent
              spread={turn?.dir === 'prev' && target ? target : current}
              pageNum={(turn?.dir === 'prev' && target ? turn.targetIdx : effectiveIdx) * 2 + 1}
              hasPrev={turn?.dir === 'prev' && target ? turn.targetIdx > 0 : hasPrev}
            />
          </div>

          {/* Central Stitched Spine */}
          <div className="real-book__spine" aria-hidden="true" />

          {/* Base Right Page (revealed underneath when right page flips forward) */}
          <div
            className={`real-book__page real-book__page--right ${hasNext ? 'is-clickable' : ''}`}
            role={hasNext ? 'button' : undefined}
            tabIndex={hasNext ? 0 : undefined}
            aria-label={hasNext ? 'Turn to next page' : undefined}
            onClick={() => hasNext && startTurn('next')}
            onKeyDown={(e) => {
              if (hasNext && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                startTurn('next');
              }
            }}
          >
            <RightPageContent
              spread={turn?.dir === 'next' && target ? target : current}
              pageNum={(turn?.dir === 'next' && target ? turn.targetIdx : effectiveIdx) * 2 + 2}
              hasNext={turn?.dir === 'next' && target ? turn.targetIdx < spreads.length - 1 : hasNext}
            />
          </div>

          {/* REAL HINGED 3D TURNING LEAF — NEXT (Right page rotates left around spine) */}
          {turn?.dir === 'next' && target && (
            <div className={`real-book__leaf real-book__leaf--next ${turnActive ? 'is-turned' : ''}`}>
              <div className="real-book__leaf-face real-book__leaf-face--front">
                <RightPageContent spread={current} pageNum={effectiveIdx * 2 + 2} hasNext />
              </div>
              <div className="real-book__leaf-face real-book__leaf-face--back">
                <LeftPageContent spread={target} pageNum={turn.targetIdx * 2 + 1} hasPrev />
              </div>
            </div>
          )}

          {/* REAL HINGED 3D TURNING LEAF — PREV (Left page rotates right around spine) */}
          {turn?.dir === 'prev' && target && (
            <div className={`real-book__leaf real-book__leaf--prev ${turnActive ? 'is-turned' : ''}`}>
              <div className="real-book__leaf-face real-book__leaf-face--front">
                <LeftPageContent spread={current} pageNum={effectiveIdx * 2 + 1} hasPrev />
              </div>
              <div className="real-book__leaf-face real-book__leaf-face--back">
                <RightPageContent spread={target} pageNum={turn.targetIdx * 2 + 2} hasNext />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= MOBILE FLEXIBLE SINGLE-PAGE BOOK ================= */}
      <div className="book-stage book-stage--mobile">
        <div
          className={`mobile-book-card ${turn ? `is-mobile-flip-${turn.dir}` : ''}`}
        >
          {mobileSide === 'left' ? (
            <LeftPageContent spread={current} pageNum={effectiveIdx * 2 + 1} hasPrev={hasPrev} />
          ) : (
            <RightPageContent spread={current} pageNum={effectiveIdx * 2 + 2} hasNext={hasNext} />
          )}

          {/* Invisible easy tap zones: tap left half = prev, tap right half = next */}
          <button
            type="button"
            className="mobile-book-tap mobile-book-tap--prev"
            aria-label="Previous page"
            onClick={() => {
              if (mobileSide === 'right') setMobileSide('left');
              else if (hasPrev) startTurn('prev');
            }}
          />
          <button
            type="button"
            className="mobile-book-tap mobile-book-tap--next"
            aria-label="Next page"
            onClick={() => {
              if (mobileSide === 'left' && current.rightItems.length > 0) setMobileSide('right');
              else if (hasNext) startTurn('next');
            }}
          />
        </div>

        <div className="mobile-book-bar">
          <button
            type="button"
            className="btn btn--outline-dark btn--sm"
            disabled={mobileSide === 'left' && !hasPrev}
            onClick={() => {
              if (mobileSide === 'right') setMobileSide('left');
              else startTurn('prev');
            }}
          >
            ← Prev
          </button>
          <span className="book-page-counter tabular">
            Page {effectiveIdx * 2 + (mobileSide === 'left' ? 1 : 2)} / {spreads.length * 2}
          </span>
          <button
            type="button"
            className="btn btn--maroon btn--sm"
            disabled={mobileSide === 'right' && !hasNext}
            onClick={() => {
              if (mobileSide === 'left' && current.rightItems.length > 0) setMobileSide('right');
              else startTurn('next');
            }}
          >
            Next →
          </button>
        </div>
      </div>

      {/* Desktop Controls Hint */}
      {spreads.length > 1 && (
        <div className="book-controls book-controls--desktop">
          <button
            type="button"
            className="btn btn--outline-dark btn--sm"
            disabled={!hasPrev || Boolean(turn)}
            onClick={() => startTurn('prev')}
          >
            ← Turn Left
          </button>
          <span className="book-page-counter tabular">
            Spread {effectiveIdx + 1} / {spreads.length} · Click either page to flip
          </span>
          <button
            type="button"
            className="btn btn--maroon btn--sm"
            disabled={!hasNext || Boolean(turn)}
            onClick={() => startTurn('next')}
          >
            Turn Right →
          </button>
        </div>
      )}
    </div>
  );
}
