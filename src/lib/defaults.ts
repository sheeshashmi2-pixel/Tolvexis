import type { SiteSettings } from '../types';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'Tolvexis',
  tagline: 'Engineering Digital Growth. Everywhere.',
  officialEmail: 'tolvexissolutions@gmail.com',
  displayPhone: '03323927755',
  whatsappNumber: '923323927755',
  whatsappGreeting: "Hi Tolvexis! I'd like to discuss a digital project.",
  ceoName: 'Engr. Shees Hashmi',
  ceoTitle: 'Founder & CEO, Tolvexis',
  coFounderName: 'Muhammad Sajeel',
  ceoEmail: 'sheeshashmi2@gmail.com',
  ceoPhone: '03323927755',
  ceoLinkedin: '',
  ceoPortraitUrl: '',
  ceoMessage:
    'We built Tolvexis on a straightforward conviction: world-class software engineering should never be restricted by geography or agency overhead. As a 100% online, remote-first software house, Muhammad Sajeel and I lead a dedicated team of engineers, designers, and growth specialists focused on delivering reliable, scalable digital products for ambitious founders and enterprises across the globe. Every line of code, every interface, and every launch milestone is accountable, transparent, and engineered to drive measurable business growth.',
  socials: {
    instagram: { url: '', enabled: true },
    facebook: { url: '', enabled: true },
    linkedin: { url: '', enabled: true },
    x: { url: '', enabled: true },
    github: { url: '', enabled: true },
  },
  packages: {
    starter: {
      name: 'Starter',
      priceLabel: 'From $499',
      turnaround: '7–10 Days',
      subtitle:
        'A sharp, high-converting digital presence designed for startups, consultants, and growing brands.',
      whatsappMessage: "Hi Tolvexis, I'm interested in the Starter Package.",
      deliverables: [
        'Up to 5 responsive, custom-designed pages',
        'Mobile-first layout & smooth scroll animations',
        'Contact form & WhatsApp chat integration',
        'On-page SEO foundation & speed optimization',
        'SSL setup, deployment & 30 days launch support',
      ],
    },
    business: {
      name: 'Business',
      priceLabel: 'From $1,299',
      turnaround: '3–4 Weeks',
      subtitle:
        'Full-stack web platforms and e-commerce systems built to capture leads and convert at scale.',
      whatsappMessage: "Hi Tolvexis, I'm interested in the Business Package.",
      deliverables: [
        'Up to 12 custom pages or full e-commerce storefront',
        'Admin CMS dashboard to edit content & manage leads',
        'Payment gateway, booking, or CRM integration',
        'Conversion-focused UI/UX prototype in Figma',
        'Technical SEO audit, analytics & 60 days priority support',
      ],
    },
    enterprise: {
      name: 'Enterprise',
      priceLabel: 'Custom Quote',
      turnaround: '6–12 Weeks',
      subtitle:
        'Dedicated engineering for complex web applications, mobile apps, and multi-market platforms.',
      whatsappMessage: "Hi Tolvexis, I'm interested in the Enterprise Package.",
      deliverables: [
        'Custom web app, SaaS platform, or iOS/Android mobile app',
        'Scalable cloud architecture, APIs & role-based security',
        'Design system & interactive component library',
        'Dedicated remote engineering squad & weekly sprints',
        'Ongoing SLA maintenance, CI/CD & post-launch scaling',
      ],
    },
  },
};

export interface ServiceItem {
  index: string;
  title: string;
  description: string;
  outcome: string;
  highlights: string[];
  icon: 'code' | 'smartphone' | 'palette' | 'shopping-bag' | 'trending-up' | 'wrench';
  featured?: boolean;
}

