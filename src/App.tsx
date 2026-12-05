import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  X,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Images,
  Mail,
  MapPin,
  Check,
} from 'lucide-react';
import { BRAND_LOGOS, COPY, DRAWERS, Lang, MediaItem, ProjectItem } from './data/portfolioData';

const WEB3FORMS_ACCESS_KEY = '219da2c5-8e42-4937-87d5-3ba6bf09c59f';

const SPANISH_COUNTRIES = new Set([
  'ES', 'MX', 'AR', 'CO', 'CL', 'PE', 'VE', 'EC', 'GT', 'CU',
  'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY', 'GQ', 'PR',
]);

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [openDrawer, setOpenDrawer] = useState<string | null>('01');
  const [isScrolled, setIsScrolled] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [lightbox, setLightbox] = useState<{
    title: string;
    items: MediaItem[];
    index: number;
  } | null>(null);

  const t = COPY[lang];

  // Auto-detect visitor country (ES for Spanish-speaking countries, EN otherwise)
  useEffect(() => {
    const savedLang = localStorage.getItem('noconoco_lang') as Lang | null;
    if (savedLang === 'en' || savedLang === 'es') {
      setLang(savedLang);
      return;
    }

    fetch('https://ipapi.co/country/')
      .then((res) => (res.ok ? res.text() : Promise.reject()))
      .then((countryCode) => {
        const code = countryCode.trim().toUpperCase();
        if (SPANISH_COUNTRIES.has(code)) {
          setLang('es');
        }
      })
      .catch(() => {
        if (navigator.language?.toLowerCase().startsWith('es')) {
          setLang('es');
        }
      });
  }, []);

  const handleLanguageChange = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('noconoco_lang', newLang);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 110);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('submitting');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `noconoco.es Inquiry from ${contactForm.name}`,
          from_name: 'noconoco Website',
          name: contactForm.name,
          email: contactForm.email,
          message: contactForm.subject,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setFormStatus('success');
        setContactForm({ name: '', email: '', subject: '' });
      } else {
        setFormStatus('error');
      }
    } catch {
      setFormStatus('error');
    }
  };

  const toggleDrawer = (num: string) => {
    setOpenDrawer((prev) => (prev === num ? null : num));
  };

  const handleProjectClick = (project: ProjectItem) => {
    if (project.actionType === 'external' && project.externalUrl) {
      window.open(project.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (project.media && project.media.length > 0) {
      setLightbox({
        title: project.title,
        items: project.media,
        index: 0,
      });
    }
  };

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const prevMedia = useCallback(() => {
    setLightbox((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        index: (prev.index - 1 + prev.items.length) % prev.items.length,
      };
    });
  }, []);

  const nextMedia = useCallback(() => {
    setLightbox((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        index: (prev.index + 1) % prev.items.length,
      };
    });
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevMedia();
      if (e.key === 'ArrowRight') nextMedia();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, closeLightbox, prevMedia, nextMedia]);

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#0F1E36] font-sans overflow-x-hidden">
      {/* Top Fixed Header - Always locked at the top */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#F6F3EC]/95 backdrop-blur-md border-b border-[#0F1E36]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2">
          <a href="#" className="flex flex-col leading-none group shrink-0">
            <span className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F1E36]">
              noco<span className="text-[#D46A38]">noco</span>
            </span>
            <span className="hidden sm:block text-[9px] tracking-[0.18em] uppercase text-[#0F1E36]/60 mt-1">
              {lang === 'en' ? 'Turning Challenges Into Results' : 'Convertimos retos en resultados'}
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#0F1E36]/80">
            <a href="#methodology" className="hover:text-[#D46A38] transition-colors">
              {t.nav.methodology}
            </a>
            <a href="#capabilities" className="hover:text-[#D46A38] transition-colors">
              {t.nav.capabilities}
            </a>
            <a href="#experience" className="hover:text-[#D46A38] transition-colors">
              {t.nav.experience}
            </a>
            <a href="#contact" className="hover:text-[#D46A38] transition-colors">
              {t.nav.contact}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <div className="flex items-center bg-[#0F1E36]/5 p-0.5 sm:p-1 rounded-full border border-[#0F1E36]/10 text-[11px] sm:text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={`px-2 sm:px-2.5 py-1 rounded-full transition-all ${
                  lang === 'en'
                    ? 'bg-[#0F1E36] text-[#F6F3EC]'
                    : 'text-[#0F1E36]/60 hover:text-[#0F1E36]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('es')}
                className={`px-2 sm:px-2.5 py-1 rounded-full transition-all ${
                  lang === 'es'
                    ? 'bg-[#0F1E36] text-[#F6F3EC]'
                    : 'text-[#0F1E36]/60 hover:text-[#0F1E36]'
                }`}
              >
                ES
              </button>
            </div>

            <a
              href="#contact"
              className="squircle-pill bg-[#D46A38] text-[#F6F3EC] hover:bg-[#0F1E36] transition-colors px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap shadow-xs"
            >
              {t.nav.cta}
            </a>
          </div>
        </div>
      </header>

      {/* Centered Brand Opening Banner - Static & Clean */}
      <div className="w-full pt-16 sm:pt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-8 sm:pt-10 pb-0 flex flex-col items-center justify-center text-center">
          <div className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight text-[#0F1E36] leading-none">
            noco<span className="text-[#D46A38]">noco</span>
          </div>
         <p
            className={`mt-1 sm:mt-1.5 text-[10px] sm:text-sm font-semibold uppercase text-[#0F1E36]/65 ${
              lang === 'en' ? 'tracking-[0.28em]' : 'tracking-[0.22em]'
            }`}
          >
            {lang === 'en' ? 'Turning Challenges Into Results' : 'Convertimos retos en resultados'}
          </p>
        </div>
      </div>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 pt-8 sm:pt-10 pb-8 md:pb-10">
        <h1 className="text-[32px] sm:text-5xl md:text-6xl font-semibold tracking-tight text-[#0F1E36] max-w-4xl leading-[1.12]">
          {t.hero.headline}
        </h1>
        <p className="mt-4 sm:mt-5 text-base sm:text-lg md:text-xl text-[#0F1E36]/75 max-w-2xl leading-relaxed font-normal">
          {t.hero.subheadline}
        </p>
        <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <a
            href="#capabilities"
            className="squircle-pill bg-[#0F1E36] text-[#F6F3EC] hover:bg-[#D46A38] transition-colors px-7 py-3.5 text-sm font-medium inline-flex items-center justify-center gap-2"
          >
            {t.hero.primaryCta}
            <ArrowUpRight className="w-4 h-4" />
          </a>
          <a
            href="#contact"
            className="squircle-pill border border-[#0F1E36]/20 text-[#0F1E36] hover:border-[#0F1E36] transition-colors px-7 py-3.5 text-sm font-medium text-center"
          >
            {t.hero.secondaryCta}
          </a>
        </div>
      </section>

      {/* Selected Brand Experience Marquee */}
      <section id="experience" className="max-w-6xl mx-auto px-5 sm:px-6 pb-10">
        <div className="border-t border-b border-[#0F1E36]/12 pt-6 pb-5 sm:pt-7 sm:pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 mb-4">
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#D46A38]">
              {t.experience.eyebrow}
            </p>
            <p className="text-xs text-[#0F1E36]/60">{t.experience.caption}</p>
          </div>

          <div
            className="marquee-wrapper relative w-full overflow-hidden"
            style={{
              maskImage:
                'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
            }}
          >
            <div className="flex w-max animate-marquee items-center gap-10 sm:gap-16 py-2">
              {[...BRAND_LOGOS, ...BRAND_LOGOS].map((logo, idx) => (
                <div
                  key={`${logo.name}-${idx}`}
                  className="h-10 sm:h-12 flex items-center justify-center shrink-0"
                >
                  <img
                    src={logo.src}
                    alt={logo.name}
                    style={{ height: `${logo.height ?? 32}px` }}
                    className="w-auto object-contain grayscale contrast-125 mix-blend-multiply opacity-85 hover:opacity-100 transition-opacity"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Methodology Section */}
      <section id="methodology" className="max-w-6xl mx-auto px-5 sm:px-6 pt-0 pb-10">
        <div>
          <p className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#D46A38] mb-2">
            {t.methodology.eyebrow}
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold text-[#0F1E36] mb-6 sm:mb-7">
            {t.methodology.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {t.methodology.steps.map((step) => (
              <div
                key={step.num}
                className="squircle-card bg-white/60 border border-[#0F1E36]/10 p-6 sm:p-7"
              >
                <span className="text-xs font-semibold tracking-widest text-[#D46A38]">
                  {step.num}
                </span>
                <h3 className="text-lg font-semibold text-[#0F1E36] mt-1.5 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[#0F1E36]/70 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities & 4 Interactive Drawers (Dark Navy Squircle Container) */}
      <section id="capabilities" className="max-w-6xl mx-auto px-3 sm:px-6 pb-10">
        <div className="squircle-panel bg-[#0F1E36] text-[#F6F3EC] px-4 py-10 sm:px-12 sm:py-14 shadow-xl">
          <div className="max-w-2xl mb-8 sm:mb-10 px-1 sm:px-0">
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#D46A38] mb-2.5 sm:mb-3">
              {t.capabilities.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F6F3EC]">
              {t.capabilities.title}
            </h2>
            <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#F6F3EC]/70 leading-relaxed">
              {t.capabilities.subtitle}
            </p>
          </div>

          <div className="divide-y divide-[#F6F3EC]/20 border-t border-b border-[#F6F3EC]/20">
            {DRAWERS.map((drawer) => {
              const isOpen = openDrawer === drawer.number;
              return (
                <div key={drawer.number} className="py-6 sm:py-8">
                  <button
                    type="button"
                    onClick={() => toggleDrawer(drawer.number)}
                    aria-expanded={isOpen}
                    className="w-full text-left flex items-start sm:items-center justify-between gap-3 sm:gap-4 group px-1 sm:px-0"
                  >
                    <div className="flex items-baseline gap-3 sm:gap-6">
                      <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#D46A38] shrink-0">
                        {drawer.number}.
                      </span>
                      <div>
                        <h3
                          className={`text-lg sm:text-2xl font-medium tracking-tight transition-colors ${
                            isOpen
                              ? 'text-[#D46A38]'
                              : 'text-[#F6F3EC] group-hover:text-[#D46A38]'
                          }`}
                        >
                          {drawer.title[lang]}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm text-[#F6F3EC]/70 max-w-2xl leading-relaxed">
                          {drawer.summary[lang]}
                        </p>
                      </div>
                    </div>

                    {/* Clear Interactive Action Pill + Plus Icon */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline-block text-[11px] font-semibold tracking-wider uppercase text-[#D46A38]/90 group-hover:text-[#D46A38]">
                        {isOpen
                          ? lang === 'en'
                            ? 'Close'
                            : 'Cerrar'
                          : lang === 'en'
                          ? 'Explore'
                          : 'Ver'}
                      </span>
                      <span
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isOpen
                            ? 'bg-[#D46A38] text-[#F6F3EC] rotate-45 shadow-sm'
                            : 'bg-[#D46A38]/20 border border-[#D46A38]/70 text-[#D46A38] group-hover:bg-[#D46A38] group-hover:text-[#F6F3EC]'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </span>
                    </div>
                  </button>

                  {/* Drawer Content */}
                  {isOpen && (
                    <div className="mt-6 sm:mt-8 pl-0 sm:pl-10 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      {drawer.projects.map((project) => {
                        const badgeText =
                          project.actionType === 'external'
                            ? t.capabilities.badges.external
                            : project.actionType === 'video'
                            ? t.capabilities.badges.video
                            : `${t.capabilities.badges.lightbox} (${project.media?.length ?? 1})`;

                        return (
                          <article
                            key={project.id}
                            onClick={() => handleProjectClick(project)}
                            className="squircle-card bg-[#162846] border border-[#F6F3EC]/10 hover:border-[#D46A38]/60 transition-all p-4 sm:p-6 flex flex-col justify-between cursor-pointer group"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D46A38]">
                                  {project.tag[lang]}
                                </span>
                              </div>
                              <h4 className="text-base sm:text-lg font-semibold text-[#F6F3EC] group-hover:text-[#D46A38] transition-colors">
                                {project.title}
                              </h4>
                              <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#F6F3EC]/70 leading-relaxed">
                                {project.description[lang]}
                              </p>
                            </div>

                            {/* Clean Preview Frame */}
                            <div className="mt-4 sm:mt-5">
                              <div
                                className={`squircle-thumb relative w-full aspect-[16/10] overflow-hidden border border-[#F6F3EC]/10 ${
                                  project.coverFit === 'contain'
                                    ? 'bg-[#F6F3EC] p-6 sm:p-8 flex items-center justify-center'
                                    : 'bg-[#0B1628]'
                                }`}
                              >
                                <img
                                  src={project.coverSrc}
                                  alt={project.title}
                                  className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                                    project.coverFit === 'contain'
                                      ? 'object-contain max-h-20 sm:max-h-24'
                                      : `object-cover ${project.coverFocal ?? 'object-top'}`
                                  }`}
                                />
                              </div>

                              {/* Subtle Action Footer */}
                              <div className="mt-3 sm:mt-3.5 flex items-center justify-between text-xs font-medium text-[#F6F3EC]/75 group-hover:text-[#D46A38] transition-colors">
                                <span className="inline-flex items-center gap-1.5">
                                  {project.actionType === 'external' && (
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  )}
                                  {project.actionType === 'video' && (
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                  )}
                                  {project.actionType === 'lightbox' && (
                                    <Images className="w-3.5 h-3.5" />
                                  )}
                                  {badgeText}
                                </span>
                                <span className="opacity-60 group-hover:opacity-100 transition-opacity">
                                  ↗
                                </span>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section (Terracotta Squircle Box with Direct Automated Form) */}
      <section id="contact" className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-16">
        <div className="squircle-card bg-[#D46A38] text-[#F6F3EC] p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center shadow-lg">
          {/* Left Column: Copy + Direct Email */}
          <div className="lg:col-span-6">
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#F6F3EC]/85 mb-2.5 sm:mb-3">
              {t.contact.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#F6F3EC]">
              {t.contact.title}
            </h2>
            <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#F6F3EC]/90 leading-relaxed">
              {t.contact.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${t.contact.emailLabel}`}
                className="squircle-pill bg-[#0F1E36]/15 hover:bg-[#0F1E36]/25 border border-[#F6F3EC]/25 text-[#F6F3EC] transition-colors px-4 py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-2"
              >
                <Mail className="w-3.5 h-3.5" />
                {t.contact.emailLabel}
              </a>

              <div className="flex items-center gap-1.5 text-xs font-medium text-[#F6F3EC]/90">
                <MapPin className="w-3.5 h-3.5 text-[#F6F3EC] shrink-0" />
                <span>{t.contact.location}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Compact Automated Inquiry Form */}
          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-6 squircle-card bg-[#0F1E36]/12 border border-[#F6F3EC]/20 p-5 sm:p-6 flex flex-col gap-3"
          >
            {formStatus === 'success' ? (
              <div className="py-6 text-center flex flex-col items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-[#0F1E36] text-[#F6F3EC] flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <p className="text-base font-semibold text-[#F6F3EC]">
                  {lang === 'en' ? 'Message sent successfully.' : 'Mensaje enviado correctamente.'}
                </p>
                <p className="text-xs text-[#F6F3EC]/85 max-w-xs">
                  {lang === 'en'
                    ? "Thank you for reaching out. We'll get back to you shortly."
                    : 'Gracias por escribirnos. Nos pondremos en contacto contigo pronto.'}
                </p>
                <button
                  type="button"
                  onClick={() => setFormStatus('idle')}
                  className="mt-2 text-xs underline text-[#F6F3EC]/90 hover:text-[#F6F3EC]"
                >
                  {lang === 'en' ? 'Send another message' : 'Enviar otro mensaje'}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder={t.contact.form.namePlaceholder}
                    className="w-full rounded-xl bg-[#F6F3EC] text-[#0F1E36] placeholder-[#0F1E36]/50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1E36]"
                  />
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder={t.contact.form.emailPlaceholder}
                    className="w-full rounded-xl bg-[#F6F3EC] text-[#0F1E36] placeholder-[#0F1E36]/50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1E36]"
                  />
                </div>

                <input
                  type="text"
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  placeholder={t.contact.form.subjectPlaceholder}
                  className="w-full rounded-xl bg-[#F6F3EC] text-[#0F1E36] placeholder-[#0F1E36]/50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1E36]"
                />

                {formStatus === 'error' && (
                  <p className="text-xs text-[#F6F3EC] bg-[#0F1E36]/30 rounded-lg px-3 py-2">
                    {lang === 'en'
                      ? 'Something went wrong. Please try again or email hola@noconoco.es directly.'
                      : 'Hubo un error al enviar. Inténtalo de nuevo o escribe a hola@noconoco.es.'}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={formStatus === 'submitting'}
                  className="mt-1 squircle-pill bg-[#0F1E36] text-[#F6F3EC] hover:bg-[#0F1E36]/90 disabled:opacity-60 transition-colors px-6 py-3 text-sm font-medium inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  {formStatus === 'submitting'
                    ? lang === 'en'
                      ? 'Sending...'
                      : 'Enviando...'
                    : t.contact.form.submitLabel}
                </button>
              </>
            )}
          </form>
        </div>

        <footer className="mt-8 sm:mt-10 pt-6 border-t border-[#0F1E36]/10 flex flex-col sm:flex-row items-center justify-between text-xs text-[#0F1E36]/55 gap-2">
          <span>{t.footer.rights}</span>
          <span>noconoco.es</span>
        </footer>
      </section>

      {/* True Dark-Backdrop Lightbox (YouTube & Full Uncropped Media) */}
      {lightbox && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-[#08101E]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl flex flex-col items-center"
          >
            {/* Top Bar */}
            <div className="w-full flex items-center justify-between text-[#F6F3EC] mb-3 sm:mb-4 px-1 gap-3">
              <div>
                <h3 className="text-sm sm:text-lg font-semibold">{lightbox.title}</h3>
                <p className="text-[11px] sm:text-xs text-[#F6F3EC]/70">
                  {lightbox.items[lightbox.index].caption[lang]}
                </p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F6F3EC]/10 hover:bg-[#D46A38] text-[#F6F3EC] flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Media Stage + External Navigation Buttons */}
            <div className="w-full flex items-center justify-center gap-2 sm:gap-5">
              {lightbox.items.length > 1 && (
                <button
                  type="button"
                  onClick={prevMedia}
                  aria-label="Previous"
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#F6F3EC]/12 hover:bg-[#D46A38] text-[#F6F3EC] flex items-center justify-center shrink-0 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <div className="squircle-thumb bg-[#0B1628] border border-[#F6F3EC]/15 overflow-hidden flex items-center justify-center max-h-[75vh] w-full">
                {lightbox.items[lightbox.index].type === 'video' ? (
                  <div className="w-full aspect-video max-h-[75vh]">
                    <iframe
                      src={lightbox.items[lightbox.index].src}
                      title={lightbox.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                ) : (
                  <img
                    src={lightbox.items[lightbox.index].src}
                    alt={lightbox.items[lightbox.index].caption[lang]}
                    className="max-h-[75vh] w-auto max-w-full object-contain"
                  />
                )}
              </div>

              {lightbox.items.length > 1 && (
                <button
                  type="button"
                  onClick={nextMedia}
                  aria-label="Next"
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#F6F3EC]/12 hover:bg-[#D46A38] text-[#F6F3EC] flex items-center justify-center shrink-0 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Counter Pill */}
            {lightbox.items.length > 1 && (
              <div className="mt-3 sm:mt-4 px-3.5 py-1 rounded-full bg-[#F6F3EC]/10 text-xs font-medium text-[#F6F3EC]/80">
                {lightbox.index + 1} / {lightbox.items.length}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
