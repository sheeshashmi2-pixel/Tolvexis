import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  Palette,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { SERVICES_LIST, type ServiceItem } from '../lib/defaults';

interface ServicesProps {
  onSelectService: (serviceTitle: string) => void;
}

function ServiceIcon({ icon, className }: { icon: ServiceItem['icon']; className?: string }) {
  switch (icon) {
    case 'code':
      return <Code2 className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'trending-up':
      return <TrendingUp className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
  }
}

export function Services({ onSelectService }: ServicesProps) {
  return (
    <section id="services" className="py-20 lg:py-28 border-b border-slate-800/70">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-400 mb-3">Services &amp; Capabilities</p>
            <h2
              className="font-display font-bold text-white leading-tight text-balance"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)' }}
            >
              End-to-end engineering built to ship fast and scale cleanly
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-400 max-w-md leading-relaxed">
            From your first landing page to multi-platform applications, every engagement combines
            sharp design, clean TypeScript code, and measurable business outcomes.
          </p>
        </motion.div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
          {SERVICES_LIST.map((service, idx) => {
            const colSpan =
              idx === 0 || idx === 1
                ? 'lg:col-span-6'
                : 'lg:col-span-3';
            const isFeatured = Boolean(service.featured);

            return (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`${colSpan} gradient-border-subtle rounded-2xl p-6 sm:p-7 flex flex-col justify-between group hover:-translate-y-1`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600/20 to-violet-600/20 border border-blue-500/25 text-blue-400 group-hover:text-white group-hover:border-blue-400/50 transition-colors">
                        <ServiceIcon icon={service.icon} className="w-5 h-5" />
                      </span>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        {service.index}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
                      aria-label={`Inquire about ${service.title}`}
                    >
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>

                  <h3
                    className={`font-display font-semibold text-white mb-2.5 ${
                      isFeatured ? 'text-xl sm:text-2xl' : 'text-lg'
                    }`}
                  >
                    {service.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-400">{service.description}</p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-800/80 space-y-2">
                  <p className="text-xs font-medium text-slate-200">{service.outcome}</p>
                  <p className="text-xs text-slate-500">
                    {service.highlights.join(' · ')}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