export const SERVICES_LIST: ServiceItem[] = [
  {
    index: '01.',
    title: 'Web Development',
    description:
      'High-speed marketing sites, custom SaaS platforms, and full-stack web applications engineered with React, Next.js, TypeScript, and resilient cloud backends.',
    outcome: 'Sub-second load times & clean maintainable architecture',
    highlights: ['Custom Full-Stack', 'REST & GraphQL APIs', 'Cloud Deployment'],
    icon: 'code',
    featured: true,
  },
  {
    index: '02.',
    title: 'Mobile App Development',
    description:
      'Cross-platform iOS and Android applications built for fluid native feel, offline resilience, push notifications, and secure real-time sync.',
    outcome: 'Unified codebase from MVP launch to global scale',
    highlights: ['iOS & Android', 'React Native / Flutter', 'App Store Launch'],
    icon: 'smartphone',
    featured: true,
  },
  {
    index: '03.',
    title: 'UI/UX Design',
    description:
      'Research-backed interfaces, interactive prototypes, and cohesive design systems crafted to simplify complex workflows and raise conversion rates.',
    outcome: 'Clear user journeys that turn visitors into customers',
    highlights: ['Figma Prototypes', 'Design Systems', 'Conversion Audits'],
    icon: 'palette',
  },
  {
    index: '04.',
    title: 'E-commerce Solutions',
    description:
      'End-to-end online stores with seamless checkout flows, inventory management, multi-currency payments, and fast mobile browsing.',
    outcome: 'Higher average order values with zero checkout friction',
    highlights: ['Custom Storefronts', 'Payment Gateways', 'Order Dashboards'],
    icon: 'shopping-bag',
  },
  {
    index: '05.',
    title: 'SEO & Digital Marketing',
    description:
      'Technical search optimization, structured content architecture, and targeted performance campaigns designed to build compounding inbound demand.',
    outcome: 'Qualified organic traffic across global search markets',
    highlights: ['Technical SEO', 'Analytics & Funnels', 'Paid Acquisition'],
    icon: 'trending-up',
  },
  {
    index: '06.',
    title: 'Custom Software Maintenance',
    description:
      'Proactive security patching, dependency upgrades, bug resolution, database tuning, and feature enhancements to keep mission-critical systems running smoothly.',
    outcome: 'Predictable reliability long after launch day',
    highlights: ['Security Patches', 'Performance Tuning', 'Dedicated Support'],
    icon: 'wrench',
  },
];

export interface CareerRole {
  title: string;
  department: string;
  engagement: string;
  summary: string;
  skills: string[];
}

export const OPEN_ROLES: CareerRole[] = [
  {
    title: 'Full-Stack Web Developer',
    department: 'Engineering',
    engagement: 'Remote · Full-Time / Project',
    summary:
      'Build responsive frontends and scalable APIs for international client launches using React, TypeScript, and modern cloud services.',
    skills: ['React / Next.js', 'TypeScript', 'Node.js / Firebase'],
  },
  {
    title: 'Mobile App Developer',
    department: 'Engineering',
    engagement: 'Remote · Contract / Full-Time',
    summary:
      'Ship polished iOS and Android products with smooth animations, clean state management, and reliable API integrations.',
    skills: ['React Native / Flutter', 'REST APIs', 'Store Publishing'],
  },
  {
    title: 'UI/UX Product Designer',
    department: 'Design',
    engagement: 'Remote · Flexible',
    summary:
      'Shape conversion-driven landing pages, mobile interfaces, and modular design systems inside Figma for startups and enterprises.',
    skills: ['Figma Systems', 'Responsive UX', 'Prototyping'],
  },
  {
    title: 'Digital Marketing & SEO Specialist',
    department: 'Growth',
    engagement: 'Remote · Flexible',
    summary:
      'Execute technical SEO audits, content strategies, and analytics-backed growth campaigns that generate qualified global leads.',
    skills: ['Technical SEO', 'GA4 & Tagging', 'Growth Strategy'],
  },
];

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/[^0-9]/g, '');
  const cleanNumber = digits.startsWith('0') && digits.length === 11
    ? `92${digits.slice(1)}`
    : digits || '923323927755';
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^https?:\/\//i, (scheme) => scheme.toLowerCase());
  }
  return `https://${trimmed}`;
}

