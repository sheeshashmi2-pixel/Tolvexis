import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCountdown } from '../hooks/useCountdown';
import {
  buildOfferWhatsAppUrl,
  getPromoMotionProps,
  getPromoSurfaceClass,
} from '../lib/promoAnimations';
import {
  OFFER_TARGET_LABELS,
  type PromotionalOffer,
  type SiteSettings,
} from '../types';
import { WhatsAppIcon } from './SocialIcons';

function CopyCodeButton({ code, compact = false }: { code: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) return null;

  const handleCopy = () => {
    void navigator.clipboard?.writeText(cleanCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy promo code"
      className={`inline-flex items-center gap-1.5 rounded-md border border-blue-400/35 bg-blue-500/10 font-mono text-blue-200 hover:bg-blue-500/20 hover:text-white transition-colors whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span>{cleanCode}</span>
      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

function CountdownBadge({
  expiresAt,
  nowMs,
  compact = false,
}: {
  expiresAt: string;
  nowMs: number;
  compact?: boolean;
}) {
  const countdown = useCountdown(expiresAt, nowMs);
  if (!countdown.hasExpiry || countdown.expired) return null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-200 whitespace-nowrap shrink-0 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
    >
      <Clock className={compact ? 'w-3 h-3 text-violet-300' : 'w-3.5 h-3.5 text-violet-300'} />
      <span>{countdown.formatted}</span>
    </span>
  );
}

interface PromoTopBannerProps {
  offer: PromotionalOffer | null;
  settings: SiteSettings;
  nowMs: number;
  onDismiss: () => void;
  previewMode?: boolean;
}

export function PromoTopBanner({
  offer,
  settings,
  nowMs,
  onDismiss,
  previewMode = false,
}: PromoTopBannerProps) {
  if (!offer) return null;

  const motionProps = getPromoMotionProps(offer.animationStyle, 'top_banner');
  const surfaceClass = getPromoSurfaceClass(offer.animationStyle);
  const waUrl = buildOfferWhatsAppUrl(settings.whatsappNumber, offer);

  return (
    <motion.div
      {...motionProps}
      role="region"
      aria-label="Promotional offer banner"
      className={`${
        previewMode ? 'relative rounded-xl' : 'fixed top-0 inset-x-0 z-[60]'
      } min-h-[44px] bg-gradient-to-r from-[#0B1734] via-[#13193B] to-[#1D123A] border-b border-blue-500/30 ${surfaceClass}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0 flex-1">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold tracking-wide text-white bg-gradient-to-r from-blue-600 to-violet-600 whitespace-nowrap shrink-0">
            {offer.badgeText || 'LIMITED OFFER'}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-white truncate">
            {offer.title || 'Your Offer Title'}
          </span>
          {offer.description && !previewMode && (
            <span className="hidden lg:inline text-xs text-slate-300 truncate max-w-xs">
              {offer.description}
            </span>
          )}
          <CopyCodeButton code={offer.promoCode} compact />
          <CountdownBadge expiresAt={offer.expiresAt} nowMs={nowMs} compact />
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="w-3.5 h-3.5" />
            <span>Claim Offer on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss offer banner"
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

interface PromoFeaturedCardItemProps {
  offer: PromotionalOffer;
  settings: SiteSettings;
  nowMs: number;
}

export function PromoFeaturedCardItem({
  offer,
  settings,
  nowMs,
}: PromoFeaturedCardItemProps) {
  const motionProps = getPromoMotionProps(offer.animationStyle, 'featured_card');
  const surfaceClass = getPromoSurfaceClass(offer.animationStyle);
  const waUrl = buildOfferWhatsAppUrl(settings.whatsappNumber, offer);

  return (
    <motion.div
      {...motionProps}
      className={`rounded-2xl bg-gradient-to-br from-[#0F1B3A] via-[#0C1222] to-[#1A1233] border border-blue-500/35 p-6 sm:p-7 ${surfaceClass}`}
    >
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold tracking-wide text-white bg-gradient-to-r from-blue-600 to-violet-600 whitespace-nowrap">
              {offer.badgeText || 'FLASH DEAL'}
            </span>
            <span className="text-xs text-slate-400">
              Applies to {OFFER_TARGET_LABELS[offer.targetPackage]}
            </span>
            <CountdownBadge expiresAt={offer.expiresAt} nowMs={nowMs} />
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {offer.title || 'Special Promotional Offer'}
          </h3>
          {offer.description && (
            <p className="text-sm text-slate-300 leading-relaxed">{offer.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {offer.promoCode && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Code:</span>
              <CopyCodeButton code={offer.promoCode} />
            </div>
          )}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors whitespace-nowrap shadow-lg shadow-emerald-950/40"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Claim Offer on WhatsApp</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
}

interface PromoFeaturedCardsProps {
  offers: PromotionalOffer[];
  settings: SiteSettings;
  nowMs: number;
}

export function PromoFeaturedCards({
  offers,
  settings,
  nowMs,
}: PromoFeaturedCardsProps) {
  if (offers.length === 0) return null;

  return (
    <div className="mb-10 space-y-5">
      {offers.map((offer) => (
        <PromoFeaturedCardItem
          key={offer.id}
          offer={offer}
          settings={settings}
          nowMs={nowMs}
        />
      ))}
    </div>
  );
}

interface PromoPopupModalProps {
  offer: PromotionalOffer | null;
  settings: SiteSettings;
  nowMs: number;
  onDismiss: () => void;
  previewMode?: boolean;
}

export function PromoPopupModal({
  offer,
  settings,
  nowMs,
  onDismiss,
  previewMode = false,
}: PromoPopupModalProps) {
  useEffect(() => {
    if (!offer || previewMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [offer, onDismiss, previewMode]);

  if (!offer) return null;

  const motionProps = getPromoMotionProps(offer.animationStyle, 'popup_modal');
  const surfaceClass = getPromoSurfaceClass(offer.animationStyle);
  const waUrl = buildOfferWhatsAppUrl(settings.whatsappNumber, offer);

  const card = (
    <motion.div
      {...motionProps}
      className={`relative w-full max-w-md rounded-2xl bg-gradient-to-br from-[#0F1B3A] via-[#0C1222] to-[#1A1233] border border-blue-500/40 p-7 shadow-2xl ${surfaceClass}`}
    >
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Close promotional popup"
        className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="relative z-10 space-y-4">
        <div className="flex flex-wrap items-center gap-3 pr-8">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold tracking-wide text-white bg-gradient-to-r from-blue-600 to-violet-600">
            {offer.badgeText || 'LIMITED TIME'}
          </span>
          <CountdownBadge expiresAt={offer.expiresAt} nowMs={nowMs} />
        </div>

        <div>
          <p className="text-xs text-slate-400 mb-1.5">
            {OFFER_TARGET_LABELS[offer.targetPackage]}
          </p>
          <h3 className="font-display text-2xl font-bold text-white leading-tight">
            {offer.title || 'Special Offer Title'}
          </h3>
          {offer.description && (
            <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">{offer.description}</p>
          )}
        </div>

        {offer.promoCode && (
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#070B14]/80 border border-slate-800">
            <span className="text-xs text-slate-400">Promo Code</span>
            <CopyCodeButton code={offer.promoCode} />
          </div>
        )}

        <div className="pt-1 flex flex-col gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-950/40"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Claim Offer on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onDismiss}
            className="w-full py-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            Maybe later
          </button>
        </div>
      </div>
    </motion.div>
  );

  if (previewMode) return card;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label={offer.title}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-[#04070E]/75 backdrop-blur-sm"
          onClick={onDismiss}
        />
        {card}
      </div>
    </AnimatePresence>
  );
}
