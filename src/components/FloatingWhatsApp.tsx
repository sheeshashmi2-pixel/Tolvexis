import { buildWhatsAppUrl } from '../lib/defaults';
import type { SiteSettings } from '../types';
import { WhatsAppIcon } from './SocialIcons';

interface FloatingWhatsAppProps {
  settings: SiteSettings;
}

export function FloatingWhatsApp({ settings }: FloatingWhatsAppProps) {
  const href = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappGreeting);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Tolvexis on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 group inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_8px_30px_rgba(16,185,129,0.4)] hover:scale-105 transition-all duration-200"
    >
      <WhatsAppIcon className="w-7 h-7" />
      <span className="pointer-events-none hidden sm:block absolute right-16 px-3 py-1.5 rounded-lg bg-[#0C1222] border border-slate-700/80 text-xs font-medium text-white whitespace-nowrap opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shadow-lg">
        Chat on WhatsApp
      </span>
    </a>
  );
}
