import { Timestamp } from 'firebase/firestore';

export type SocialKey = 'instagram' | 'facebook' | 'linkedin' | 'x' | 'github';

export interface SocialEntry {
  url: string;
  enabled: boolean;
}

export interface PackageEntry {
  name: string;
  priceLabel: string;
  turnaround: string;
  subtitle: string;
  whatsappMessage: string;
  deliverables: string[];
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  officialEmail: string;
  displayPhone: string;
  whatsappNumber: string;
  whatsappGreeting: string;
  ceoName: string;
  ceoTitle: string;
  coFounderName: string;
  ceoEmail: string;
  ceoPhone: string;
  ceoLinkedin: string;
  ceoPortraitUrl: string;
  ceoMessage: string;
  socials: Record<SocialKey, SocialEntry>;
  packages: {
    starter: PackageEntry;
    business: PackageEntry;
    enterprise: PackageEntry;
  };
}

export type InquiryStatus = 'new' | 'contacted' | 'archived';

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceInterest: string;
  message: string;
  status: InquiryStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type ApplicationStatus = 'new' | 'reviewing' | 'shortlisted' | 'rejected';

export interface CareerApplication {
  id: string;
  name: string;
  email: string;
  role: string;
  portfolioUrl: string;
  message: string;
  status: ApplicationStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  note: string;
  addedBy: string;
  createdAt?: Timestamp | null;
}

export const ADMIN_OWNER_EMAIL = 'numl-isb-f25-01217@numls.edu.pk' as const;

export const LOGO_ASSET_PATH =
  '/assets/aistudio/Gemini_Generated_Image_99cf16fe29b6423d_b9fa3735.png';

export type OfferTargetPackage = 'all' | 'starter' | 'business' | 'enterprise';

export type OfferDisplayType = 'top_banner' | 'featured_card' | 'popup_modal';

export type OfferAnimationStyle =
  | 'slide_in'
  | 'pulse_glow'
  | 'bounce_reveal'
  | 'shimmer_gradient'
  | 'zoom_fade';

export interface PromotionalOffer {
  id: string;
  title: string;
  description: string;
  badgeText: string;
  promoCode: string;
  targetPackage: OfferTargetPackage;
  expiresAt: string;
  displayType: OfferDisplayType;
  animationStyle: OfferAnimationStyle;
  active: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  updatedBy?: string;
}

export const OFFER_TARGET_LABELS: Record<OfferTargetPackage, string> = {
  all: 'All Packages',
  starter: 'Starter Package',
  business: 'Business Package',
  enterprise: 'Enterprise Package',
};

export const OFFER_DISPLAY_LABELS: Record<OfferDisplayType, string> = {
  top_banner: 'Top Banner',
  featured_card: 'Featured Card',
  popup_modal: 'Popup Modal',
};

export const OFFER_ANIMATION_LABELS: Record<OfferAnimationStyle, string> = {
  slide_in: 'Slide In',
  pulse_glow: 'Pulse Glow',
  bounce_reveal: 'Bounce Reveal',
  shimmer_gradient: 'Shimmer Gradient',
  zoom_fade: 'Zoom Fade',
};