export function sanitizeSiteSettings(raw: SiteSettings): SiteSettings {
  const cleanString = (v: string, max: number) => v.trim().slice(0, max);
  const cleanUrl = (v: string, max: number) => {
    const trimmed = v.trim();
    if (!trimmed) return '';
    return normalizeUrl(trimmed).slice(0, max);
  };
  const cleanWaDigits = (v: string) => {
    const digits = v.replace(/[^0-9]/g, '');
    if (digits.startsWith('0') && digits.length === 11) {
      return `92${digits.slice(1)}`.slice(0, 20);
    }
    return digits.slice(0, 20);
  };
  const cleanDeliverables = (items: string[]) =>
    items
      .map((item) => item.trim().slice(0, 140))
      .filter((item) => item.length > 0)
      .slice(0, 10);

  return {
    brandName: cleanString(raw.brandName, 80) || 'Tolvexis',
    tagline: cleanString(raw.tagline, 140) || DEFAULT_SITE_SETTINGS.tagline,
    officialEmail: cleanString(raw.officialEmail, 120) || DEFAULT_SITE_SETTINGS.officialEmail,
    displayPhone: cleanString(raw.displayPhone, 32) || DEFAULT_SITE_SETTINGS.displayPhone,
    whatsappNumber: cleanWaDigits(raw.whatsappNumber) || DEFAULT_SITE_SETTINGS.whatsappNumber,
    whatsappGreeting:
      cleanString(raw.whatsappGreeting, 300) || DEFAULT_SITE_SETTINGS.whatsappGreeting,
    ceoName: cleanString(raw.ceoName, 100) || DEFAULT_SITE_SETTINGS.ceoName,
    ceoTitle: cleanString(raw.ceoTitle, 100) || DEFAULT_SITE_SETTINGS.ceoTitle,
    coFounderName: cleanString(raw.coFounderName, 100) || DEFAULT_SITE_SETTINGS.coFounderName,
    ceoEmail: cleanString(raw.ceoEmail, 120) || DEFAULT_SITE_SETTINGS.ceoEmail,
    ceoPhone: cleanString(raw.ceoPhone, 32) || DEFAULT_SITE_SETTINGS.ceoPhone,
    ceoLinkedin: cleanUrl(raw.ceoLinkedin, 300),
    ceoPortraitUrl: cleanUrl(raw.ceoPortraitUrl, 500),
    ceoMessage: cleanString(raw.ceoMessage, 2000) || DEFAULT_SITE_SETTINGS.ceoMessage,
    socials: {
      instagram: {
        url: cleanUrl(raw.socials.instagram.url, 300),
        enabled: Boolean(raw.socials.instagram.enabled),
      },
      facebook: {
        url: cleanUrl(raw.socials.facebook.url, 300),
        enabled: Boolean(raw.socials.facebook.enabled),
      },
      linkedin: {
        url: cleanUrl(raw.socials.linkedin.url, 300),
        enabled: Boolean(raw.socials.linkedin.enabled),
      },
      x: {
        url: cleanUrl(raw.socials.x.url, 300),
        enabled: Boolean(raw.socials.x.enabled),
      },
      github: {
        url: cleanUrl(raw.socials.github.url, 300),
        enabled: Boolean(raw.socials.github.enabled),
      },
    },
    packages: {
      starter: {
        name: cleanString(raw.packages.starter.name, 60) || 'Starter',
        priceLabel: cleanString(raw.packages.starter.priceLabel, 60) || 'From $499',
        turnaround: cleanString(raw.packages.starter.turnaround, 60) || '7–10 Days',
        subtitle:
          cleanString(raw.packages.starter.subtitle, 200) ||
          DEFAULT_SITE_SETTINGS.packages.starter.subtitle,
        whatsappMessage:
          cleanString(raw.packages.starter.whatsappMessage, 300) ||
          DEFAULT_SITE_SETTINGS.packages.starter.whatsappMessage,
        deliverables:
          cleanDeliverables(raw.packages.starter.deliverables).length > 0
            ? cleanDeliverables(raw.packages.starter.deliverables)
            : DEFAULT_SITE_SETTINGS.packages.starter.deliverables,
      },
      business: {
        name: cleanString(raw.packages.business.name, 60) || 'Business',
        priceLabel: cleanString(raw.packages.business.priceLabel, 60) || 'From $1,299',
        turnaround: cleanString(raw.packages.business.turnaround, 60) || '3–4 Weeks',
        subtitle:
          cleanString(raw.packages.business.subtitle, 200) ||
          DEFAULT_SITE_SETTINGS.packages.business.subtitle,
        whatsappMessage:
          cleanString(raw.packages.business.whatsappMessage, 300) ||
          DEFAULT_SITE_SETTINGS.packages.business.whatsappMessage,
        deliverables:
          cleanDeliverables(raw.packages.business.deliverables).length > 0
            ? cleanDeliverables(raw.packages.business.deliverables)
            : DEFAULT_SITE_SETTINGS.packages.business.deliverables,
      },
      enterprise: {
        name: cleanString(raw.packages.enterprise.name, 60) || 'Enterprise',
        priceLabel: cleanString(raw.packages.enterprise.priceLabel, 60) || 'Custom Quote',
        turnaround: cleanString(raw.packages.enterprise.turnaround, 60) || '6–12 Weeks',
        subtitle:
          cleanString(raw.packages.enterprise.subtitle, 200) ||
          DEFAULT_SITE_SETTINGS.packages.enterprise.subtitle,
        whatsappMessage:
          cleanString(raw.packages.enterprise.whatsappMessage, 300) ||
          DEFAULT_SITE_SETTINGS.packages.enterprise.whatsappMessage,
        deliverables:
          cleanDeliverables(raw.packages.enterprise.deliverables).length > 0
            ? cleanDeliverables(raw.packages.enterprise.deliverables)
            : DEFAULT_SITE_SETTINGS.packages.enterprise.deliverables,
      },
    },
  };
}
