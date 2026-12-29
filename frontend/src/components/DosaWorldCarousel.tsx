import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FloatingIngredient } from './FloatingIngredients';

export interface DishWorld {
  id: string;
  idx: string;
  bigWord: string;
  headline: string;
  desc: string;
  price: string;
  image: string;
  cat: string;
  bg: string;
  accent: string;
  ingredients: string[];
}

export const DISH_WORLDS: DishWorld[] = [
  {
    id: 'ghee-roast',
    idx: '01',
    bigWord: 'GHEE ROAST',
    headline: 'Crispness in every bite.',
    desc: 'Naturally fermented batter seared golden on seasoned cast-iron with generous pure desi ghee and three house chutneys.',
    price: '₹90',
    image: '/images/hero-dosa.jpg',
    cat: 'dosas',
    bg: 'radial-gradient(circle at 52% 48%, #c9461e 0%, #7d1f0d 52%, #290905 100%)',
    accent: '#F9C91C',
    ingredients: ['Pure Desi Ghee', 'Fermented Batter', 'House Chutneys'],
  },
  {
    id: 'pongal',
    idx: '02',
    bigWord: 'PONGAL',
    headline: 'Warmth poured in gold.',
    desc: 'Slow-simmered rice and moong dal crowned with pooling ghee, toasted whole cashews, cracked pepper, and curry leaves.',
    price: '₹70',
    image: '/images/ghee-pongal.jpg',
    cat: 'pongal',
    bg: 'radial-gradient(circle at 52% 48%, #b67610 0%, #613906 54%, #1f1103 100%)',
    accent: '#FFE066',
    ingredients: ['Desi Ghee Pool', 'Whole Cashews', 'Black Pepper'],
  },
  {
    id: 'podi-dosa',
    idx: '03',
    bigWord: 'PODI DOSA',
    headline: 'Fiery roasted perfection.',
    desc: 'Lacy golden crepe glazed with stone-ground terracotta Guntur chilli podi, crisp roasted cashews, and aromatic ghee.',
    price: '₹190',
    image: '/images/ghee-kaju-podi.jpg',
    cat: 'dosas',
    bg: 'radial-gradient(circle at 52% 48%, #9e1714 0%, #570a09 54%, #1c0304 100%)',
    accent: '#F9C91C',
    ingredients: ['Guntur Podi', 'Roasted Cashews', 'Cast-Iron Crisp'],
  },
  {
    id: 'idly-vada',
    idx: '04',
    bigWord: 'IDLY VADA',
    headline: 'Soft cloud meets crunch.',
    desc: 'Feather-soft steamed idlis paired with a crackling golden medu vada soaked generously in steaming amber drumstick sambar.',
    price: '₹80',
    image: '/images/sambar-idly-vada.jpg',
    cat: 'idly-vada',
    bg: 'radial-gradient(circle at 52% 48%, #6d3a1a 0%, #3a1d0d 56%, #140904 100%)',
    accent: '#F9C91C',
    ingredients: ['Drumstick Sambar', 'Steamed Idli', 'Crispy Vada'],
  },
  {
    id: 'pesarattu',
    idx: '05',
    bigWord: 'PESARATTU',
    headline: 'Fresh emerald heritage.',
    desc: 'Wholesome green moong crepe griddled crisp with roasted semolina, ginger, fresh onions, and spicy Allam chutney.',
    price: '₹100',
    image: '/images/ravva-pesarattu.jpg',
    cat: 'pesarattu',
    bg: 'radial-gradient(circle at 52% 48%, #1e623d 0%, #0e331f 56%, #05140c 100%)',
    accent: '#F9C91C',
    ingredients: ['Whole Green Moong', 'Roasted Ravva', 'Allam Chutney'],
  },
  {
    id: 'coffee',
    idx: '06',
    bigWord: 'COFFEE',
    headline: 'Velvet brass tradition.',
    desc: 'Slow-dripped chicory-blended South Indian decoction poured high into frothy farm milk inside gleaming davara tumblers.',
    price: '₹35',
    image: '/images/filter-coffee.jpg',
    cat: 'hot-drinks',
    bg: 'radial-gradient(circle at 52% 48%, #47281a 0%, #21120c 56%, #0c0604 100%)',
    accent: '#F9C91C',
    ingredients: ['Fresh Decoction', 'Frothy Milk', 'Brass Tumbler'],
  },
];

