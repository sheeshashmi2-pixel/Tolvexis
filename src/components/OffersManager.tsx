import type { User } from 'firebase/auth';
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
  CheckCircle2,
  Copy,
  Pencil,
  Plus,
  RotateCw,
  Save,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { isOfferExpired, useLiveClock } from '../hooks/useCountdown';
import {
  OFFER_ANIMATION_LABELS,
  OFFER_DISPLAY_LABELS,
  OFFER_TARGET_LABELS,
  type OfferAnimationStyle,
  type OfferDisplayType,
  type OfferTargetPackage,
  type PromotionalOffer,
  type SiteSettings,
} from '../types';
import { PromoFeaturedCardItem, PromoPopupModal, PromoTopBanner } from './PromoDisplay';

interface OffersManagerProps {
  user: User;
  settings: SiteSettings;
}

interface OfferDraft {
  id: string | null;
  title: string;
  description: string;
  badgeText: string;
  promoCode: string;
  targetPackage: OfferTargetPackage;
  expiresAtLocal: string;
  displayType: OfferDisplayType;
  animationStyle: OfferAnimationStyle;
  active: boolean;
}

const EMPTY_DRAFT: OfferDraft = {
  id: null,
  title: '',
  description: '',
  badgeText: '20% OFF',
  promoCode: '',
  targetPackage: 'all',
  expiresAtLocal: '',
  displayType: 'top_banner',
  animationStyle: 'slide_in',
  active: true,
};

function createOfferId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `offer_${Date.now()}_${rand}`;
}

