import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Head } from 'vite-react-ssg';
import QrCodeSvg from '../components/QrCodeSvg';
import { downloadVCard } from '../lib/vcard';

const DIRECT_CHANNELS = [
  {
    label: 'Email',
    value: 'muhaiminsalay@gmail.com',
    href: 'mailto:muhaiminsalay@gmail.com',
    icon: 'bi-envelope',
  },
  {
    label: 'Phone & Direct Call',
    value: '+233 53 576 0503',
    href: 'tel:+233535760503',
    icon: 'bi-telephone',
  },
  {
    label: 'WhatsApp',
    value: 'wa.me/233535760503',
    href: 'https://wa.me/233535760503/',
    icon: 'bi-whatsapp',
    external: true,
  },
  {
    label: 'GitHub',
    value: 'github.com/heli-toon',
    href: 'https://www.github.com/heli-toon',
    icon: 'bi-github',
    external: true,
  },
  {
    label: 'LinkedIn',
    value: 'in/muhaimin-salay-a653b6299',
    href: 'https://www.linkedin.com/in/muhaimin-salay-a653b6299/',
    icon: 'bi-linkedin',
    external: true,
  },
  {
    label: 'X (Twitter)',
    value: '@SalayAbdul',
    href: 'https://x.com/SalayAbdul',
    icon: 'bi-twitter-x',
    external: true,
  },
  {
    label: 'Instagram',
    value: '@muhaiminsalay',
    href: 'https://www.instagram.com/muhaiminsalay/',
    icon: 'bi-instagram',
    external: true,
  },
  {
    label: 'Playroom Games',
    value: 'games.muhaiminsalay.tech',
    href: 'https://games.muhaiminsalay.tech/',
    icon: 'bi-controller',
    external: true,
  },
];

const CARD_URL = 'https://www.muhaiminsalay.tech/card';
const OBSIDIAN_SURFACE: React.CSSProperties = {
  background:
    'radial-gradient(120% 90% at 15% 10%, #1d1a1f 0%, #0d0d11 55%, #070709 100%)',
  border: '1px solid rgba(246, 112, 13, 0.34)',
};