export function DosaWorldCarousel({
  activeIndex,
  onChangeIndex,
  onSelectCategory,
}: {
  activeIndex: number;
  onChangeIndex: (idx: number) => void;
  onSelectCategory: (cat: string) => void;
}) {
  const dragStartX = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const total = DISH_WORLDS.length;

  const world = DISH_WORLDS[activeIndex];
  const prevIdx = (activeIndex - 1 + total) % total;
  const nextIdx = (activeIndex + 1) % total;
  const prevWorld = DISH_WORLDS[prevIdx];
  const nextWorld = DISH_WORLDS[nextIdx];

  const step = (delta: number) => {
    onChangeIndex((activeIndex + delta + total) % total);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex]);

  // Mobile gyroscope 3D parallax so tilting your phone moves the dish world smoothly
  useEffect(() => {
    if (typeof window.DeviceOrientationEvent === 'undefined') return;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 22));
      const ny = Math.max(-1, Math.min(1, (e.beta - 38) / 22));
      setPointer({ x: nx, y: ny });
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, []);

  const finishDrag = () => {
    if (dragStartX.current !== null) {
      if (dragOffset < -42) step(1);
      else if (dragOffset > 42) step(-1);
    }
    dragStartX.current = null;
    setDragOffset(0);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    dragStartX.current = e.clientX;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setPointer({ x: nx, y: ny });
    if (dragStartX.current !== null) {
      setDragOffset(Math.max(-180, Math.min(180, e.clientX - dragStartX.current)));
    }
  };

  const onTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    const t = e.touches[0];
    if (t) dragStartX.current = t.clientX;
  };

  const onTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (!t) return;
    const nx = (t.clientX / window.innerWidth - 0.5) * 2;
    const ny = (t.clientY / window.innerHeight - 0.5) * 2;
    setPointer({ x: nx, y: ny });
    if (dragStartX.current !== null) {
      setDragOffset(Math.max(-180, Math.min(180, t.clientX - dragStartX.current)));
    }
  };

  return (
    <section
      className="world-hero"
      style={{ background: world.bg }}
      aria-label="Raja's Dosa House Signature Dish Worlds"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={finishDrag}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={finishDrag}
    >
      {/* Ambient spotlight glow behind center plate */}
      <div className="world-hero__spotlight" aria-hidden="true" />

      {/* Giant bold uppercase word BEHIND the 3-plate 3D turntable */}
      <div
        className="world-hero__bigword"
        key={world.id}
        style={{
          transform: `translate(-50%, 0) translate3d(${(pointer.x * -16).toFixed(1)}px, ${(pointer.y * -8).toFixed(1)}px, 0)`,
        }}
        aria-hidden="true"
      >
        {world.bigWord}
      </div>

      {/* Curved sleek 3D elliptical platter track */}
      <div className="world-hero__turntable" aria-hidden="true">
        <div className="world-hero__ring" />
      </div>

      {/* Floating decorative blurred spice & leaf cutouts */}
      <div className="world-hero__accents" aria-hidden="true">
        <div
          className="world-hero__accent world-hero__accent--tl"
          style={{ transform: `translate3d(${(pointer.x * 28).toFixed(1)}px, ${(pointer.y * 18).toFixed(1)}px, 0) rotate(-28deg)` }}
        >
          <FloatingIngredient id="wh-ch1" kind="chilli" src="/images/float-chilli.png" alt="" />
        </div>
        <div
          className="world-hero__accent world-hero__accent--br"
          style={{ transform: `translate3d(${(pointer.x * -24).toFixed(1)}px, ${(pointer.y * -16).toFixed(1)}px, 0) rotate(32deg)` }}
        >
          <FloatingIngredient id="wh-lf1" kind="leaf" src="/images/float-curry-leaf.png" alt="" />
        </div>
        <div
          className="world-hero__accent world-hero__accent--tr"
          style={{ transform: `translate3d(${(pointer.x * 20).toFixed(1)}px, ${(pointer.y * -14).toFixed(1)}px, 0) rotate(-18deg)` }}
        >
          <FloatingIngredient id="wh-cs1" kind="cashew" src="/images/float-cashew.png" alt="" />
        </div>
      </div>

      {/* 3-Plate 3D Rotating Carousel */}
      <div
        className="world-hero__plates"
        style={{ transform: `translate3d(${(dragOffset * 0.45).toFixed(1)}px, 0, 0)` }}
      >
        {/* LEFT SIDE PLATE */}
        <button
          type="button"
          className="world-plate world-plate--side world-plate--left"
          onClick={() => step(-1)}
          aria-label={`View previous dish: ${prevWorld.bigWord}`}
        >
          <div className="world-plate__disc">
            <img src={prevWorld.image} alt={prevWorld.bigWord} draggable={false} />
          </div>
          <span className="world-plate__tag">{prevWorld.bigWord}</span>
        </button>

        {/* CENTER HERO PLATE */}
        <div
          className="world-plate world-plate--center"
          key={`center-${world.id}`}
          style={{
            transform: `translate(-50%, -50%) perspective(1200px) rotateX(${(pointer.y * -6).toFixed(2)}deg) rotateY(${(pointer.x * 7).toFixed(2)}deg)`,
          }}
        >
          <div className="world-plate__rim">
            <div className="world-plate__disc world-plate__disc--main">
              <img src={world.image} alt={world.bigWord} draggable={false} />
            </div>
          </div>
        </div>

        {/* RIGHT SIDE PLATE */}
        <button
          type="button"
          className="world-plate world-plate--side world-plate--right"
          onClick={() => step(1)}
          aria-label={`View next dish: ${nextWorld.bigWord}`}
        >
          <div className="world-plate__disc">
            <img src={nextWorld.image} alt={nextWorld.bigWord} draggable={false} />
          </div>
          <span className="world-plate__tag">{nextWorld.bigWord}</span>
        </button>
      </div>

      {/* LEFT EDITORIAL COPY PANEL */}
      <div className="world-hero__copy" key={`copy-${world.id}`}>
        <div className="world-hero__eyebrow">
          <span className="tabular">{world.idx}</span> — Signature World
        </div>
        <h1 className="world-hero__headline">{world.headline}</h1>
        <p className="world-hero__desc">{world.desc}</p>
        <div className="world-hero__actions">
          <Link
            to="/menu"
            className="btn world-hero__btn-primary"
            onClick={() => onSelectCategory(world.cat)}
          >
            Explore Dish
          </Link>
          <Link to="/smart-card" className="btn btn--outline-light btn--sm">
            Wallet · 5–10%
          </Link>
        </div>
      </div>

      {/* RIGHT INGREDIENT CALLOUT LIST */}
      <ul className="world-hero__ingredients" aria-label="Key ingredients">
        {world.ingredients.map((ing) => (
          <li key={ing}>
            <span className="world-hero__dot" aria-hidden="true" />
            {ing}
          </li>
        ))}
      </ul>

      {/* BOTTOM CONTROLS BAR */}
      <div className="world-hero__footer">
        <div className="world-hero__drag-hint">
          <span className="world-hero__drag-pill" aria-hidden="true" />
          Drag to explore
        </div>

        <div className="world-hero__pager">
          <button
            type="button"
            className="world-hero__arrow"
            onClick={() => step(-1)}
            aria-label="Previous dish"
          >
            ‹
          </button>
          <span className="world-hero__counter tabular">
            {world.idx} / 0{total}
          </span>
          <div className="world-hero__dots" role="tablist" aria-label="Select dish world">
            {DISH_WORLDS.map((d, i) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={i === activeIndex}
                aria-label={`Show ${d.bigWord}`}
                className={`world-hero__pager-dot ${i === activeIndex ? 'is-active' : ''}`}
                onClick={() => onChangeIndex(i)}
              />
            ))}
          </div>
          <button
            type="button"
            className="world-hero__arrow"
            onClick={() => step(1)}
            aria-label="Next dish"
          >
            ›
          </button>
        </div>

        <div className="world-hero__scroll-lbl">Scroll ↓</div>
      </div>
    </section>
  );
}
