import { useEffect, useRef, useState } from 'react';
import {
  motion, AnimatePresence, MotionConfig,
  useScroll, useTransform, useReducedMotion, useInView,
  useMotionValue, useMotionTemplate
} from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BookOpen, Users, Heart, Award, ShieldCheck, MapPin,
  ArrowRight, Phone, Trophy, Camera, Newspaper
} from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { cdn } from '../lib/cloudinary';
import { Eyebrow, Photo, Tilt, Wave, usePageMeta } from '../components/ui';

const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes sl-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.sl-track{animation:sl-marquee 30s linear infinite}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.95) 1.3px,transparent 1.3px);background-size:26px 26px;animation:sl-dots 5.5s linear infinite}
@media (prefers-reduced-motion:reduce){.sl-track,.sl-dots{animation:none}}
`;

const imgFallback = (id, w = 960) => `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;
const safeSpacePhoto = (src) =>
  !src || src.includes('photo-1523050854058-8df90110c9f1')
    ? imgFallback('photo-1588072432836-e10032774350', 800)
    : cdn(src, 800);

const pillarIcons = [Trophy, ShieldCheck, Heart];
const pillarLinks = [
  ['/academics', 'See P.L.E. results & pioneer stories'],
  ['/student-life', 'Discover sports, swimming & clubs'],
  ['/admissions#fees', 'View fees structure & requirements'],
];
const highlightIcons = [Users, Award, BookOpen];

const ease = [0.22, 1, 0.36, 1];
const rise = (i = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay: 0.12 * i, ease },
});
const inView = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay: 0.08 * i, ease },
});

function Rotator({ words }) {
  const list = words.length ? words : ['confidence'];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % list.length), 2200);
    return () => clearInterval(t);
  }, [list.length]);
  const word = list[i % list.length];
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={word}
        initial={{ y: '70%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '-70%', opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="inline-block italic text-brand-gold"
      >
        {word}
      </motion.span>
    </AnimatePresence>
  );
}

function WordToken({ children, progress, range, minOpacity }) {
  const opacity = useTransform(progress, range, [minOpacity, 1]);
  return <motion.span style={{ opacity }} className="inline-block mr-[0.25em]">{children}</motion.span>;
}
function AliveText({ text, className = '', minOpacity = 0.2 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.92', 'end 0.58'] });
  const tokens = String(text || '').split(' ').filter(Boolean);
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {tokens.map((w, i) => (
        <WordToken
          key={`${w}-${i}`}
          progress={scrollYProgress}
          range={[i / tokens.length, (i + 1) / tokens.length]}
          minOpacity={minOpacity}
        >
          {w}
        </WordToken>
      ))}
    </p>
  );
}

function CountUp({ value }) {
  const str = String(value ?? '');
  const match = str.match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : '';
  const ref = useRef(null);
  const visible = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [num, setNum] = useState(0);

  useEffect(() => {
    if (target === null || !visible) return undefined;
    if (reduce || target > 100) { setNum(target); return undefined; }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 900);
      setNum(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, visible, reduce]);

  if (target === null) return <span ref={ref}>{str}</span>;
  return <span ref={ref}>{visible ? `${num}${suffix}` : `0${suffix}`}</span>;
}