function isoToLocalInput(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function localInputToIso(localVal: string): string {
  const trimmed = localVal.trim();
  if (!trimmed) return '';
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString();
}

function formatExpiry(iso: string): string {
  if (!iso) return 'No expiry';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'No expiry';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function OffersManager({ user, settings }: OffersManagerProps) {
  const [offers, setOffers] = useState<PromotionalOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<OfferDraft>(EMPTY_DRAFT);
  const [previewKey, setPreviewKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const hasTimedPreview = Boolean(draft.expiresAtLocal) && formOpen;
  const nowMs = useLiveClock(hasTimedPreview || offers.some((o) => Boolean(o.expiresAt)));

  const loadOffers = async () => {
    setLoading(true);
    setError('');
    try {
      const q = query(
        collection(db, 'promotionalOffers'),
        orderBy('updatedAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      setOffers(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PromotionalOffer, 'id'>),
        }))
      );
    } catch (err) {
      console.error(err);
      setError('Could not load promotional offers.');
      handleFirestoreError(err, OperationType.LIST, 'promotionalOffers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOffers();
  }, []);

  const openNewForm = () => {
    setDraft(EMPTY_DRAFT);
    setNotice(null);
    setPreviewKey((k) => k + 1);
    setFormOpen(true);
  };

  const openEditForm = (offer: PromotionalOffer) => {
    setDraft({
      id: offer.id,
      title: offer.title,
      description: offer.description,
      badgeText: offer.badgeText,
      promoCode: offer.promoCode,
      targetPackage: offer.targetPackage,
      expiresAtLocal: isoToLocalInput(offer.expiresAt),
      displayType: offer.displayType,
      animationStyle: offer.animationStyle,
      active: offer.active,
    });
    setNotice(null);
    setPreviewKey((k) => k + 1);
    setFormOpen(true);
  };

  const handleDuplicate = async (offer: PromotionalOffer) => {
    setNotice(null);
    const newId = createOfferId();
    const copyTitle = `${offer.title} (Copy)`.slice(0, 100);
    try {
      await setDoc(doc(db, 'promotionalOffers', newId), {
        title: copyTitle,
        description: offer.description.slice(0, 300),
        badgeText: offer.badgeText.slice(0, 36),
        promoCode: offer.promoCode.slice(0, 40),
        targetPackage: offer.targetPackage,
        expiresAt: offer.expiresAt.slice(0, 40),
        displayType: offer.displayType,
        animationStyle: offer.animationStyle,
        active: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await loadOffers();
      setNotice({
        type: 'success',
        text: `Duplicated "${offer.title}" as a hidden draft.`,
      });
    } catch (err) {
      console.error(err);
      setNotice({ type: 'error', text: 'Failed to duplicate offer.' });
      handleFirestoreError(err, OperationType.CREATE, `promotionalOffers/${newId}`);
    }
  };

  const handleToggleActive = async (offer: PromotionalOffer) => {
    const nextActive = !offer.active;
    setNotice(null);
    try {
      await updateDoc(doc(db, 'promotionalOffers', offer.id), {
        active: nextActive,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      setOffers((prev) =>
        prev.map((item) => (item.id === offer.id ? { ...item, active: nextActive } : item))
      );
    } catch (err) {
      console.error(err);
      setNotice({ type: 'error', text: 'Could not update offer visibility.' });
      handleFirestoreError(err, OperationType.UPDATE, `promotionalOffers/${offer.id}`);
    }
  };

  const handleDelete = async (id: string) => {
    setNotice(null);
    try {
      await deleteDoc(doc(db, 'promotionalOffers', id));
      setOffers((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      if (draft.id === id) setFormOpen(false);
    } catch (err) {
      console.error(err);
      setNotice({ type: 'error', text: 'Could not delete offer.' });
      handleFirestoreError(err, OperationType.DELETE, `promotionalOffers/${id}`);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const title = draft.title.trim().slice(0, 100);
    const description = draft.description.trim().slice(0, 300);
    const badgeText = draft.badgeText.trim().slice(0, 36);
    const promoCode = draft.promoCode.trim().toUpperCase().slice(0, 40);
    const expiresAt = localInputToIso(draft.expiresAtLocal).slice(0, 40);

    if (title.length < 2) {
      setNotice({ type: 'error', text: 'Offer title must be at least 2 characters.' });
      return;
    }
    if (badgeText.length < 1) {
      setNotice({ type: 'error', text: 'Badge text is required (e.g., 20% OFF).' });
      return;
    }

    setSaving(true);
    const offerId = draft.id || createOfferId();

    try {
      if (draft.id) {
        await updateDoc(doc(db, 'promotionalOffers', offerId), {
          title,
          description,
          badgeText,
          promoCode,
          targetPackage: draft.targetPackage,
          expiresAt,
          displayType: draft.displayType,
          animationStyle: draft.animationStyle,
          active: draft.active,
          updatedAt: serverTimestamp(),
          updatedBy: user.uid,
        });
      } else {
        await setDoc(doc(db, 'promotionalOffers', offerId), {
          title,
          description,
          badgeText,
          promoCode,
          targetPackage: draft.targetPackage,
          expiresAt,
          displayType: draft.displayType,
          animationStyle: draft.animationStyle,
          active: draft.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: user.uid,
        });
      }

      await loadOffers();
      setFormOpen(false);
      setNotice({
        type: 'success',
        text: draft.id ? 'Offer updated and synced live.' : 'New offer created and synced live.',
      });
    } catch (err) {
      console.error(err);
      setNotice({ type: 'error', text: 'Could not save offer. Please check your inputs.' });
      handleFirestoreError(
        err,
        draft.id ? OperationType.UPDATE : OperationType.CREATE,
        `promotionalOffers/${offerId}`
      );
    } finally {
      setSaving(false);
    }
  };

  const previewOffer: PromotionalOffer = {
    id: draft.id || 'preview',
    title: draft.title.trim() || 'Launch Discount — Save on Your Next Build',
    description:
      draft.description.trim() ||
      'Book your website or mobile app this week and lock in priority delivery.',
    badgeText: draft.badgeText.trim() || '20% OFF',
    promoCode: draft.promoCode.trim().toUpperCase(),
    targetPackage: draft.targetPackage,
    expiresAt: localInputToIso(draft.expiresAtLocal),
    displayType: draft.displayType,
    animationStyle: draft.animationStyle,
    active: draft.active,
  };

  const activeCount = offers.filter((o) => o.active && !isOfferExpired(o.expiresAt, nowMs)).length;
  const expiredCount = offers.filter((o) => isOfferExpired(o.expiresAt, nowMs)).length;
  const hiddenCount = offers.filter((o) => !o.active && !isOfferExpired(o.expiresAt, nowMs)).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Deals &amp; Discount Offers
          </h2>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            {activeCount} live · {hiddenCount} hidden · {expiredCount} expired
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 transition-all whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Offer</span>
        </button>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Offer Editor + Live Preview */}
      {formOpen && (
        <section className="rounded-2xl bg-[#0C1222] border border-blue-500/35 p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <h3 className="font-display text-base font-semibold text-white">
              {draft.id ? 'Edit Promotional Offer' : 'Create Promotional Offer'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close offer form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
            {/* Form */}
            <form
              onSubmit={(e) => {
                void handleSave(e);
              }}
              className="xl:col-span-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Offer Title
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="New Year Website Launch Sale"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={36}
                    value={draft.badgeText}
                    onChange={(e) => setDraft({ ...draft, badgeText: e.target.value })}
                    placeholder="20% OFF"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Save 20% on any custom web platform booked before expiry."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Promo Code (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.promoCode}
                    onChange={(e) =>
                      setDraft({ ...draft, promoCode: e.target.value.toUpperCase() })
                    }
                    placeholder="TOLVEXIS20"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white font-mono uppercase placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Target Package
                  </label>
                  <select
                    value={draft.targetPackage}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        targetPackage: e.target.value as OfferTargetPackage,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="all">All Packages</option>
                    <option value="starter">Starter</option>
                    <option value="business">Business</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Display Type
                  </label>
                  <select
                    value={draft.displayType}
                    onChange={(e) => {
                      setDraft({
                        ...draft,
                        displayType: e.target.value as OfferDisplayType,
                      });
                      setPreviewKey((k) => k + 1);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="top_banner">Top Banner</option>
                    <option value="featured_card">Featured Card</option>
                    <option value="popup_modal">Popup Modal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Animation Style
                  </label>
                  <select
                    value={draft.animationStyle}
                    onChange={(e) => {
                      setDraft({
                        ...draft,
                        animationStyle: e.target.value as OfferAnimationStyle,
                      });
                      setPreviewKey((k) => k + 1);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="slide_in">Slide In</option>
                    <option value="pulse_glow">Pulse Glow</option>
                    <option value="bounce_reveal">Bounce Reveal</option>
                    <option value="shimmer_gradient">Shimmer Gradient</option>
                    <option value="zoom_fade">Zoom Fade</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Expiry Date &amp; Time (optional countdown)
                  </label>
                  {draft.expiresAtLocal && (
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, expiresAtLocal: '' })}
                      className="text-[11px] text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  type="datetime-local"
                  value={draft.expiresAtLocal}
                  onChange={(e) => setDraft({ ...draft, expiresAtLocal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Active / Hidden Toggle Switch */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#070B14] border border-slate-800">
                <div>
                  <p className="text-sm font-medium text-white">
                    {draft.active ? 'Active on Website' : 'Hidden Draft'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {draft.active
                      ? 'Visible live on Tolvexis until expiry.'
                      : 'Saved securely in the dashboard, hidden from visitors.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft.active}
                  aria-label="Toggle offer active state"
                  onClick={() => setDraft({ ...draft, active: !draft.active })}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    draft.active ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      draft.active ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60 transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : draft.id ? 'Update Offer' : 'Save Offer'}</span>
                </button>
              </div>
            </form>

            {/* Live Preview */}
            <div className="xl:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-white">Live Preview</p>
                  <p className="text-[11px] text-slate-400">
                    {OFFER_DISPLAY_LABELS[draft.displayType]} ·{' '}
                    {OFFER_ANIMATION_LABELS[draft.animationStyle]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Replay Animation</span>
                </button>
              </div>

              <div className="min-h-[260px] rounded-2xl bg-[#060A13] border border-dashed border-slate-700/80 p-5 flex items-center justify-center overflow-hidden">
                <div key={previewKey} className="w-full flex justify-center">
                  {draft.displayType === 'top_banner' && (
                    <div className="w-full">
                      <PromoTopBanner
                        offer={previewOffer}
                        settings={settings}
                        nowMs={nowMs}
                        onDismiss={() => {}}
                        previewMode
                      />
                    </div>
                  )}
                  {draft.displayType === 'featured_card' && (
                    <div className="w-full">
                      <PromoFeaturedCardItem
                        offer={previewOffer}
                        settings={settings}
                        nowMs={nowMs}
                      />
                    </div>
                  )}
                  {draft.displayType === 'popup_modal' && (
                    <PromoPopupModal
                      offer={previewOffer}
                      settings={settings}
                      nowMs={nowMs}
                      onDismiss={() => {}}
                      previewMode
                    />
                  )}
                </div>
              </div>
              {draft.expiresAtLocal && isOfferExpired(localInputToIso(draft.expiresAtLocal), nowMs) && (
                <p className="text-xs text-amber-400">
                  Note: The chosen expiry date is in the past, so this offer will stay hidden on the
                  live site until updated.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Existing Offers List */}
      {loading ? (
        <p className="py-12 text-center text-sm text-slate-400">Loading offers...</p>
      ) : error ? (
        <p className="text-sm text-rose-400">{error}</p>
      ) : offers.length === 0 ? (
        <div className="rounded-2xl bg-[#0C1222] border border-slate-800 p-12 text-center space-y-3">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-600/15 text-blue-400">
            <Tag className="w-5 h-5" />
          </div>
          <p className="text-sm text-slate-300 font-medium">No promotional offers created yet</p>
          <p className="text-xs text-slate-500">
            Create a banner, featured card, or popup offer to promote limited-time deals on Tolvexis.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => {
            const expired = isOfferExpired(offer.expiresAt, nowMs);
            const stateLabel = expired ? 'Expired' : offer.active ? 'Active' : 'Hidden';
            const stateColor = expired
              ? 'text-amber-400'
              : offer.active
                ? 'text-emerald-400'
                : 'text-slate-400';

            return (
              <article
                key={offer.id}
                className="rounded-2xl bg-[#0C1222] border border-slate-800 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold text-white bg-gradient-to-r from-blue-600 to-violet-600">
                      {offer.badgeText}
                    </span>
                    <span className={`text-xs font-medium ${stateColor}`}>{stateLabel}</span>
                    <span className="text-xs text-slate-500">
                      {OFFER_DISPLAY_LABELS[offer.displayType]} ·{' '}
                      {OFFER_ANIMATION_LABELS[offer.animationStyle]} ·{' '}
                      {OFFER_TARGET_LABELS[offer.targetPackage]}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-white text-lg truncate">
                    {offer.title}
                  </h3>
                  {offer.description && (
                    <p className="text-sm text-slate-400 line-clamp-2">{offer.description}</p>
                  )}
                  <p className="text-xs text-slate-500 font-mono">
                    {offer.promoCode ? `Code: ${offer.promoCode} · ` : ''}
                    Expires: {formatExpiry(offer.expiresAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* Inline Active / Hidden Toggle */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={offer.active}
                    aria-label={`Toggle ${offer.title}`}
                    onClick={() => {
                      void handleToggleActive(offer);
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors mr-1 ${
                      offer.active ? 'bg-emerald-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                        offer.active ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(offer)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      void handleDuplicate(offer);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>

                  {confirmDeleteId === offer.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          void handleDelete(offer.id);
                        }}
                        className="px-3 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-colors"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 rounded-lg text-xs text-slate-400 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(offer.id)}
                      aria-label={`Delete ${offer.title}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
