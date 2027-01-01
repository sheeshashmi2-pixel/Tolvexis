import type { MotionProps } from 'framer-motion';
import { buildWhatsAppUrl } from './defaults';
import {
  OFFER_TARGET_LABELS,
  type OfferAnimationStyle,
  type OfferDisplayType,
  type PromotionalOffer,
} from '../types';

export function getPromoMotionProps(
  style: OfferAnimationStyle,
  displayType: OfferDisplayType
): MotionProps {
  const isBanner = displayType === 'top_banner';
  switch (style) {
    case 'slide_in':
      return {
        initial: isBanner ? { opacity: 0, y: -32 } : { opacity: 0, x: -36 },
        animate: { opacity: 1, x: 0, y: 0 },
        exit: isBanner ? { opacity: 0, y: -24 } : { opacity: 0, x: 24 },
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
      };
    case 'bounce_reveal':
      return {
        initial: { opacity: 0, scale: 0.86, y: isBanner ? -18 : 20 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.92 },
        transition: { type: 'spring', stiffness: 360, damping: 18, mass: 0.8 },
      };
    case 'zoom_fade':
      return {
        initial: { opacity: 0, scale: 0.9 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.94 },
        transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
      };
    case 'pulse_glow':
      return {
        initial: { opacity: 0, y: isBanner ? -16 : 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0 },
        transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
      };
    case 'shimmer_gradient':
      return {
        initial: { opacity: 0, y: isBanner ? -16 : 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0 },
        transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
      };
  }
}

export function getPromoSurfaceClass(style: OfferAnimationStyle): string {
  if (style === 'pulse_glow') return 'promo-pulse-glow';
  if (style === 'shimmer_gradient') return 'promo-shimmer-surface';
  return '';
}

export function buildOfferWhatsAppUrl(
  whatsappNumber: string,
  offer: Pick<PromotionalOffer, 'title' | 'promoCode' | 'targetPackage'>
): string {
  const pkgText = OFFER_TARGET_LABELS[offer.targetPackage];
  const codeText = offer.promoCode.trim()
    ? ` using promo code "${offer.promoCode.trim().toUpperCase()}"`
    : '';
  const msg = `Hi Tolvexis, I'd like to claim the "${offer.title}" offer${codeText} (${pkgText}).`;
  return buildWhatsAppUrl(whatsappNumber, msg);
}

export interface PackageDealInfo {
  offer: PromotionalOffer;
  originalLabel: string | null;
  discountedLabel: string | null;
  savingsPercent: number | null;
}

function extractPercentDiscount(offer: PromotionalOffer): number | null {
  const sources = [offer.badgeText, offer.title, offer.description];
  for (const text of sources) {
    if (!text) continue;
    const match = text.match(/(\d{1,2}(?:\.\d+)?)\s*%/);
    if (match) {
      const pct = Number.parseFloat(match[1]);
      if (Number.isFinite(pct) && pct > 0 && pct <= 95) {
        return pct;
      }
    }
  }
  return null;
}

function extractFlatDiscount(offer: PromotionalOffer): number | null {
  const text = `${offer.badgeText} ${offer.title}`;
  const offMatch = text.match(/(?:rs\.?|pkr|\$|usd|£|€)?\s*([\d,]+)\s*(?:off|discount)/i);
  if (offMatch) {
    const amount = Number.parseFloat(offMatch[1].replace(/,/g, ''));
    if (Number.isFinite(amount) && amount > 0) return amount;
  }
  const saveMatch = text.match(/save\s*(?:rs\.?|pkr|\$|usd|£|€)?\s*([\d,]+)/i);
  if (saveMatch) {
    const amount = Number.parseFloat(saveMatch[1].replace(/,/g, ''));
    if (Number.isFinite(amount) && amount > 0) return amount;
  }
  return null;
}

function formatPriceNumber(value: number, useCommas: boolean): string {
  const rounded = Math.round(value);
  return useCommas || rounded >= 1000 ? rounded.toLocaleString('en-US') : String(rounded);
}

export function resolvePackageDeal(
  tier: 'starter' | 'business' | 'enterprise',
  priceLabel: string,
  offers: PromotionalOffer[]
): PackageDealInfo | null {
  const matching = offers.filter(
    (offer) => offer.targetPackage === 'all' || offer.targetPackage === tier
  );
  if (matching.length === 0) return null;

  const priceMatch = priceLabel.match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  const hasNumericPrice = Boolean(priceMatch);
  const prefix = priceMatch ? priceMatch[1] : '';
  const rawNum = priceMatch ? priceMatch[2] : '';
  const suffix = priceMatch ? priceMatch[3] : '';
  const originalValue = hasNumericPrice ? Number.parseFloat(rawNum.replace(/,/g, '')) : 0;
  const useCommas = rawNum.includes(',') || originalValue >= 1000;

  let best: { info: PackageDealInfo; numericDiscounted: number } | null = null;

  for (const offer of matching) {
    const pct = extractPercentDiscount(offer);
    const flat = pct === null ? extractFlatDiscount(offer) : null;

    if (hasNumericPrice && originalValue > 0 && (pct !== null || flat !== null)) {
      let discountedValue = originalValue;
      let savingsPercent: number | null = null;

      if (pct !== null) {
        discountedValue = Math.max(0, Math.round(originalValue * (1 - pct / 100)));
        savingsPercent = Math.round(pct);
      } else if (flat !== null && flat < originalValue) {
        discountedValue = Math.max(0, Math.round(originalValue - flat));
        savingsPercent = Math.round((flat / originalValue) * 100);
      }

      if (discountedValue < originalValue) {
        const candidate: PackageDealInfo = {
          offer,
          originalLabel: `${prefix}${formatPriceNumber(originalValue, useCommas)}${suffix}`,
          discountedLabel: `${prefix}${formatPriceNumber(discountedValue, useCommas)}${suffix}`,
          savingsPercent,
        };
        if (!best || discountedValue < best.numericDiscounted) {
          best = { info: candidate, numericDiscounted: discountedValue };
        }
        continue;
      }
    }

    if (!best) {
      best = {
        info: {
          offer,
          originalLabel: null,
          discountedLabel: null,
          savingsPercent: pct !== null ? Math.round(pct) : null,
        },
        numericDiscounted: Number.POSITIVE_INFINITY,
      };
    }
  }

  return best?.info ?? null;
}
