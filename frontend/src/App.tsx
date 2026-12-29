import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { GeoPopup } from './components/GeoPopup';
import { Global3DBackground } from './components/Global3DBackground';
import { Header } from './components/Header';
import { IntroOverlay } from './components/IntroOverlay';
import { RegisterModal } from './components/RegisterModal';
import { ToastHost } from './components/ToastHost';
import { SITE_SETTINGS } from './data/siteData';
import { useViewMotion } from './hooks/useMotion';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import {
  clearGeoPopupSeen,
  hasSeenGeoPopupThisSession,
  haversineKm,
  markGeoPopupSeen,
} from './lib/geo';
import {
  clearSavedActiveCard,
  fetchMembersCount,
  getLocalMembersCount,
  getSavedActiveCard,
  saveActiveCardLocally,
} from './lib/store';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { SmartCardPage } from './pages/SmartCardPage';
import type { SmartCardMember, ToastItem } from './types';

function AppShell() {
  const { pathname, search } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const lenisRef = useSmoothScroll();

  const [menuCategory, setMenuCategory] = useState('all');
  const [menuQuery, setMenuQuery] = useState('');
  const [smartCardMember, setSmartCardMember] = useState<SmartCardMember | null>(() =>
    getSavedActiveCard(),
  );
  const [membersCount, setMembersCount] = useState(() => getLocalMembersCount());
  const [regModal, setRegModal] = useState<{ open: boolean; source: string }>({
    open: false,
    source: 'web',
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [geoDistance, setGeoDistance] = useState<number | null>(null);
  const [replayIntroKey, setReplayIntroKey] = useState(0);

  const pushToast = useCallback((message: string, kind: ToastItem['kind'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const checkProximity = useCallback(
    (force: boolean, activeMember: SmartCardMember | null = smartCardMember) => {
      if (!activeMember) return;
      if (!('geolocation' in navigator)) {
        if (force) pushToast('Location services are not supported in this browser.', 'error');
        return;
      }
      if (!force && hasSeenGeoPopupThisSession()) return;

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const dist = haversineKm(
            pos.coords.latitude,
            pos.coords.longitude,
            SITE_SETTINGS.latitude,
            SITE_SETTINGS.longitude,
          );
          if (dist <= SITE_SETTINGS.geofence_radius_km) {
            markGeoPopupSeen();
            setGeoDistance(dist);
          } else if (force) {
            pushToast(
              `You are ${dist.toFixed(1)} km away from Raja's Dosa House (welcome popup activates within ${SITE_SETTINGS.geofence_radius_km} km).`,
              'info',
            );
          }
        },
        (err) => {
          if (force) {
            const msg =
              err.code === 1
                ? `Please allow location access to enable the ${SITE_SETTINGS.geofence_radius_km} km nearby welcome alert.`
                : 'Unable to determine your location right now.';
            pushToast(msg, 'error');
          }
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
      );
    },
    [pushToast, smartCardMember],
  );

  useViewMotion(mainRef, `${pathname}-${smartCardMember?.rdh_code || 'none'}`);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (pathname === '/') {
      document.title = "Raja's Dosa House — Pure Vegetarian South Indian Editorial Experience";
    } else if (pathname === '/about') {
      document.title = "Our Story — Raja's Dosa House";
    } else if (pathname === '/menu') {
      document.title = "The Menu — Raja's Dosa House";
    } else if (pathname === '/smart-card' || pathname === '/qr') {
      document.title = "Smart Card — Raja's Dosa House";
    } else if (pathname === '/contact') {
      document.title = "Visit Us — Raja's Dosa House";
    }
  }, [pathname]);

  useEffect(() => {
    const params = new URLSearchParams(search);
    if (pathname === '/qr' || (pathname === '/smart-card' && params.get('register') === '1')) {
      const t = window.setTimeout(() => setRegModal({ open: true, source: 'qr' }), 180);
      return () => window.clearTimeout(t);
    }
  }, [pathname, search]);

  useEffect(() => {
    let active = true;
    fetchMembersCount().then((count) => {
      if (active) setMembersCount(count);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!smartCardMember) return;
    const t = window.setTimeout(() => checkProximity(false, smartCardMember), 1600);
    return () => window.clearTimeout(t);
  }, []);

  const handleMemberLoaded = (m: SmartCardMember) => {
    setSmartCardMember(m);
    saveActiveCardLocally(m);
    fetchMembersCount().then(setMembersCount);
    window.setTimeout(() => checkProximity(false, m), 500);
  };

  const handleClearMember = () => {
    clearSavedActiveCard();
    clearGeoPopupSeen();
    setSmartCardMember(null);
    setGeoDistance(null);
  };

  const handleRegisterSuccess = (member: SmartCardMember, alreadyExisted: boolean) => {
    setRegModal({ open: false, source: 'web' });
    handleMemberLoaded(member);
    pushToast(
      alreadyExisted
        ? `Found your existing card ${member.rdh_code}.`
        : `Welcome! Your Smart Card ${member.rdh_code} is ready.`,
      alreadyExisted ? 'info' : 'success',
    );
  };

  return (
    <>
      <Global3DBackground />
      <IntroOverlay
        key={replayIntroKey}
        forceShow={replayIntroKey > 0}
      />

      <Header />

      <main id="main-content" tabIndex={-1} ref={mainRef}>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                totalMembersCount={membersCount}
                onSelectCategory={(cat) => setMenuCategory(cat)}
              />
            }
          />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="/menu"
            element={
              <MenuPage
                activeCategory={menuCategory}
                searchQuery={menuQuery}
                onCategoryChange={setMenuCategory}
                onQueryChange={setMenuQuery}
              />
            }
          />
          <Route
            path="/smart-card"
            element={
              <SmartCardPage
                member={smartCardMember}
                onMemberLoaded={handleMemberLoaded}
                onClearMember={handleClearMember}
                onOpenRegister={(source) => setRegModal({ open: true, source })}
                onCheckNearby={(force) => checkProximity(force, smartCardMember)}
              />
            }
          />
          <Route
            path="/qr"
            element={
              <SmartCardPage
                member={smartCardMember}
                onMemberLoaded={handleMemberLoaded}
                onClearMember={handleClearMember}
                onOpenRegister={(source) => setRegModal({ open: true, source })}
                onCheckNearby={(force) => checkProximity(force, smartCardMember)}
              />
            }
          />
          <Route path="/contact" element={<ContactPage onToast={pushToast} />} />
          <Route path="/admin" element={<Navigate to="/" replace />} />
          <Route path="/cashier" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer
        onReplayIntro={() => {
          window.scrollTo({ top: 0, behavior: 'auto' });
          setReplayIntroKey((k) => k + 1);
        }}
      />

      <RegisterModal
        open={regModal.open}
        source={regModal.source}
        onClose={() => setRegModal((prev) => ({ ...prev, open: false }))}
        onSuccess={handleRegisterSuccess}
      />

      <GeoPopup
        member={geoDistance !== null ? smartCardMember : null}
        distanceKm={geoDistance}
        onClose={() => setGeoDistance(null)}
      />

      <ToastHost toasts={toasts} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
