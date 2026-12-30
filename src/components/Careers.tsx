import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Globe2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { normalizeUrl, OPEN_ROLES } from '../lib/defaults';

function createDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function Careers() {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(OPEN_ROLES[0].title);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const openModalForRole = (roleTitle: string) => {
    setRole(roleTitle);
    setSubmitted(false);
    setErrorMsg('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim().slice(0, 100);
    const cleanEmail = email.trim().slice(0, 120);
    const cleanRole = role.trim().slice(0, 100);
    const cleanPortfolio = normalizeUrl(portfolioUrl).slice(0, 400);
    const cleanMessage = message.trim().slice(0, 2000);

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!/^https?:\/\/.+/.test(cleanPortfolio)) {
      setErrorMsg('Please provide a valid portfolio, GitHub, or LinkedIn URL.');
      return;
    }
    if (cleanMessage.length < 10) {
      setErrorMsg('Please write at least 10 characters about your experience.');
      return;
    }

    setSubmitting(true);
    const id = createDocId('app');
    const path = `careerApplications/${id}`;

    try {
      await setDoc(doc(db, 'careerApplications', id), {
        name: cleanName,
        email: cleanEmail,
        role: cleanRole,
        portfolioUrl: cleanPortfolio,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPortfolioUrl('');
      setMessage('');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not submit your application right now. Please try again.');
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="careers" className="py-20 lg:py-28 border-b border-slate-800/70">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-400 mb-3">Join Our Team</p>
            <h2
              className="font-display font-bold text-white leading-tight text-balance"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)' }}
            >
              Build global digital products from anywhere
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Globe2 className="w-4 h-4 text-blue-400 shrink-0" />
            <span>100% Remote · Developers, Designers &amp; Marketers</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {OPEN_ROLES.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="gradient-border-subtle rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <p className="text-xs text-slate-400 mb-2">
                  <span>{item.department}</span>
                  <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                  <span>{item.engagement}</span>
                </p>
                <h3 className="font-display text-xl font-semibold text-white mb-2.5">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.summary}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-800/80">
                <span className="text-xs text-slate-500">{item.skills.join(' · ')}</span>
                <button
                  type="button"
                  onClick={() => openModalForRole(item.title)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-slate-800 hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Application Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="career-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#04070E]/80 backdrop-blur-sm"
              onClick={closeModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0C1222] border border-slate-700/80 p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h3 id="career-modal-title" className="font-display text-xl font-bold text-white">
                    Apply to Join Tolvexis
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Share your work and our leadership team will review it.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Close application modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {submitted ? (
                <div className="py-8 text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="font-display text-lg font-semibold text-white">
                    Application Received
                  </h4>
                  <p className="text-sm text-slate-400 max-w-sm mx-auto">
                    Thank you for applying for <span className="text-white">{role}</span>. Our team
                    reviews every portfolio and will reach out if there is a strong match.
                  </p>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="mt-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
                  <div>
                    <label htmlFor="career-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="career-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="career-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="career-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="career-role" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Role
                    </label>
                    <select
                      id="career-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white focus:border-blue-500 focus:outline-none"
                    >
                      {OPEN_ROLES.map((r) => (
                        <option key={r.title} value={r.title}>
                          {r.title}
                        </option>
                      ))}
                      <option value="General Remote Talent">General Remote Talent</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="career-portfolio" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Portfolio / GitHub / LinkedIn Link
                    </label>
                    <input
                      id="career-portfolio"
                      type="url"
                      required
                      maxLength={400}
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://github.com/yourhandle"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="career-message" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Message &amp; Experience
                    </label>
                    <textarea
                      id="career-message"
                      rows={4}
                      required
                      minLength={10}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly describe projects you've shipped and your availability."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none resize-none"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60 transition-all"
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
