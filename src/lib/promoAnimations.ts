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