export default function BusinessCard() {
  const [isFlipped, setIsFlipped] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(true);
  const [vcardSaved, setVcardSaved] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setTiltEnabled(false);
    }
  }, []);

  const resetTilt = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
    el.style.setProperty('--sheen-opacity', '0');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || e.pointerType === 'touch') return;
    const el = stageRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));

    const rotateY = (clampedX - 0.5) * 16;
    const rotateX = (0.5 - clampedY) * 12;

    el.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(clampedX * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(clampedY * 100).toFixed(1)}%`);
    el.style.setProperty('--sheen-opacity', '1');
  };

  const handleCardSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button')) return;
    setIsFlipped((prev) => !prev);
  };

  const handleSaveVCard = () => {
    downloadVCard();
    setVcardSaved(true);
    window.setTimeout(() => setVcardSaved(false), 2600);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Salay Abdul Muhaimin Kanton — Business Card',
          text: 'Websites, web apps, and desktop tools for businesses · Accra, Ghana',
          url: CARD_URL,
        });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(CARD_URL);
      setShareFeedback('Link copied');
      window.setTimeout(() => setShareFeedback(null), 2200);
    } catch {
      setShareFeedback(null);
    }
  };

  return (
    <>
      <Head>
        <title>Salay Abdul Muhaimin Kanton | Business Card</title>
        <meta
          name="description"
          content="Digital business card for Salay Abdul Muhaimin Kanton — websites, web apps, and desktop tools for businesses in Accra, Ghana."
        />
      </Head>
      <main className="no-print relative min-h-screen bg-[#07070a] text-gray-100 pt-24 pb-20 overflow-x-clip">
        {/* Ambient architectural desk spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div
            className="absolute left-1/2 top-24 -translate-x-1/2 w-[820px] h-[520px] rounded-full opacity-25 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(246,112,13,0.24) 0%, rgba(234,53,0,0.08) 45%, transparent 72%)',
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          {/* Header */}
          <header className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Salay Abdul Muhaimin Kanton
            </h1>
            <p className="mt-3 text-sm sm:text-base text-gray-300 leading-relaxed">
              Websites, web apps &amp; desktop tools for businesses &middot; Accra, Ghana
            </p>
          </header>

          {/* 3D Interactive Obsidian Foil Calling Card */}
          <section aria-label="Interactive business card" className="max-w-[580px] mx-auto">
            <div
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={resetTilt}
              onClick={handleCardSurfaceClick}
              style={
                {
                  '--rx': '0deg',
                  '--ry': '0deg',
                  '--mx': '50%',
                  '--my': '50%',
                  '--sheen-opacity': '0',
                } as React.CSSProperties
              }
              className="card-perspective group cursor-pointer select-none"
            >
              {/* Tilt wrapper */}
              <div
                className="transition-transform duration-300 ease-out will-change-transform"
                style={{
                  transform: tiltEnabled
                    ? 'rotateX(var(--rx)) rotateY(var(--ry))'
                    : 'none',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Flip wrapper */}
                <div
                  className="card-preserve-3d relative w-full min-h-[280px] sm:min-h-0 sm:aspect-[1.75/1] transition-transform duration-700"
                  style={{
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* ================= FRONT FACE ================= */}
                  <div
                    aria-hidden={isFlipped}
                    className="card-backface-hidden absolute inset-0 rounded-2xl overflow-hidden shadow-[0_32px_70px_-18px_rgba(0,0,0,0.85),0_8px_24px_-6px_rgba(0,0,0,0.6)] text-[#f8f4ec]"
                    style={OBSIDIAN_SURFACE}
                  >
                    {/* Fine cardstock fiber grain */}
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.06] mix-blend-overlay"
                    >
                      <filter id="card-paper-grain-front">
                        <feTurbulence
                          type="fractalNoise"
                          baseFrequency="0.85"
                          numOctaves="3"
                          stitchTiles="stitch"
                        />
                      </filter>
                      <rect
                        width="100%"
                        height="100%"
                        filter="url(#card-paper-grain-front)"
                      />
                    </svg>

                    {/* Pointer-tracked copper foil sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        opacity: 'var(--sheen-opacity)',
                        background:
                          'radial-gradient(420px circle at var(--mx) var(--my), rgba(246, 112, 13, 0.16), transparent 62%)',
                      }}
                    />

                    {/* Hairline copper registration frame */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 sm:inset-4 rounded-xl border border-[#f6700d]/30"
                    />

                    {/* Card Content */}
                    <div className="relative h-full flex flex-col justify-between p-5 sm:p-8">
                      {/* Top Bar: Crest + Location */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-full flex items-center justify-center p-1.5 border border-[#f6700d]/35">
                            <img
                              src="/images/logo.webp"
                              alt="Salay Monogram"
                              className="h-full w-full object-contain rounded-full"
                              width={40}
                              height={40}
                            />
                          </div>
                          <div>
                            <div className="text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#f6700d]">
                              Salayverse
                            </div>
                            <div className="text-[11px] text-[#b5aea2]">
                              Software &amp; Systems
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="hidden sm:inline text-[11px] font-medium tracking-[0.18em] uppercase text-[#b5aea2]">
                            ACCRA &middot; GH
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsFlipped(true)}
                            tabIndex={isFlipped ? -1 : 0}
                            aria-label="Turn card to reverse side"
                            title="Turn card over"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-full border bg-white/[0.04] border-white/15 text-[#e7e1d6] hover:border-[#f6700d] hover:text-[#f6700d] transition-colors cursor-pointer"
                          >
                            <i className="bi bi-arrow-repeat text-sm" />
                          </button>
                        </div>
                      </div>

                      {/* Center Nameplate */}
                      <div className="my-auto py-1">
                        <h2 className="text-2xl sm:text-[2.1rem] leading-[1.08] font-bold tracking-tight text-[#f8f4ec]">
                          Salay Abdul
                          <span className="block">Muhaimin Kanton</span>
                        </h2>
                        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm font-medium tracking-wide text-[#f6700d]">
                          Websites, Web Apps &amp; Desktop Tools
                        </p>
                      </div>

                      {/* Bottom Contact Strip */}
                      <div className="pt-3 border-t border-[#f6700d]/25 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11px] sm:text-xs">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <a
                            href="mailto:muhaiminsalay@gmail.com"
                            tabIndex={isFlipped ? -1 : 0}
                            className="inline-flex items-center gap-1.5 hover:underline underline-offset-4 text-[#f8f4ec]"
                          >
                            <i className="bi bi-envelope text-[11px] text-[#f6700d]" />
                            <span>muhaiminsalay@gmail.com</span>
                          </a>
                          <a
                            href="tel:+233535760503"
                            tabIndex={isFlipped ? -1 : 0}
                            className="inline-flex items-center gap-1.5 tabular-nums hover:underline underline-offset-4 text-[#b5aea2]"
                          >
                            <i className="bi bi-telephone text-[11px] text-[#f6700d]" />
                            <span>+233 53 576 0503</span>
                          </a>
                        </div>

                        <span className="hidden sm:inline text-[11px] text-[#b5aea2]">
                          muhaiminsalay.tech
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ================= BACK FACE ================= */}
                  <div
                    aria-hidden={!isFlipped}
                    className="card-backface-hidden absolute inset-0 rounded-2xl overflow-hidden shadow-[0_32px_70px_-18px_rgba(0,0,0,0.85),0_8px_24px_-6px_rgba(0,0,0,0.6)] text-[#f8f4ec]"
                    style={{
                      ...OBSIDIAN_SURFACE,
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    {/* Fine cardstock fiber grain */}
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.06] mix-blend-overlay"
                    >
                      <filter id="card-paper-grain-back">
                        <feTurbulence
                          type="fractalNoise"
                          baseFrequency="0.85"
                          numOctaves="3"
                          stitchTiles="stitch"
                        />
                      </filter>
                      <rect
                        width="100%"
                        height="100%"
                        filter="url(#card-paper-grain-back)"
                      />
                    </svg>

                    {/* Pointer-tracked copper foil sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        opacity: 'var(--sheen-opacity)',
                        background:
                          'radial-gradient(420px circle at var(--mx) var(--my), rgba(246, 112, 13, 0.16), transparent 62%)',
                      }}
                    />

                    {/* Hairline copper registration frame */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 sm:inset-4 rounded-xl border border-[#f6700d]/30"
                    />

                    <div className="relative h-full flex items-stretch justify-between gap-4 sm:gap-6 p-5 sm:p-8">
                      {/* Left Column: Craft & Links */}
                      <div className="flex flex-col justify-between min-w-0 flex-1">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#f6700d]">
                              Credentials &amp; Index
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsFlipped(false)}
                              tabIndex={isFlipped ? 0 : -1}
                              aria-label="Turn card back to front side"
                              title="Turn card to front"
                              className="sm:hidden inline-flex items-center justify-center h-7 w-7 rounded-full border bg-white/[0.04] border-white/15 text-[#e7e1d6]"
                            >
                              <i className="bi bi-arrow-repeat text-xs" />
                            </button>
                          </div>

                          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#f8f4ec]">
                            Websites, web apps, desktop tools, and APIs for businesses.
                          </p>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {['React', 'Django', 'Flask', 'Python', 'TypeScript', 'Electron'].map(
                              (tech) => (
                                <span
                                  key={tech}
                                  className="px-2 py-0.5 text-[10px] sm:text-[11px] rounded border bg-white/[0.04] border-white/10 text-[#e7e1d6]"
                                >
                                  {tech}
                                </span>
                              )
                            )}
                          </div>
                        </div>

                        {/* Quick Destination Links */}
                        <div className="pt-3 border-t border-[#f6700d]/25 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] sm:text-xs">
                          <Link
                            to="/portfolio"
                            tabIndex={isFlipped ? 0 : -1}
                            className="inline-flex items-center gap-1 hover:underline underline-offset-4 text-[#f8f4ec]"
                          >
                            <span>Portfolio</span>
                            <i className="bi bi-arrow-up-right text-[10px] text-[#f6700d]" />
                          </Link>
                          <Link
                            to="/salayverse"
                            tabIndex={isFlipped ? 0 : -1}
                            className="inline-flex items-center gap-1 hover:underline underline-offset-4 text-[#f8f4ec]"
                          >
                            <span>Salayverse</span>
                            <i className="bi bi-arrow-up-right text-[10px] text-[#f6700d]" />
                          </Link>
                          <a
                            href="https://www.github.com/heli-toon"
                            target="_blank"
                            rel="noreferrer noopener"
                            tabIndex={isFlipped ? 0 : -1}
                            className="inline-flex items-center gap-1 hover:underline underline-offset-4 text-[#f8f4ec]"
                          >
                            <span>GitHub</span>
                            <i className="bi bi-arrow-up-right text-[10px] text-[#f6700d]" />
                          </a>
                          <a
                            href="https://www.linkedin.com/in/muhaimin-salay-a653b6299/"
                            target="_blank"
                            rel="noreferrer noopener"
                            tabIndex={isFlipped ? 0 : -1}
                            className="inline-flex items-center gap-1 hover:underline underline-offset-4 text-[#f8f4ec]"
                          >
                            <span>LinkedIn</span>
                            <i className="bi bi-arrow-up-right text-[10px] text-[#f6700d]" />
                          </a>
                        </div>
                      </div>

                      {/* Right Column: Real Scannable QR Pass */}
                      <div className="flex flex-col items-end justify-between shrink-0">
                        <button
                          type="button"
                          onClick={() => setIsFlipped(false)}
                          tabIndex={isFlipped ? 0 : -1}
                          aria-label="Turn card back to front side"
                          title="Turn card to front"
                          className="hidden sm:inline-flex items-center justify-center h-8 w-8 rounded-full border bg-white/[0.04] border-white/15 text-[#e7e1d6] hover:border-[#f6700d] hover:text-[#f6700d] transition-colors cursor-pointer"
                        >
                          <i className="bi bi-arrow-repeat text-sm" />
                        </button>

                        <div className="flex flex-col items-center">
                          <div className="w-[84px] h-[84px] sm:w-[116px] sm:h-[116px] rounded-lg overflow-hidden shadow-sm border border-[#f6700d]/35">
                            <QrCodeSvg
                              value={CARD_URL}
                              darkColor="#0e0e12"
                              lightColor="#f8f4ec"
                              label="QR code linking to Muhaimin Salay digital business card"
                            />
                          </div>
                          <span className="mt-1.5 text-[9px] sm:text-[10px] tracking-[0.14em] uppercase tabular-nums text-[#b5aea2]">
                            5.6037°N &middot; 0.1870°W
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Minimal Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSaveVCard}
                className="inline-flex items-center gap-2 rounded-lg bg-[#f6700d] hover:bg-[#EA3500] text-black font-semibold px-5 py-2.5 text-sm transition-colors shadow-lg shadow-[#f6700d]/15 cursor-pointer"
              >
                <i
                  className={`bi ${vcardSaved ? 'bi-check2-circle' : 'bi-person-plus'} text-base`}
                />
                <span>{vcardSaved ? 'Contact Saved (.vcf)' : 'Save Contact'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] hover:border-[#f6700d] hover:text-[#f6700d] text-white px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer"
              >
                <i className="bi bi-arrow-repeat text-base" />
                <span>{isFlipped ? 'View Front' : 'Turn Over'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] hover:border-[#f6700d] hover:text-[#f6700d] text-white px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer"
              >
                <i className="bi bi-share text-sm" />
                <span>{shareFeedback ?? 'Share'}</span>
              </button>
            </div>
          </section>

          {/* Dossier & Direct Channels Ledger */}
          <section
            aria-label="Credentials and direct channels"
            className="mt-20 pt-14 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
          >
            {/* Left Column: Portrait + Dossier */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-5">
                <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl overflow-hidden border border-[#f6700d]/35 bg-[#121216] shrink-0">
                  <img
                    src="/menobackground.png"
                    alt="Portrait of Salay Abdul Muhaimin Kanton"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    About the Creator
                  </h2>
                  <p className="mt-1 text-sm text-[#f6700d] font-medium">
                    Accra, Ghana
                  </p>
                </div>
              </div>

              <p className="text-gray-300 text-sm sm:text-base leading-7 max-w-[65ch]">
                I build websites, web apps, and desktop tools for businesses
                using React, TypeScript, Django, Flask, Python, and Electron. I
                also worked on AI prototypes and data workflows at PwC Ghana as
                an advisory technology intern.
              </p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10 text-sm">
                <div>
                  <dt className="text-gray-400 text-xs uppercase tracking-wider">
                    Education
                  </dt>
                  <dd className="mt-1 text-gray-100 font-medium">
                    BSc. Data Science &amp; Analytics, GCTU
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-400 text-xs uppercase tracking-wider">
                    Recent Role
                  </dt>
                  <dd className="mt-1 text-gray-100 font-medium">
                    Advisory Tech Intern, PwC Ghana
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="/Abdul_Muhaimin_Salay_Kanton_Resume.pdf"
                  target="_blank"
                  rel="noreferrer noopener"
                  download
                  className="inline-flex items-center gap-2 rounded-lg border border-[#f6700d]/60 bg-[#f6700d]/10 hover:bg-[#f6700d] text-[#f6700d] hover:text-black font-semibold px-4 py-2.5 text-sm transition-colors"
                >
                  <i className="bi bi-file-earmark-arrow-down text-base" />
                  <span>Download Resumé (PDF)</span>
                </a>
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 hover:border-white/40 text-gray-200 hover:text-white px-4 py-2.5 text-sm font-medium transition-colors"
                >
                  <span>Full Portfolio</span>
                  <i className="bi bi-arrow-right text-sm" />
                </Link>
              </div>
            </div>

            {/* Right Column: Hairline Directory of Direct Channels */}
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold text-white mb-4">
                Direct Channels
              </h2>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {DIRECT_CHANNELS.map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target={channel.external ? '_blank' : undefined}
                    rel={channel.external ? 'noreferrer noopener' : undefined}
                    className="flex items-center justify-between gap-4 py-3.5 group"
                  >
                    <span className="flex items-center gap-3.5 min-w-0 flex-1">
                      <span className="h-9 w-9 rounded-lg border border-white/10 bg-white/[0.03] group-hover:border-[#f6700d]/60 group-hover:bg-[#f6700d]/10 flex items-center justify-center transition-colors shrink-0">
                        <i className={`bi ${channel.icon} text-base text-[#f6700d]`} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs text-gray-400">
                          {channel.label}
                        </span>
                        <span className="block text-sm sm:text-base font-medium text-gray-100 group-hover:text-[#f6700d] transition-colors truncate">
                          {channel.value}
                        </span>
                      </span>
                    </span>

                    <span className="h-8 w-8 rounded-md flex items-center justify-center text-gray-400 group-hover:text-[#f6700d] transition-colors shrink-0">
                      <i className="bi bi-arrow-up-right text-sm" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ================= PRINT-ONLY CALLING CARD SHEET ================= */}
      <section className="hidden print:flex flex-col items-center justify-center gap-8 p-8 bg-white text-black min-h-screen">
        {/* Print Front (3.5in x 2in) */}
        <div
          className="w-[3.5in] h-[2in] border border-neutral-300 p-5 flex flex-col justify-between relative"
          style={{ breakInside: 'avoid' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#a33d00]">
              Salayverse
            </span>
            <span className="text-[8px] text-neutral-500">
              ACCRA &middot; GH
            </span>
          </div>
          <div>
            <p className="text-lg font-bold leading-tight text-neutral-900">
              Salay Abdul Muhaimin Kanton
            </p>
            <p className="text-[10px] font-medium text-[#a33d00] mt-0.5">
              Websites, Web Apps &amp; Desktop Tools
            </p>
          </div>
          <div className="pt-2 border-t border-neutral-200 flex items-center justify-between text-[8.5px] text-neutral-700">
            <span>muhaiminsalay@gmail.com</span>
            <span className="tabular-nums">+233 53 576 0503</span>
          </div>
        </div>

        {/* Print Back (3.5in x 2in) */}
        <div
          className="w-[3.5in] h-[2in] border border-neutral-300 p-5 flex items-center justify-between gap-4 relative"
          style={{ breakInside: 'avoid' }}
        >
          <div className="flex flex-col justify-between h-full">
            <div>
              <p className="text-[9px] font-semibold tracking-[0.18em] uppercase text-[#a33d00]">
                Digital Index
              </p>
              <p className="text-[9.5px] text-neutral-700 mt-1.5 leading-snug">
                React &middot; Django &middot; Flask &middot; Python &middot; TypeScript &middot; Electron
              </p>
            </div>
            <div className="text-[8.5px] text-neutral-600 space-y-0.5">
              <p>www.muhaiminsalay.tech/card</p>
              <p>github.com/heli-toon</p>
            </div>
          </div>
          <div className="w-[1in] h-[1in] shrink-0">
            <QrCodeSvg
              value={CARD_URL}
              darkColor="#111111"
              lightColor="#ffffff"
              label="Printable QR code"
            />
          </div>
        </div>
      </section>
    </>
  );
}
