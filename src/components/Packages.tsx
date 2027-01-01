import { motion } from 'framer-motion';
import { Check, Clock } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/defaults';
import { resolvePackageDeal } from '../lib/promoAnimations';
import type { PromotionalOffer, SiteSettings } from '../types';
import { PromoFeaturedCards } from './PromoDisplay';
import { WhatsAppIcon } from './SocialIcons';

interface PackagesProps {
  settings: SiteSettings;
  featuredOffers?: PromotionalOffer[];
  activeOffers?: PromotionalOffer[];
  nowMs?: number;
}

export function Packages({
  settings,
  featuredOffers = [],
  activeOffers = featuredOffers,
  nowMs = Date.now(),
}: PackagesProps) {
  const tiers = [
    { key: 'starter' as const, data: settings.packages.starter, recommended: false },
    { key: 'business' as const, data: settings.packages.business, recommended: true },
    { key: 'enterprise' as const, data: settings.packages.enterprise, recommended: false },
  ];

  return (
    <section id="packages" className="relative py-20 lg:py-28 border-b border-slate-800/70">
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[360px] rounded-full blur-[140px] opacity-20"
        style={{ background: 'linear-gradient(90deg, #2563EB, #7C3AED)' }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-14"
        >
          <p className="text-sm font-medium text-blue-400 mb-3">Web Solution Packages</p>
          <h2
            className="font-display font-bold text-white leading-tight text-balance"
            style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)' }}
          >
            Clear scope, fixed milestones, instant WhatsApp kickoff
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
            Pick a tier below to start a direct conversation on WhatsApp with your package
            pre-filled. Every engagement can be tailored to your exact timeline and integrations.
          </p>
        </motion.div>

        <PromoFeaturedCards offers={featuredOffers} settings={settings} nowMs={nowMs} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {tiers.map(({ key, data, recommended }, idx) => {
            const deal = resolvePackageDeal(key, data.priceLabel, activeOffers);
            const baseMessage =
              data.whatsappMessage || `Hi Tolvexis, I'm interested in the ${data.name} Package.`;
            const waMessage = deal
              ? `${baseMessage} (Deal: "${deal.offer.title}"${
                  deal.offer.promoCode.trim()
                    ? `, Code: ${deal.offer.promoCode.trim().toUpperCase()}`
                    : ''
                })`
              : baseMessage;
            const href = buildWhatsAppUrl(settings.whatsappNumber, waMessage);

            const innerContent = (
              <div
                className={`h-full flex flex-col justify-between p-7 sm:p-8 rounded-[19px] ${
                  recommended ? 'bg-[#0B1120]' : 'bg-[#0C1222]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h3 className="font-display text-xl font-semibold text-white">
                      {data.name}
                    </h3>
                    {deal ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold tracking-wide text-white bg-gradient-to-r from-blue-600 to-violet-600 whitespace-nowrap">
                        {deal.offer.badgeText ||
                          (deal.savingsPercent ? `${deal.savingsPercent}% OFF` : 'DEAL')}
                      </span>
                    ) : (
                      recommended && (
                        <span className="text-xs font-medium text-blue-400">
                          Most Popular
                        </span>
                      )
                    )}
                  </div>

                  {deal && deal.originalLabel && deal.discountedLabel ? (
                    <div className="space-y-1">
                      <p className="text-sm sm:text-base font-mono text-slate-500 line-through decoration-rose-400/90 decoration-2 tabular-nums">
                        {deal.originalLabel}
                      </p>
                      <p className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight">
                        {deal.discountedLabel}
                      </p>
                    </div>
                  ) : (
                    <p className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight">
                      {data.priceLabel}
                    </p>
                  )}

                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span className="font-mono tabular-nums">
                      Turnaround: {data.turnaround}
                    </span>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-slate-400">{data.subtitle}</p>

                  <div className="my-6 h-px bg-slate-800/80" />

                  <p className="text-xs font-medium text-slate-300 mb-4">Included deliverables</p>
                  <ul className="space-y-3">
                    {data.deliverables.map((item, itemIdx) => (
                      <li key={itemIdx} className="flex items-start gap-3 text-sm text-slate-300">
                        <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-8 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                    recommended
                      ? 'text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 shadow-[0_0_28px_rgba(59,130,246,0.3)]'
                      : 'text-slate-100 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 hover:border-blue-500/50'
                  }`}
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Select Package</span>
                </a>
              </div>
            );

            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`flex flex-col ${
                  recommended
                    ? 'gradient-border-card shadow-2xl shadow-blue-950/40'
                    : 'rounded-[20px] border border-slate-800/80 hover:border-slate-700 transition-colors'
                }`}
              >
                {innerContent}
              </motion.div>
            );
          })}
        </div>

        <p className="mt-8 text-xs text-slate-500">
          Need a custom scope or ongoing engineering retainer?{' '}
          <a href="#contact" className="text-blue-400 hover:text-blue-300 underline underline-offset-4">
            Send us your project brief
          </a>{' '}
          and we will respond within one business day.
        </p>
      </div>
    </section>
  );
}
