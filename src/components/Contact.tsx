import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Mail, Phone, Send } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { buildWhatsAppUrl, normalizeUrl, SERVICES_LIST } from '../lib/defaults';
import type { SiteSettings } from '../types';
import { SOCIAL_META, SOCIAL_ORDER, SocialIcon, WhatsAppIcon } from './SocialIcons';

interface ContactProps {
  settings: SiteSettings;
  preselectedService: string;
}

function createDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function Contact({ settings, preselectedService }: ContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(SERVICES_LIST[0].title);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (preselectedService) {
      setServiceInterest(preselectedService);
      setSubmitted(false);
    }
  }, [preselectedService]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim().slice(0, 100);
    const cleanEmail = email.trim().slice(0, 120);
    const cleanPhone = phone.trim().slice(0, 32);
    const cleanService = serviceInterest.trim().slice(0, 100);
    const cleanMessage = message.trim().slice(0, 2000);

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (cleanMessage.length < 10) {
      setErrorMsg('Please include at least 10 characters describing your project.');
      return;
    }

    setSubmitting(true);
    const id = createDocId('inq');
    const path = `contactInquiries/${id}`;

    try {
      await setDoc(doc(db, 'contactInquiries', id), {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        serviceInterest: cleanService,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      console.error(err);
      setErrorMsg('Unable to send your message right now. Please chat with us on WhatsApp.');
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName}, I'm interested in ${serviceInterest}.`
  );

  return (
    <section id="contact" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: Direct Details & Official Social Media */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-10"
          >
            <div>
              <p className="text-sm font-medium text-blue-400 mb-3">Contact &amp; Channels</p>
              <h2
                className="font-display font-bold text-white leading-tight text-balance"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.6rem)' }}
              >
                Start your next digital build with us
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
                Send your project brief here or message us directly on WhatsApp. We work across
                global time zones and respond promptly.
              </p>
            </div>

            <div className="space-y-4">
              <a
                href={`mailto:${settings.officialEmail}`}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#0C1222] border border-slate-800/80 hover:border-blue-500/40 transition-colors group"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600/15 text-blue-400 shrink-0">
                  <Mail className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Official Email</p>
                  <p className="text-sm font-medium text-slate-100 group-hover:text-blue-400 transition-colors truncate">
                    {settings.officialEmail}
                  </p>
                </div>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-xl bg-[#0C1222] border border-slate-800/80 hover:border-emerald-500/40 transition-colors group"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
                  <Phone className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">WhatsApp &amp; Direct Line</p>
                  <p className="text-sm font-medium text-slate-100 group-hover:text-emerald-400 transition-colors font-mono tabular-nums">
                    {settings.displayPhone}
                  </p>
                </div>
              </a>
            </div>

            {/* Official Social Media Accounts (Admin-Editable) */}
            <div className="pt-6 border-t border-slate-800/80">
              <p className="text-xs font-medium text-slate-300 mb-4">Official Social Media</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SOCIAL_ORDER.filter((key) => settings.socials[key].enabled).map((platform) => {
                  const meta = SOCIAL_META[platform];
                  const url = normalizeUrl(settings.socials[platform].url);

                  if (url) {
                    return (
                      <a
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0C1222] border border-slate-800/80 hover:border-blue-500/50 text-slate-200 hover:text-white transition-colors"
                      >
                        <span className="flex items-center gap-2.5 text-sm font-medium">
                          <SocialIcon platform={platform} className="w-4 h-4 text-blue-400" />
                          {meta.label}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                      </a>
                    );
                  }

                  return (
                    <div
                      key={platform}
                      className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0A0F1D] border border-slate-800/60 text-slate-400"
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium">
                        <SocialIcon platform={platform} className="w-4 h-4 text-slate-500" />
                        {meta.label}
                      </span>
                      <span className="text-xs text-slate-500">Soon</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right Column: Modern Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 rounded-2xl bg-[#0C1222] border border-slate-800/80 p-6 sm:p-9"
          >
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-400">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white">Message Sent</h3>
                <p className="text-sm text-slate-400 max-w-md mx-auto">
                  Thank you for reaching out to {settings.brandName}. We have logged your inquiry
                  and will reply shortly.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-5 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white border border-slate-700/80 transition-colors"
                  >
                    Send Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-3 rounded-xl bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Phone / WhatsApp (Optional)
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 332 0000000"
                      className="w-full px-4 py-3 rounded-xl bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-service" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Service or Package
                    </label>
                    <select
                      id="contact-service"
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                    >
                      {SERVICES_LIST.map((s) => (
                        <option key={s.title} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="Starter Package">Starter Package</option>
                      <option value="Business Package">Business Package</option>
                      <option value="Enterprise Package">Enterprise Package</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Project Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={10}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your goals, timeline, and any references."
                    className="w-full px-4 py-3 rounded-xl bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none resize-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60 transition-all shadow-[0_0_28px_rgba(59,130,246,0.28)]"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending Message...' : 'Send Project Brief'}</span>
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
