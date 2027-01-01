import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, getDoc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { MotionConfig } from 'framer-motion';
import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Careers } from './components/Careers';
import { CeoMessage } from './components/CeoMessage';
import { Contact } from './components/Contact';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Packages } from './components/Packages';
import { PromoPopupModal, PromoTopBanner } from './components/PromoDisplay';
import { Services } from './components/Services';
import { auth, db } from './firebase';
import { isOfferExpired, useLiveClock } from './hooks/useCountdown';
import { DEFAULT_SITE_SETTINGS, sanitizeSiteSettings } from './lib/defaults';
import type { PromotionalOffer, SiteSettings } from './types';

const AdminPortal = lazy(() =>
  import('./components/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

const SETTINGS_CACHE_KEY = 'tolvexis_site_settings_cache_v1';

const MemoNavbar = memo(Navbar);
const MemoHero = memo(Hero);
const MemoServices = memo(Services);
const MemoCeoMessage = memo(CeoMessage);
const MemoCareers = memo(Careers);
const MemoContact = memo(Contact);
const MemoFooter = memo(Footer);
const MemoFloatingWhatsApp = memo(FloatingWhatsApp);

function readCachedSettings(): SiteSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_CACHE_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    return mergeSettings(JSON.parse(raw) as Partial<SiteSettings>);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

function writeCachedSettings(value: SiteSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(value));
  } catch {
    // ignore storage quota/privacy errors
  }
}

function mergeSettings(raw: Partial<SiteSettings> | undefined): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;
  return sanitizeSiteSettings({
    ...DEFAULT_SITE_SETTINGS,
    ...raw,
    socials: {
      instagram: { ...DEFAULT_SITE_SETTINGS.socials.instagram, ...raw.socials?.instagram },
      facebook: { ...DEFAULT_SITE_SETTINGS.socials.facebook, ...raw.socials?.facebook },
      linkedin: { ...DEFAULT_SITE_SETTINGS.socials.linkedin, ...raw.socials?.linkedin },
      x: { ...DEFAULT_SITE_SETTINGS.socials.x, ...raw.socials?.x },
      github: { ...DEFAULT_SITE_SETTINGS.socials.github, ...raw.socials?.github },
    },
    packages: {
      starter: { ...DEFAULT_SITE_SETTINGS.packages.starter, ...raw.packages?.starter },
      business: { ...DEFAULT_SITE_SETTINGS.packages.business, ...raw.packages?.business },
      enterprise: { ...DEFAULT_SITE_SETTINGS.packages.enterprise, ...raw.packages?.enterprise },
    },
  });
}

function isAdminRoute(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash;
  return path === '/admin' || hash === '#/admin';
}

