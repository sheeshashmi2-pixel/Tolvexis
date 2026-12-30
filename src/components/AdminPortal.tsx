import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Inbox,
  LogOut,
  Mail,
  Save,
  Settings,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { buildWhatsAppUrl, sanitizeSiteSettings } from '../lib/defaults';
import {
  ADMIN_OWNER_EMAIL,
  type ApplicationStatus,
  type CareerApplication,
  type ContactInquiry,
  type InquiryStatus,
  type SiteSettings,
  type SocialKey,
} from '../types';
import { SOCIAL_META, SOCIAL_ORDER, SocialIcon, WhatsAppIcon } from './SocialIcons';
import { TolvexisLogo } from './TolvexisLogo';
import { OffersManager } from './OffersManager';

interface AdminPortalProps {
  user: User | null;
  settings: SiteSettings;
  onSettingsSaved: (updated: SiteSettings) => void;
  onNavigateHome: () => void;
}

type AdminTab = 'settings' | 'offers' | 'inquiries' | 'applications';

function formatTimestamp(ts?: { toDate: () => Date } | null): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

export function AdminPortal({
  user,
  settings,
  onSettingsSaved,
  onNavigateHome,
}: AdminPortalProps) {
  const [tab, setTab] = useState<AdminTab>('settings');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [applications, setApplications] = useState<CareerApplication[]>([]);
  const [loadingLists, setLoadingLists] = useState(false);
  const [listError, setListError] = useState('');

  const isAuthorized = Boolean(
    user &&
      user.emailVerified &&
      (user.email || '').toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase()
  );

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  // Update page title & prevent indexing for the private admin route
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Tolvexis — Private Admin';
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const createdMeta = !robotsMeta;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    const prevRobots = robotsMeta.content;
    robotsMeta.content = 'noindex, nofollow';

    return () => {
      document.title = prevTitle;
      if (createdMeta && robotsMeta) {
        robotsMeta.remove();
      } else if (robotsMeta) {
        robotsMeta.content = prevRobots;
      }
    };
  }, []);

  // Load submissions only when authenticated as the owner
  useEffect(() => {
    if (!isAuthorized || tab === 'settings' || tab === 'offers') return;

    let active = true;
    async function loadData() {
      setLoadingLists(true);
      setListError('');
      try {
        if (tab === 'inquiries') {
          const q = query(
            collection(db, 'contactInquiries'),
            orderBy('createdAt', 'desc'),
            limit(50)
          );
          const snap = await getDocs(q);
          if (!active) return;
          setInquiries(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ContactInquiry, 'id'>),
            }))
          );
        } else {
          const q = query(
            collection(db, 'careerApplications'),
            orderBy('createdAt', 'desc'),
            limit(50)
          );
          const snap = await getDocs(q);
          if (!active) return;
          setApplications(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<CareerApplication, 'id'>),
            }))
          );
        }
      } catch (err) {
        console.error(err);
        if (active) setListError('Could not load records. Please try again.');
        handleFirestoreError(
          err,
          OperationType.LIST,
          tab === 'inquiries' ? 'contactInquiries' : 'careerApplications'
        );
      } finally {
        if (active) setLoadingLists(false);
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, [isAuthorized, tab]);

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const message = err instanceof Error ? err.message : String(err);
      console.error('Google sign-in error:', code, message);

      if (code === 'auth/popup-blocked') {
        setAuthError(
          'The sign-in popup was blocked by your browser or preview pane. Allow popups or click "Open in New Tab" below.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthError(
          'The Google sign-in window was closed before completing sign-in. Click Continue with Google to try again.'
        );
      } else if (code === 'auth/cancelled-popup-request') {
        setAuthError('A previous sign-in window was already open. Please try again once.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `This domain (${window.location.hostname}) is not authorized in Firebase Authentication. Add it under Authorized domains or use the main app URL.`
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError('Network error during sign-in. Check your connection and try again.');
      } else {
        setAuthError(`Sign-in failed${code ? ` (${code})` : ''}: ${message}`);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAuthorized) return;
    setSaveNotice(null);

    const cleaned = sanitizeSiteSettings(draft);
    if (!/^[^ @]+@[^ @]+[.][^ @]+$/.test(cleaned.officialEmail)) {
      setSaveNotice({ type: 'error', text: 'Official email must be a valid email address.' });
      return;
    }
    if (!/^[^ @]+@[^ @]+[.][^ @]+$/.test(cleaned.ceoEmail)) {
      setSaveNotice({ type: 'error', text: 'CEO email must be a valid email address.' });
      return;
    }
    if (!/^[0-9]{8,20}$/.test(cleaned.whatsappNumber)) {
      setSaveNotice({
        type: 'error',
        text: 'WhatsApp number must contain 8–20 digits (e.g. 923323927755).',
      });
      return;
    }
    if (cleaned.ceoMessage.length < 10) {
      setSaveNotice({ type: 'error', text: 'CEO message must be at least 10 characters.' });
      return;
    }
    if (cleaned.displayPhone.length < 5 || cleaned.ceoPhone.length < 5) {
      setSaveNotice({ type: 'error', text: 'Phone numbers must be at least 5 characters.' });
      return;
    }
    if (cleaned.officialEmail.length < 5 || cleaned.ceoEmail.length < 5) {
      setSaveNotice({ type: 'error', text: 'Email addresses must be at least 5 characters.' });
      return;
    }

    const urlIssue = (['instagram', 'facebook', 'linkedin', 'x', 'github'] as SocialKey[]).find(
      (key) => {
        const u = cleaned.socials[key].url;
        return u !== '' && (u.length > 300 || !/^https?:\/\/.+/.test(u));
      }
    );
    if (urlIssue) {
      setSaveNotice({
        type: 'error',
        text: `Invalid URL for ${SOCIAL_META[urlIssue].label}. Use a full https:// address (max 300 chars).`,
      });
      return;
    }

    const pkgIssue = (['starter', 'business', 'enterprise'] as const).find((tier) => {
      const p = cleaned.packages[tier];
      return (
        p.name.length < 1 ||
        p.name.length > 60 ||
        p.priceLabel.length < 1 ||
        p.priceLabel.length > 60 ||
        p.turnaround.length < 1 ||
        p.turnaround.length > 60 ||
        p.subtitle.length < 1 ||
        p.subtitle.length > 200 ||
        p.whatsappMessage.length < 1 ||
        p.whatsappMessage.length > 300 ||
        p.deliverables.length < 1 ||
        p.deliverables.length > 10 ||
        p.deliverables[0].length > 140
      );
    });
    if (pkgIssue) {
      setSaveNotice({
        type: 'error',
        text: `Please check the ${pkgIssue} package fields (all required, max 10 deliverables, first line <= 140 chars).`,
      });
      return;
    }

    setSaving(true);
    let tokenEmail = user.email || '';
    let tokenVerified = user.emailVerified;
    try {
      const activeUser = auth.currentUser || user;
      const tokenResult = await activeUser.getIdTokenResult(true);
      tokenEmail = String(tokenResult.claims.email ?? activeUser.email ?? '');
      tokenVerified = Boolean(tokenResult.claims.email_verified ?? activeUser.emailVerified);

      await setDoc(doc(db, 'siteSettings', 'public'), {
        ...cleaned,
        updatedAt: serverTimestamp(),
        updatedBy: activeUser.uid,
      });
      setDraft(cleaned);
      onSettingsSaved(cleaned);
      setSaveNotice({
        type: 'success',
        text: 'Changes saved and published live across Tolvexis.',
      });
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
      const message = err instanceof Error ? err.message : String(err);
      console.error('Save settings failed:', code, message);
      const activeUid = (auth.currentUser || user).uid;
      const lens = `bn:${cleaned.brandName.length},tg:${cleaned.tagline.length},em:${cleaned.officialEmail.length},ph:${cleaned.displayPhone.length},wa:${cleaned.whatsappNumber.length},wg:${cleaned.whatsappGreeting.length},cn:${cleaned.ceoName.length},ct:${cleaned.ceoTitle.length},cf:${cleaned.coFounderName.length},ce:${cleaned.ceoEmail.length},cp:${cleaned.ceoPhone.length},cl:${cleaned.ceoLinkedin.length},cu:${cleaned.ceoPortraitUrl.length},cm:${cleaned.ceoMessage.length}`;
      setSaveNotice({
        type: 'error',
        text:
          code === 'permission-denied'
            ? `Permission denied (email: ${tokenEmail || 'none'}, verified: ${tokenVerified}, owner: ${tokenEmail === ADMIN_OWNER_EMAIL}, uid: ${activeUid}, ${lens}). Raw: ${message}`
            : `Failed to save changes${code ? ` (${code})` : ''}: ${message}`,
      });
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/public');
    } finally {
      setSaving(false);
    }
  };

  const updateSocialField = (key: SocialKey, patch: Partial<{ url: string; enabled: boolean }>) => {
    setDraft((prev) => ({
      ...prev,
      socials: {
        ...prev.socials,
        [key]: { ...prev.socials[key], ...patch },
      },
    }));
  };

  const updatePackageField = (
    tier: 'starter' | 'business' | 'enterprise',
    patch: Partial<SiteSettings['packages']['starter']>
  ) => {
    setDraft((prev) => ({
      ...prev,
      packages: {
        ...prev.packages,
        [tier]: { ...prev.packages[tier], ...patch },
      },
    }));
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    try {
      await updateDoc(doc(db, 'contactInquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contactInquiries/${id}`);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contactInquiries', id));
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contactInquiries/${id}`);
    }
  };

  const handleApplicationStatus = async (id: string, status: ApplicationStatus) => {
    try {
      await updateDoc(doc(db, 'careerApplications', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setApplications((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `careerApplications/${id}`);
    }
  };

  const handleDeleteApplication = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'careerApplications', id));
      setApplications((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `careerApplications/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#060A13] text-slate-100 flex flex-col">
      {/* Standalone Top Header */}
      <header className="sticky top-0 z-30 h-16 border-b border-slate-800 bg-[#060A13]/95 backdrop-blur-md px-5 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <TolvexisLogo variant="mark" height={24} />
          <span className="font-display font-semibold text-white whitespace-nowrap">
            Tolvexis Admin
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Site</span>
          </button>
          {user && (
            <button
              type="button"
              onClick={() => { void handleSignOut(); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-5 sm:px-8 py-10">
        <div className="max-w-5xl mx-auto">
          {!user ? (
            <div className="max-w-md mx-auto mt-16 rounded-2xl bg-[#0C1222] border border-slate-800 p-8 text-center space-y-5 shadow-2xl">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600/15 text-blue-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-white">Owner Sign In</h1>
                <p className="text-sm text-slate-400 mt-2">
                  This private management console is restricted strictly to the Tolvexis owner
                  Google account.
                </p>
              </div>
              {authError && (
                <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2 leading-relaxed">
                  {authError}
                </p>
              )}
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => { void handleGoogleSignIn(); }}
                  className="w-full py-3 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60 transition-all"
                >
                  {signingIn ? 'Opening Google Sign In...' : 'Continue with Google'}
                </button>
                <a
                  href="#/admin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 transition-colors"
                >
                  <span>Open Admin in New Tab</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ) : !isAuthorized ? (
            <div className="max-w-md mx-auto mt-16 rounded-2xl bg-[#0C1222] border border-rose-500/30 p-8 text-center space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-rose-500/15 text-rose-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h1 className="font-display text-xl font-bold text-white">Access Denied</h1>
              <p className="text-sm text-slate-400">
                Signed in as <span className="text-slate-200">{user.email}</span>. Only the
                authorized owner account can access this portal.
              </p>
              <button
                type="button"
                onClick={() => { void handleSignOut(); }}
                className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0C1222] border border-slate-800">
                  {[
                    { id: 'settings' as const, label: 'Site & Socials', icon: Settings },
                    { id: 'offers' as const, label: 'Deals & Offers', icon: Tag },
                    { id: 'inquiries' as const, label: 'Inquiries', icon: Inbox },
                    { id: 'applications' as const, label: 'Applications', icon: Briefcase },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTab(item.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                          active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500">Signed in as {user.email}</p>
              </div>

              {tab === 'settings' && (
                <form onSubmit={(e) => { void handleSaveSettings(e); }} className="space-y-8 pb-12">
                  {/* Social Media Links */}
                  <section className="rounded-2xl bg-[#0C1222] border border-slate-800 p-6 sm:p-7 space-y-5">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-white">
                        Social Media Accounts
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Add each official URL after creating the account. Empty URLs stay cleanly
                        marked as &ldquo;Soon&rdquo; on the website.
                      </p>
                    </div>
                    <div className="space-y-4">
                      {SOCIAL_ORDER.map((key) => {
                        const meta = SOCIAL_META[key];
                        const entry = draft.socials[key];
                        return (
                          <div
                            key={key}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3.5 rounded-xl bg-[#070B14] border border-slate-800/80"
                          >
                            <div className="sm:col-span-3 flex items-center gap-2.5 text-sm font-medium text-slate-200">
                              <SocialIcon platform={key} className="w-4 h-4 text-blue-400" />
                              <span>{meta.label}</span>
                            </div>
                            <div className="sm:col-span-7">
                              <input
                                type="url"
                                maxLength={300}
                                value={entry.url}
                                onChange={(e) => updateSocialField(key, { url: e.target.value })}
                                placeholder={meta.placeholder}
                                className="w-full px-3.5 py-2 rounded-lg bg-[#0C1222] border border-slate-700/80 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                            <div className="sm:col-span-2 flex items-center sm:justify-end gap-2">
                              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={entry.enabled}
                                  onChange={(e) =>
                                    updateSocialField(key, { enabled: e.target.checked })
                                  }
                                  className="rounded border-slate-600 bg-slate-900 text-blue-500"
                                />
                                <span>Show</span>
                              </label>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Brand & WhatsApp */}
                  <section className="rounded-2xl bg-[#0C1222] border border-slate-800 p-6 sm:p-7 space-y-5">
                    <h2 className="font-display text-lg font-semibold text-white">
                      Brand &amp; WhatsApp Configuration
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Brand Name
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={draft.brandName}
                          onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Official Email
                        </label>
                        <input
                          type="email"
                          required
                          maxLength={120}
                          value={draft.officialEmail}
                          onChange={(e) => setDraft({ ...draft, officialEmail: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Tagline
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={140}
                          value={draft.tagline}
                          onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Display Phone
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={32}
                          value={draft.displayPhone}
                          onChange={(e) => setDraft({ ...draft, displayPhone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white font-mono focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          WhatsApp Number (digits, intl code)
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={20}
                          value={draft.whatsappNumber}
                          onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                          placeholder="923323927755"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white font-mono focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Default Floating WhatsApp Greeting
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={300}
                          value={draft.whatsappGreeting}
                          onChange={(e) => setDraft({ ...draft, whatsappGreeting: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </section>

                  {/* CEO & Leadership */}
                  <section className="rounded-2xl bg-[#0C1222] border border-slate-800 p-6 sm:p-7 space-y-5">
                    <h2 className="font-display text-lg font-semibold text-white">
                      CEO Message &amp; Leadership Details
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          CEO Name
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={draft.ceoName}
                          onChange={(e) => setDraft({ ...draft, ceoName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          CEO Title
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={draft.ceoTitle}
                          onChange={(e) => setDraft({ ...draft, ceoTitle: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Co-Founder Name
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={draft.coFounderName}
                          onChange={(e) => setDraft({ ...draft, coFounderName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          CEO Email
                        </label>
                        <input
                          type="email"
                          required
                          maxLength={120}
                          value={draft.ceoEmail}
                          onChange={(e) => setDraft({ ...draft, ceoEmail: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          CEO Direct Phone / WhatsApp
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={32}
                          value={draft.ceoPhone}
                          onChange={(e) => setDraft({ ...draft, ceoPhone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white font-mono focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          CEO LinkedIn URL (optional)
                        </label>
                        <input
                          type="url"
                          maxLength={300}
                          value={draft.ceoLinkedin}
                          onChange={(e) => setDraft({ ...draft, ceoLinkedin: e.target.value })}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          CEO Portrait Image URL (optional)
                        </label>
                        <input
                          type="url"
                          maxLength={500}
                          value={draft.ceoPortraitUrl}
                          onChange={(e) => setDraft({ ...draft, ceoPortraitUrl: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Executive Message
                        </label>
                        <textarea
                          rows={5}
                          required
                          minLength={10}
                          maxLength={2000}
                          value={draft.ceoMessage}
                          onChange={(e) => setDraft({ ...draft, ceoMessage: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none resize-y"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Packages Configuration */}
                  <section className="rounded-2xl bg-[#0C1222] border border-slate-800 p-6 sm:p-7 space-y-6">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-white">
                        Solution Packages
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Update pricing labels, turnaround times, deliverables (one per line), and
                        pre-filled WhatsApp messages.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                      {(['starter', 'business', 'enterprise'] as const).map((tier) => {
                        const pkg = draft.packages[tier];
                        return (
                          <div
                            key={tier}
                            className="p-4 rounded-xl bg-[#070B14] border border-slate-800 space-y-3"
                          >
                            <input
                              type="text"
                              required
                              maxLength={60}
                              value={pkg.name}
                              onChange={(e) => updatePackageField(tier, { name: e.target.value })}
                              className="w-full px-3 py-2 rounded-lg bg-[#0C1222] border border-slate-700/80 text-sm font-semibold text-white"
                              aria-label={`${tier} name`}
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                required
                                maxLength={60}
                                value={pkg.priceLabel}
                                onChange={(e) =>
                                  updatePackageField(tier, { priceLabel: e.target.value })
                                }
                                placeholder="Price"
                                className="w-full px-3 py-2 rounded-lg bg-[#0C1222] border border-slate-700/80 text-xs text-white font-mono"
                              />
                              <input
                                type="text"
                                required
                                maxLength={60}
                                value={pkg.turnaround}
                                onChange={(e) =>
                                  updatePackageField(tier, { turnaround: e.target.value })
                                }
                                placeholder="Turnaround"
                                className="w-full px-3 py-2 rounded-lg bg-[#0C1222] border border-slate-700/80 text-xs text-white font-mono"
                              />
                            </div>
                            <textarea
                              rows={2}
                              required
                              maxLength={200}
                              value={pkg.subtitle}
                              onChange={(e) =>
                                updatePackageField(tier, { subtitle: e.target.value })
                              }
                              className="w-full px-3 py-2 rounded-lg bg-[#0C1222] border border-slate-700/80 text-xs text-slate-200 resize-none"
                              aria-label={`${tier} summary`}
                            />
                            <div>
                              <label className="block text-[11px] text-slate-500 mb-1">
                                Deliverables (1 per line, max 10)
                              </label>
                              <textarea
                                rows={5}
                                value={pkg.deliverables.join('\n')}
                                onChange={(e) =>
                                  updatePackageField(tier, {
                                    deliverables: e.target.value.split('\n'),
                                  })
                                }
                                className="w-full px-3 py-2 rounded-lg bg-[#0C1222] border border-slate-700/80 text-xs text-slate-200 resize-y"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-500 mb-1">
                                WhatsApp Message
                              </label>
                              <input
                                type="text"
                                required
                                maxLength={300}
                                value={pkg.whatsappMessage}
                                onChange={(e) =>
                                  updatePackageField(tier, { whatsappMessage: e.target.value })
                                }
                                className="w-full px-3 py-2 rounded-lg bg-[#0C1222] border border-slate-700/80 text-xs text-slate-200"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Save Bar */}
                  <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#0C1222]/95 backdrop-blur-md border border-slate-700/80 shadow-xl">
                    <div className="text-sm">
                      {saveNotice ? (
                        <span
                          className={`inline-flex items-center gap-2 ${
                            saveNotice.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {saveNotice.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <AlertCircle className="w-4 h-4" />
                          )}
                          {saveNotice.text}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">
                          Changes apply immediately for all visitors after saving.
                        </span>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60 transition-all"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              )}

              {tab === 'offers' && <OffersManager user={user} settings={settings} />}

              {tab === 'inquiries' && (
                <div className="space-y-4">
                  {loadingLists ? (
                    <p className="py-12 text-center text-sm text-slate-400">Loading inquiries...</p>
                  ) : listError ? (
                    <p className="text-sm text-rose-400">{listError}</p>
                  ) : inquiries.length === 0 ? (
                    <div className="rounded-2xl bg-[#0C1222] border border-slate-800 p-12 text-center text-sm text-slate-400">
                      No contact inquiries yet. Submissions from the Contact section will appear
                      here.
                    </div>
                  ) : (
                    inquiries.map((inq) => (
                      <article
                        key={inq.id}
                        className="rounded-2xl bg-[#0C1222] border border-slate-800 p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h3 className="font-display font-semibold text-white">{inq.name}</h3>
                            <p className="text-xs text-slate-400 mt-1">
                              {inq.email}
                              {inq.phone ? ` · ${inq.phone}` : ''} · {inq.serviceInterest} ·{' '}
                              {formatTimestamp(inq.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) => {
                                void handleInquiryStatus(inq.id, e.target.value as InquiryStatus);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-white"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => { void handleDeleteInquiry(inq.id); }}
                              aria-label="Delete inquiry"
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                          {inq.message}
                        </p>
                        <div className="flex flex-wrap gap-3 pt-2">
                          <a
                            href={`mailto:${inq.email}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            Reply via Email
                          </a>
                          {inq.phone && (
                            <a
                              href={buildWhatsAppUrl(
                                inq.phone,
                                `Hi ${inq.name}, following up on your ${inq.serviceInterest} inquiry with Tolvexis.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300"
                            >
                              <WhatsAppIcon className="w-3.5 h-3.5" />
                              Message on WhatsApp
                            </a>
                          )}
                        </div>
                      </article>
                    ))
                  )}
                </div>
              )}

              {tab === 'applications' && (
                <div className="space-y-4">
                  {loadingLists ? (
                    <p className="py-12 text-center text-sm text-slate-400">
                      Loading applications...
                    </p>
                  ) : listError ? (
                    <p className="text-sm text-rose-400">{listError}</p>
                  ) : applications.length === 0 ? (
                    <div className="rounded-2xl bg-[#0C1222] border border-slate-800 p-12 text-center text-sm text-slate-400">
                      No career applications yet. Submissions from the Careers modal will appear
                      here.
                    </div>
                  ) : (
                    applications.map((app) => (
                      <article
                        key={app.id}
                        className="rounded-2xl bg-[#0C1222] border border-slate-800 p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h3 className="font-display font-semibold text-white">{app.name}</h3>
                            <p className="text-xs text-slate-400 mt-1">
                              {app.role} · {app.email} · {formatTimestamp(app.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={app.status}
                              onChange={(e) => {
                                void handleApplicationStatus(
                                  app.id,
                                  e.target.value as ApplicationStatus
                                );
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-white"
                            >
                              <option value="new">New</option>
                              <option value="reviewing">Reviewing</option>
                              <option value="shortlisted">Shortlisted</option>
                              <option value="rejected">Rejected</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => { void handleDeleteApplication(app.id); }}
                              aria-label="Delete application"
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                          {app.message}
                        </p>
                        <div className="flex flex-wrap gap-4 pt-2">
                          <a
                            href={app.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                          >
                            View Portfolio
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={`mailto:${app.email}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            Email Candidate
                          </a>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