export default function Home() {
  const site = useSiteInfo();
  const p = usePage('home', pageDefaults.home);
  usePageMeta(
    `${site.fullName} | Wabigalo, Mityana`,
    `${site.fullName} in Wabigalo, Mityana (UNEB Centre No. ${site.unebCentre}). ${site.motto}.`
  );

  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const dotsShift = useTransform(scrollY, [0, 2200], [0, reduce ? 0 : -140]);

  const hx = useMotionValue(400), hy = useMotionValue(240);
  const heroSpot = useMotionTemplate`radial-gradient(520px circle at ${hx}px ${hy}px, rgba(251,191,36,0.16), transparent 65%)`;
  const onHeroMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    hx.set(e.clientX - r.left);
    hy.set(e.clientY - r.top);
  };

  const [honorTab, setHonorTab] = useState('2024');

  const mottoItems = [
    site.motto || 'Strive to Excel',
    `Since ${site.foundedYear || '2013'}`,
    `UNEB Centre ${site.unebCentre || '670212'}`,
    'Wabigalo, Mityana',
  ];

  const words = String(p.words || '')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean)
    .map((w) => (w.toLowerCase() === 'excellence' ? 'character' : w));

  const highlights = String(p.heroHighlights || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const pillars = Array.isArray(p.pillars) ? p.pillars : [];
  const spaces = Array.isArray(p.spaces) ? p.spaces : [];

  const pleStats = Array.isArray(p.pleStats) ? p.pleStats.filter((s) => s && (s.label || s.value)) : [];
  const results2024 = Array.isArray(p.pleResults2024) ? p.pleResults2024.filter((r) => r && r.name) : [];
  const results2020 = Array.isArray(p.pleResults2020) ? p.pleResults2020.filter((r) => r && r.name) : [];
  const activeResults = honorTab === '2024' ? results2024 : results2020;

  const headingParts = String(p.pleHeading || 'Proven P.L.E. Results & Pioneer Pride').split('&');
  const heroBg = p.heroBgPhoto || p.bandPhoto;

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <div className="sl bg-brand-cream text-brand-ink overflow-x-clip">

        {/* 1. HERO (Centered on Laptop/Tablet + Uncropped 16:9 Wide Photo on Phones) */}
        <section onMouseMove={onHeroMove} className="relative bg-brand-darkGreen text-white pt-[var(--nav-h,88px)] md:pt-44 lg:pt-48 pb-12 md:pb-24 lg:pb-28 md:min-h-[84vh] md:flex md:items-center overflow-hidden">
          {heroBg && (
            <img
              src={cdn(heroBg, 1600)}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="async"
              aria-hidden="true"
              className="hidden md:block absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
          <div
            style={{ background: 'radial-gradient(circle at center, rgba(11, 46, 29, 0.78) 0%, rgba(16, 79, 49, 0.68) 60%, rgba(11, 46, 29, 0.78) 100%)' }}
            className="hidden md:block absolute inset-0"
            aria-hidden="true"
          />
          <motion.div style={{ background: heroSpot }} className="hidden md:block pointer-events-none absolute inset-0" aria-hidden="true" />

          {heroBg && (
            <div className="relative md:hidden w-full aspect-[16/9] overflow-hidden bg-brand-darkGreen">
              <img
                src={cdn(heroBg, 960)}
                alt={`${site.fullName} campus`}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
              <div
                style={{ background: 'linear-gradient(to top, #104F31 4%, rgba(16, 79, 49, 0.25) 45%, transparent 100%)' }}
                className="absolute inset-0"
                aria-hidden="true"
              />
            </div>
          )}

          <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 md:pt-0">
            <div className="max-w-3xl mx-auto text-center">
              {p.badge && (
                <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full bg-brand-gold text-brand-ink px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold shadow-md">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75 animate-ping" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-orange" />
                  </span>
                  {p.badge}
                </motion.p>
              )}
              <motion.p {...rise(1)} className="disp mt-4 sm:mt-5 text-xl sm:text-3xl font-semibold text-brand-gold drop-shadow-xs">
                {site.fullName}
              </motion.p>
              <motion.h1 {...rise(1)} className="disp mt-2.5 text-3xl sm:text-5xl xl:text-[4rem] font-semibold leading-[1.08] drop-shadow-sm">
                Nurturing every child’s
                <span className="block h-[1.22em] overflow-hidden leading-[1.22]"><Rotator words={words} /></span>
                to excel.
              </motion.h1>
              <motion.p {...rise(2)} className="mt-4 sm:mt-6 text-sm sm:text-lg text-emerald-50/95 leading-relaxed max-w-2xl mx-auto">
                {p.heroText}
              </motion.p>
              <motion.div {...rise(3)} className="mt-6 sm:mt-8 flex flex-wrap justify-center gap-3">
                <Link to="/admissions" className="inline-flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-bold shadow-xl transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold">
                  Apply for admission <ArrowRight size={17} />
                </Link>
                <Link to="/academics" className="inline-flex items-center justify-center px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-semibold border border-white/50 bg-white/15 hover:bg-white/25 backdrop-blur-xs transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold">
                  Explore P.L.E. & Pioneers
                </Link>
              </motion.div>
              {highlights.length > 0 && (
                <motion.ul {...rise(4)} className="mt-7 sm:mt-10 pt-5 sm:pt-6 border-t border-white/20 flex flex-wrap justify-center gap-x-6 sm:gap-x-8 gap-y-2.5 text-xs sm:text-sm font-semibold text-emerald-50/95">
                  {highlights.map((t, idx) => {
                    const Icon = highlightIcons[idx % highlightIcons.length];
                    return <li key={t} className="flex items-center gap-2"><Icon className="w-4 h-4 sm:w-5 sm:h-5 text-brand-gold shrink-0" />{t}</li>;
                  })}
                </motion.ul>
              )}
            </div>
          </div>
        </section>

        {/* 2. MOTTO MARQUEE */}
        <div className="bg-brand-orange text-white py-3.5 sm:py-5 overflow-hidden" aria-hidden="true">
          <div className="sl-track flex w-max whitespace-nowrap">
            {[0, 1, 2, 3].map((k) => mottoItems.map((text, i) => (
              <span key={`${k}-${i}`} className="disp text-xl sm:text-3xl italic px-5 sm:px-6 flex items-center gap-10 sm:gap-12">
                {text} <span className="text-brand-gold not-italic">✦</span>
              </span>
            )))}
          </div>
        </div>

        {/* 3. CENTERED WELCOME (No lopsided gap on desktop + compact on phone) */}
        <section className="py-14 md:py-22 lg:py-28">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-orange">
              Welcome to {site.fullName}
            </p>
            <motion.h2 {...inView()} className="disp mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold leading-[1.12] text-brand-green">
              {p.welcomeTitle}
            </motion.h2>
            <div className="mt-6 space-y-4 text-base sm:text-lg text-brand-ink leading-relaxed max-w-3xl mx-auto">
              <AliveText text={p.welcomeP1} minOpacity={0.25} />
              <AliveText text={p.welcomeP2} className="text-brand-muted" minOpacity={0.30} />
            </div>
            <div className="mt-7">
              <Link to="/about" className="inline-flex items-center gap-2 rounded-full border border-brand-orange/40 bg-white hover:bg-brand-orange text-brand-orange hover:text-white px-6 py-3 text-sm sm:text-base font-bold shadow-xs transition-colors">
                Read our story & meet our team <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>

        {/* 4. P.L.E. & PIONEERS SPOTLIGHT */}
        <section className="py-14 md:py-22 lg:py-26 bg-white border-y border-brand-green/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <motion.div {...inView()} className="lg:col-span-6">
              <Eyebrow n="01">{p.pleEyebrow || `UNEB Sitting Centre No. ${site.unebCentre}`}</Eyebrow>
              <h2 className="disp mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight text-brand-ink">
                {headingParts.length > 1 ? (
                  <>
                    {headingParts[0]}&{' '}
                    <span className="text-brand-green italic">{headingParts.slice(1).join('&').trim()}</span>
                  </>
                ) : (
                  p.pleHeading
                )}
              </h2>
              <AliveText text={p.pleSummary} className="mt-3.5 text-sm sm:text-lg text-brand-muted leading-relaxed" minOpacity={0.25} />

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {pleStats.map((s) => (
                  <div key={s.label} className="rounded-2xl bg-brand-mint p-3 sm:p-4 text-center border border-brand-green/10 min-w-0">
                    <span className="disp block text-xl sm:text-2xl font-bold text-brand-green tabular-nums leading-tight break-words">
                      <CountUp value={s.value} />
                    </span>
                    <span className="mt-1 block text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-brand-muted leading-snug">{s.label}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 sm:mt-8">
                <Link to="/academics" className="inline-flex items-center gap-2 rounded-full bg-brand-green hover:bg-brand-darkGreen text-white px-6 sm:px-7 py-3 sm:py-3.5 text-sm font-bold shadow-lg transition-colors">
                  {p.pleButtonText || 'View Full 2024 & 2020 Results'} <ArrowRight size={16} />
                </Link>
              </div>
            </motion.div>

            <motion.div {...inView(1)} className="lg:col-span-6 rounded-3xl bg-brand-cream border border-brand-green/15 p-5 sm:p-8 shadow-xl shadow-brand-green/5">
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-brand-green/10">
                <div role="tablist" className="inline-flex rounded-full bg-brand-green/10 p-1">
                  {[
                    ['2024', p.pleTab1Label || '2024 Honor Roll'],
                    ['2020', p.pleTab2Label || '2020 Pioneers'],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      role="tab"
                      aria-selected={honorTab === k}
                      onClick={() => setHonorTab(k)}
                      className="relative rounded-full px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                    >
                      {honorTab === k && <motion.span layoutId="pletab" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className="absolute inset-0 rounded-full bg-brand-green" />}
                      <span className={`relative z-10 transition-colors ${honorTab === k ? 'text-white' : 'text-brand-ink'}`}>{lbl}</span>
                    </button>
                  ))}
                </div>
                <span className="rounded-full bg-brand-orange text-white px-3 py-1 text-xs font-bold">
                  {honorTab === '2024' ? (p.pleTab1Badge || '14/15 Div 1') : (p.pleTab2Badge || '7/13 Div 1')}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.ul
                  key={honorTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="mt-3 divide-y divide-brand-green/10 min-h-[220px] max-h-[340px] overflow-y-auto pr-1"
                >
                  {activeResults.length === 0 ? (
                    <li className="py-10 text-center text-sm text-brand-muted">
                      No pupils added to this honor roll yet. Add them under Admin Studio → Page text → Home.
                    </li>
                  ) : (
                    activeResults.map((st, idx) => (
                      <li key={`${st.name}-${idx}`} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="disp flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white font-bold text-xs sm:text-sm">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <b className="disp block text-sm sm:text-base font-semibold text-brand-ink break-words">{st.name}</b>
                            <span className="text-[11px] sm:text-xs text-brand-muted">
                              {st.year || (honorTab === '2024' ? '2024' : '2020')} P.L.E. · {st.division || 'Div 1'}
                            </span>
                          </div>
                        </div>
                        <span className="rounded-full bg-brand-gold/30 border border-brand-gold px-3 py-1 text-[11px] sm:text-xs font-bold text-brand-ink whitespace-nowrap shrink-0">
                          {st.aggregate} Aggregates
                        </span>
                      </li>
                    ))
                  )}
                </motion.ul>
              </AnimatePresence>

              <p className="mt-3 pt-3 border-t border-brand-green/10 text-xs text-brand-muted flex flex-wrap items-center justify-between gap-2">
                <span>{p.pleFooterNote}</span>
                <Link to="/academics" className="font-bold text-brand-orange hover:underline shrink-0">See every year & pioneer →</Link>
              </p>
            </motion.div>
          </div>
        </section>

        {/* 5. FULL-BLEED PHOTO BAND (Compact on phone, rich green overlay) */}
        <section className="relative h-[44vh] min-h-[290px] md:h-[60vh] md:min-h-[400px] flex items-center justify-center overflow-hidden bg-brand-darkGreen">
          <img src={cdn(p.bandPhoto, 1280)} alt="" loading="lazy" decoding="async" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" />
          <div style={{ backgroundColor: 'rgba(16, 79, 49, 0.72)' }} className="absolute inset-0" aria-hidden="true" />
          <div className="relative max-w-4xl mx-auto px-5 text-center">
            <AliveText
              text={p.bandQuote}
              className="disp text-white text-2xl sm:text-4xl md:text-5xl font-semibold leading-tight"
              minOpacity={0.25}
            />
            <div className="mt-6">
              <Link to="/gallery" className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/15 hover:bg-brand-gold hover:text-brand-ink hover:border-brand-gold text-white px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-bold backdrop-blur-xs transition-colors">
                <Camera size={15} /> Take a quiet look through our Photo Gallery <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        {/* 6. THREE PILLARS (Compact horizontal icon+title on phones -> less scrolling!) */}
        <div className="bg-brand-cream leading-none"><Wave /></div>
        {pillars.length > 0 && (
          <section className="relative pt-6 pb-14 md:pb-24 bg-brand-green text-white overflow-hidden">
            <motion.div style={{ y: dotsShift }} className="sl-dots pointer-events-none absolute -inset-y-24 inset-x-0 opacity-[0.16]" aria-hidden="true" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <h2 className="disp text-3xl sm:text-4xl md:text-5xl font-semibold max-w-xl leading-tight">{p.pillarsHeading}</h2>
                <Link to="/news" className="inline-flex items-center gap-2 self-start rounded-full border border-white/35 bg-white/10 hover:bg-white hover:text-brand-green px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition-colors">
                  <Newspaper size={15} /> Follow News & Term Calendar <ArrowRight size={14} />
                </Link>
              </div>
              <div className="mt-8 md:mt-12 grid md:grid-cols-3 gap-4 md:gap-6">
                {pillars.map(({ title, text }, i) => {
                  const Icon = pillarIcons[i % pillarIcons.length];
                  const [to, label] = pillarLinks[i % pillarLinks.length];
                  return (
                    <motion.article key={`${title}-${i}`} {...inView(i)}>
                      <Tilt className="h-full" strength={5}>
                        <Link to={to} className="group flex flex-col justify-between h-full rounded-2xl md:rounded-3xl bg-white text-brand-ink p-5 sm:p-7 lg:p-8 hover:bg-brand-peach md:hover:-translate-y-2 transition-all duration-300 hover:shadow-2xl">
                          <div>
                            <div className="flex items-center gap-3.5 md:block">
                              <span className="w-11 h-11 md:w-14 md:h-14 shrink-0 rounded-xl md:rounded-2xl bg-brand-mint group-hover:bg-brand-orange flex items-center justify-center transition-colors">
                                <Icon className="w-5 h-5 md:w-7 md:h-7 text-brand-green group-hover:text-white transition-colors" />
                              </span>
                              <h3 className="disp md:mt-6 text-xl md:text-2xl font-semibold text-brand-green leading-snug">{title}</h3>
                            </div>
                            <p className="mt-2.5 md:mt-3 text-sm sm:text-base text-brand-muted group-hover:text-brand-ink leading-relaxed">{text}</p>
                          </div>
                          <span className="mt-4 md:mt-6 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-orange group-hover:gap-3 transition-all">
                            {label} <ArrowRight size={14} />
                          </span>
                        </Link>
                      </Tilt>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>
        )}
        <div className="bg-white leading-none"><Wave flip /></div>

        {/* 7. DIRECTOR SPOTLIGHT */}
        <section className="bg-white text-brand-ink py-12 md:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.figure {...inView()} className="flex flex-col sm:flex-row items-center gap-6 sm:gap-12 rounded-3xl bg-brand-cream border border-brand-green/10 p-6 sm:p-10 shadow-sm">
              <div className="relative w-40 sm:w-60 shrink-0">
                <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 sm:translate-x-3 sm:translate-y-3 rounded-t-full rounded-b-2xl bg-brand-orange" aria-hidden="true" />
                <Photo src={cdn(p.directorPhoto, 640)} alt={`${site.directorName}, Director`} className="relative w-full aspect-[4/5] object-cover object-top rounded-t-full rounded-b-2xl shadow-lg" />
              </div>
              <div className="text-center sm:text-left">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-orange">{p.directorHeading}</span>
                <AliveText
                  text={`“${p.directorQuote}”`}
                  className="disp mt-2.5 text-lg sm:text-2xl leading-snug text-brand-ink"
                  minOpacity={0.22}
                />
                <figcaption className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center sm:justify-between gap-4 border-t border-brand-green/10 pt-4">
                  <div>
                    <p className="disp text-base sm:text-lg font-semibold text-brand-green">{site.directorName}</p>
                    <p className="text-xs text-brand-muted">Director, {site.fullName}</p>
                  </div>
                  <Link to="/about" className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-brand-orange hover:gap-2.5 transition-all">
                    Read messages from our leaders <ArrowRight size={15} />
                  </Link>
                </figcaption>
              </div>
            </motion.figure>
          </div>
        </section>

        {/* 8. LEARNING & CAMPUS LIFE (Centered heading, compact cards, zero repetition) */}
        <section className="py-14 md:py-24 bg-brand-mint">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="disp text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight text-brand-green">{p.spacesHeading}</h2>
              <p className="mt-3 text-sm sm:text-base text-brand-muted">
                Whenever you feel ready, take a calm stroll through every side of life at {site.fullName}.
              </p>
            </div>

            <div className="mt-10 md:mt-12 grid md:grid-cols-3 gap-5 md:gap-6">
              {spaces.map((sp, i) => {
                const spaceLinks = [['/admissions#fees', 'View boarding care & fees'], ['/student-life', 'Explore Student Life & clubs']];
                const [to, label] = spaceLinks[i % spaceLinks.length];
                return (
                  <motion.article key={`${sp.title}-${i}`} {...inView(i)} className="group relative h-[260px] sm:h-[320px] md:h-[380px] rounded-2xl md:rounded-3xl overflow-hidden shadow-lg">
                    <Link to={to} className="block h-full w-full">
                      <Photo src={safeSpacePhoto(sp.photo)} alt={sp.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                      <div className="absolute bottom-0 p-5 sm:p-7 text-white">
                        <h3 className="disp text-2xl sm:text-3xl font-semibold">{sp.title}</h3>
                        <p className="mt-1.5 text-sm sm:text-base text-white/85 leading-relaxed line-clamp-3">{sp.text}</p>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-gold group-hover:gap-2.5 transition-all">
                          {label} <ArrowRight size={14} />
                        </span>
                      </div>
                    </Link>
                  </motion.article>
                );
              })}
              <motion.article {...inView(spaces.length)} className="rounded-2xl md:rounded-3xl bg-brand-green text-white p-6 sm:p-7 h-[260px] sm:h-[320px] md:h-[380px] flex flex-col justify-between shadow-xl overflow-hidden relative">
                <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
                <MapPin className="relative w-8 h-8 sm:w-10 sm:h-10 text-brand-gold" />
                <div className="relative">
                  <h3 className="disp text-2xl sm:text-3xl font-semibold">Visit or say hello</h3>
                  <p className="mt-1.5 text-sm sm:text-base text-emerald-50/90 leading-relaxed">
                    You are always welcome at {site.fullName}. Reach out gently anytime with your questions.
                  </p>
                  <div className="mt-4 sm:mt-6 flex flex-wrap gap-2.5">
                    <Link to="/contact" className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors">
                      Contact & Map <ArrowRight size={15} />
                    </Link>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-white/40 hover:bg-white/10 text-white px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors">
                      Directions
                    </a>
                  </div>
                </div>
              </motion.article>
            </div>

            {/* CALM INVITATION CARDS WITH PERMANENT VISIBLE ORANGE BOUNDARIES */}
            <div className="mt-6 md:mt-8 grid md:grid-cols-2 gap-4 md:gap-6">
              <motion.div {...inView(0)}>
                <Link to="/gallery" className="group flex flex-col justify-between h-full rounded-2xl md:rounded-3xl bg-white border-2 border-brand-orange/60 hover:border-brand-orange p-5 sm:p-7 shadow-md hover:shadow-xl transition-all">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-brand-mint px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-green">
                      <Camera size={13} className="text-brand-orange" /> Photo Gallery
                    </span>
                    <h3 className="disp mt-3 text-xl sm:text-2xl font-semibold text-brand-green group-hover:text-brand-orange transition-colors">
                      See real moments across our campus
                    </h3>
                    <p className="mt-1.5 text-sm text-brand-muted leading-relaxed">
                      Browse bright classrooms, study tours, Thursday sports, and joyful celebrations—honest snapshots of our pupils thriving.
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-orange group-hover:gap-3 transition-all">
                    Open Photo Gallery <ArrowRight size={14} />
                  </span>
                </Link>
              </motion.div>

              <motion.div {...inView(1)}>
                <Link to="/news" className="group flex flex-col justify-between h-full rounded-2xl md:rounded-3xl bg-white border-2 border-brand-orange/60 hover:border-brand-orange p-5 sm:p-7 shadow-md hover:shadow-xl transition-all">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-brand-peach px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                      <Newspaper size={13} /> News & Term Calendar
                    </span>
                    <h3 className="disp mt-3 text-xl sm:text-2xl font-semibold text-brand-green group-hover:text-brand-orange transition-colors">
                      Stay close to school stories & key term dates
                    </h3>
                    <p className="mt-1.5 text-sm text-brand-muted leading-relaxed">
                      Check upcoming visitation days, pinned notices from the school office, and the full term timeline so your family never misses a beat.
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-orange group-hover:gap-3 transition-all">
                    Visit News & Events <ArrowRight size={14} />
                  </span>
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 9. TINTED PHOTO CLOSING CTA (Green tinted overlay ONLY — no dots!) */}
        <section className="relative text-white px-4 py-16 md:py-28 overflow-hidden bg-brand-darkGreen">
          <img src={cdn(p.ctaPhoto || p.bandPhoto, 1280)} alt="" loading="lazy" decoding="async" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" />
          <div
            style={{ background: 'linear-gradient(to right, rgba(16, 79, 49, 0.86), rgba(25, 115, 72, 0.76), rgba(16, 79, 49, 0.84))' }}
            className="absolute inset-0"
            aria-hidden="true"
          />
          <motion.div {...inView()} className="relative max-w-4xl mx-auto text-center">
            <h2 className="disp text-3xl sm:text-4xl md:text-6xl font-semibold leading-tight max-w-3xl mx-auto">{p.ctaTitle}</h2>
            <p className="mt-4 text-base sm:text-lg text-emerald-50/95">{p.ctaText}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/admissions" className="bg-brand-orange hover:bg-brand-darkOrange text-white px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-bold shadow-xl transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold">
                Start application
              </Link>
              <a href={`tel:${site.phoneTel}`} className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-semibold border border-white/45 bg-white/10 hover:bg-white/20 backdrop-blur-xs transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold">
                <Phone size={17} /> {site.phone}
              </a>
              {site.secondaryPhone && (
                <a href={`tel:${site.secondaryPhoneTel}`} className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-semibold border border-white/45 bg-white/10 hover:bg-white/20 backdrop-blur-xs transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold">
                  <Phone size={17} /> {site.secondaryPhone}
                </a>
              )}
            </div>
          </motion.div>
        </section>

        {/* WHATSAPP */}
        <a href={`https://wa.me/${site.waNumber}`} target="_blank" rel="noreferrer" aria-label="Chat with the school on WhatsApp" className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#1EBE5D] text-white p-4 rounded-full shadow-2xl transition-transform hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-300">
          <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>

      </div>
    </MotionConfig>
  );
}