export default function App() {
  const [settings, setSettings] = useState<SiteSettings>(() => readCachedSettings());
  const [user, setUser] = useState<User | null>(null);
  const [inAdminRoute, setInAdminRoute] = useState<boolean>(() => isAdminRoute());
  const [preselectedService, setPreselectedService] = useState('');

  // Live Promotional Offers state
  const [rawOffers, setRawOffers] = useState<PromotionalOffer[]>([]);
  const [dismissedBannerId, setDismissedBannerId] = useState<string | null>(() => {
    try {
      return window.sessionStorage.getItem('tolvexis_dismissed_banner');
    } catch {
      return null;
    }
  });
  const [popupOfferReady, setPopupOfferReady] = useState<string | null>(null);
  const [dismissedPopupId, setDismissedPopupId] = useState<string | null>(null);

  useEffect(() => {
    const syncRoute = () => setInAdminRoute(isAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPublicSettings() {
      try {
        const snap = await getDoc(doc(db, 'siteSettings', 'public'));
        if (active && snap.exists()) {
          const merged = mergeSettings(snap.data() as Partial<SiteSettings>);
          setSettings(merged);
          writeCachedSettings(merged);
        }
      } catch (err) {
        console.warn('Using default Tolvexis settings:', err);
      }
    }
    void loadPublicSettings();
    return () => {
      active = false;
    };
  }, []);

  // Listen in real time for active promotional offers on the public website
  useEffect(() => {
    if (inAdminRoute) return;
    const offersQuery = query(
      collection(db, 'promotionalOffers'),
      where('active', '==', true),
      limit(25)
    );
    const unsubscribe = onSnapshot(
      offersQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PromotionalOffer, 'id'>),
        }));
        // Sort newest updates first on the client to avoid composite index setup
        items.sort((a, b) => {
          const aMs = a.updatedAt?.toMillis?.() ?? 0;
          const bMs = b.updatedAt?.toMillis?.() ?? 0;
          return bMs - aMs;
        });
        setRawOffers(items);
      },
      (err) => {
        console.warn('Could not listen to promotional offers:', err);
      }
    );
    return unsubscribe;
  }, [inAdminRoute]);

  const hasTimedOffer = rawOffers.some((o) => o.active && Boolean(o.expiresAt));
  const nowMs = useLiveClock(!inAdminRoute && hasTimedOffer);

  const liveOffers = useMemo(
    () => rawOffers.filter((o) => o.active && !isOfferExpired(o.expiresAt, nowMs)),
    [rawOffers, nowMs]
  );

  const topBannerOffer = useMemo(() => {
    const candidate = liveOffers.find((o) => o.displayType === 'top_banner') || null;
    if (!candidate || candidate.id === dismissedBannerId) return null;
    return candidate;
  }, [liveOffers, dismissedBannerId]);

  const featuredOffers = useMemo(
    () => liveOffers.filter((o) => o.displayType === 'featured_card'),
    [liveOffers]
  );

  const activePopupCandidate = useMemo(
    () => liveOffers.find((o) => o.displayType === 'popup_modal') || null,
    [liveOffers]
  );

  // Trigger popup modal once per session for each offer
  useEffect(() => {
    if (inAdminRoute || !activePopupCandidate) {
      setPopupOfferReady(null);
      return;
    }
    const key = `tolvexis_promo_popup_${activePopupCandidate.id}`;
    try {
      if (window.sessionStorage.getItem(key) === 'seen') {
        return;
      }
    } catch {
      // sessionStorage unavailable
    }
    const timer = window.setTimeout(() => {
      setPopupOfferReady(activePopupCandidate.id);
      try {
        window.sessionStorage.setItem(key, 'seen');
      } catch {
        // sessionStorage unavailable
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [inAdminRoute, activePopupCandidate]);

  const popupOffer =
    activePopupCandidate &&
    popupOfferReady === activePopupCandidate.id &&
    dismissedPopupId !== activePopupCandidate.id
      ? activePopupCandidate
      : null;

  const handleSettingsSaved = useCallback((updated: SiteSettings) => {
    setSettings(updated);
    writeCachedSettings(updated);
  }, []);

  const handleDismissBanner = useCallback(() => {
    if (!topBannerOffer) return;
    setDismissedBannerId(topBannerOffer.id);
    try {
      window.sessionStorage.setItem('tolvexis_dismissed_banner', topBannerOffer.id);
    } catch {
      // ignore storage errors
    }
  }, [topBannerOffer]);

  const handleDismissPopup = useCallback(() => {
    if (!popupOffer) return;
    setDismissedPopupId(popupOffer.id);
    try {
      window.sessionStorage.setItem(`tolvexis_promo_popup_${popupOffer.id}`, 'seen');
    } catch {
      // ignore storage errors
    }
  }, [popupOffer]);

  const handleNavigateHome = useCallback(() => {
    if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
      window.history.pushState({}, '', '/');
    }
    if (window.location.hash === '#/admin') {
      window.history.pushState({}, '', window.location.pathname || '/');
    }
    setInAdminRoute(false);
    window.scrollTo({ top: 0 });
  }, []);

  const handleSelectService = useCallback((serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  if (inAdminRoute) {
    return (
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <Suspense
            fallback={
              <div className="min-h-screen bg-[#060A13] flex items-center justify-center text-sm text-slate-400">
                Loading Admin Portal...
              </div>
            }
          >
            <AdminPortal
              user={user}
              settings={settings}
              onSettingsSaved={handleSettingsSaved}
              onNavigateHome={handleNavigateHome}
            />
          </Suspense>
        </MotionConfig>
      </ErrorBoundary>
    );
  }

  const bannerOffset = topBannerOffer ? 44 : 0;

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div
          className="min-h-screen bg-[#060A13] text-slate-100 flex flex-col"
          style={bannerOffset ? { paddingTop: bannerOffset } : undefined}
        >
          <PromoTopBanner
            offer={topBannerOffer}
            settings={settings}
            nowMs={nowMs}
            onDismiss={handleDismissBanner}
          />
          <MemoNavbar brandName={settings.brandName} topOffset={bannerOffset} />

          <main className="flex-1">
            <MemoHero settings={settings} />
            <MemoServices onSelectService={handleSelectService} />
            <Packages
              settings={settings}
              featuredOffers={featuredOffers}
              activeOffers={liveOffers}
              nowMs={nowMs}
            />
            <MemoCeoMessage settings={settings} />
            <MemoCareers />
            <MemoContact settings={settings} preselectedService={preselectedService} />
          </main>

          <MemoFooter settings={settings} />
          <MemoFloatingWhatsApp settings={settings} />

          <PromoPopupModal
            offer={popupOffer}
            settings={settings}
            nowMs={nowMs}
            onDismiss={handleDismissPopup}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
