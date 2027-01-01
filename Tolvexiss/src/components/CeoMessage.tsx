import { motion } from 'framer-motion';
import { ArrowUpRight, Mail, Phone, Quote } from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppUrl, normalizeUrl } from '../lib/defaults';
import type { SiteSettings } from '../types';
import { SocialIcon, WhatsAppIcon } from './SocialIcons';

interface CeoMessageProps {
  settings: SiteSettings;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/^engr\.?\s*/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function CeoMessage({ settings }: CeoMessageProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showPortrait = Boolean(settings.ceoPortraitUrl.trim()) && !imgFailed;
  const linkedinUrl = normalizeUrl(settings.ceoLinkedin);
  const waHref = buildWhatsAppUrl(
    settings.ceoPhone || settings.whatsappNumber,
    `Hi ${settings.ceoName}, I'm reaching out from the Tolvexis website.`
  );

  return (
    <section id="ceo" className="py-20 lg:py-28 border-b border-slate-800/70">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-[#0C1222] border border-slate-800/80 overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Portrait Column */}
            <div className="lg:col-span-5 relative bg-[#080D1A] border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between min-h-[340px] lg:min-h-[460px]">
              {showPortrait ? (
                <img
                  src={normalizeUrl(settings.ceoPortraitUrl)}
                  alt={`${settings.ceoName}, ${settings.ceoTitle}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-top"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-10 overflow-hidden">
                  <div
                    className="absolute inset-0 opacity-45"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 25%, rgba(37,99,235,0.35), transparent 55%), radial-gradient(circle at 75% 75%, rgba(124,58,237,0.3), transparent 55%)',
                    }}
                    aria-hidden="true"
                  />
                  <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />
                  <div className="relative flex flex-col items-center text-center">
                    <div className="gradient-border-card w-32 h-32 sm:w-36 sm:h-36 rounded-full p-[1.5px]">
                      <div className="w-full h-full rounded-full bg-[#060A13] flex items-center justify-center">
                        <span className="font-display text-4xl sm:text-5xl font-bold bg-gradient-to-br from-blue-300 via-white to-violet-300 bg-clip-text text-transparent tracking-tight">
                          {getInitials(settings.ceoName)}
                        </span>
                      </div>
                    </div>
                    <p className="mt-6 text-xs font-medium text-slate-400">
                      Founder &amp; Chief Executive
                    </p>
                  </div>
                </div>
              )}

              {/* Bottom measured scrim + caption */}
              <div className="relative mt-auto p-6 sm:p-8 bg-gradient-to-t from-[#060A13] via-[#060A13]/85 to-transparent">
                <p className="font-display text-xl font-bold text-white">{settings.ceoName}</p>
                <p className="text-sm text-blue-300 mt-0.5">{settings.ceoTitle}</p>
                <p className="text-xs text-slate-400 mt-2">
                  Co-Founder: <span className="text-slate-200 font-medium">{settings.coFounderName}</span>
                </p>
              </div>
            </div>

            {/* Executive Message Column */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <p className="text-sm font-medium text-blue-400">Message from the CEO</p>
                  <Quote className="w-6 h-6 text-violet-400/70" aria-hidden="true" />
                </div>

                <h2
                  className="font-display font-bold text-white leading-tight mb-6 text-balance"
                  style={{ fontSize: 'clamp(1.65rem, 2.5vw, 2.25rem)' }}
                >
                  Built remote-first to deliver dependable digital products worldwide
                </h2>

                <p className="text-base sm:text-lg leading-relaxed text-slate-300 whitespace-pre-line">
                  &ldquo;{settings.ceoMessage}&rdquo;
                </p>
              </div>

              {/* Direct Official Contact Details */}
              <div className="mt-10 pt-7 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-5">
                <a
                  href={`mailto:${settings.ceoEmail}`}
                  className="group flex flex-col gap-1 min-w-0"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Mail className="w-3.5 h-3.5" />
                    Direct Email
                  </span>
                  <span className="text-sm font-medium text-slate-200 group-hover:text-blue-400 transition-colors truncate">
                    {settings.ceoEmail}
                  </span>
                </a>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-1 min-w-0"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Phone className="w-3.5 h-3.5" />
                    WhatsApp / Phone
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 group-hover:text-emerald-400 transition-colors font-mono tabular-nums">
                    <WhatsAppIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    {settings.ceoPhone}
                  </span>
                </a>

                {linkedinUrl ? (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col gap-1 min-w-0"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <SocialIcon platform="linkedin" className="w-3.5 h-3.5" />
                      LinkedIn
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-200 group-hover:text-blue-400 transition-colors">
                      Connect on LinkedIn
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </a>
                ) : (
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <SocialIcon platform="linkedin" className="w-3.5 h-3.5" />
                      LinkedIn
                    </span>
                    <span className="text-sm text-slate-500">
                      Profile link coming soon
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
