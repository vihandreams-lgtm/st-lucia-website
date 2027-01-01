import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion, AnimatePresence, MotionConfig, useScroll, useTransform,
  useSpring, useReducedMotion, useMotionValue, useMotionTemplate
} from 'framer-motion';
import {
  Trophy, Award, Users, Music, Shirt,
  X, Maximize2, ArrowRight, Phone, ChevronRight, ChevronLeft,
  Activity, Compass, ShieldCheck, Camera
} from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { cdn } from '../lib/cloudinary';
import { Eyebrow, Photo, Reveal, usePageMeta } from '../components/ui';

const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.025em}
@keyframes sl-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.sl-track{animation:sl-marquee 34s linear infinite;will-change:transform}
.sl-marquee-wrap:hover .sl-track{animation-play-state:paused}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.95) 1.3px,transparent 1.3px);background-size:26px 26px;animation:sl-dots 5.5s linear infinite}
@keyframes sl-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.sl-sheen{position:relative;overflow:hidden}
.sl-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.sl-sheen:hover::after{transform:translateX(120%)}
@keyframes sl-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.sl-in{animation:sl-in .45s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){.sl-dots,.sl-track,.sl-in{animation:none}}
`;

function TikTokIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

const featureIcons = [Trophy, Activity, Compass];
const cardIcons = [Music, Users, Award, ShieldCheck];
const parseTags = (t) => (Array.isArray(t) ? t : String(t || '').split(',').map((s) => s.trim()).filter(Boolean));
const pics = (a) => a.photos || (a.photo ? [{ src: a.photo, alt: a.alt || a.title || '' }] : []);

// Reads new unlimited `photos` array first, falls back safely to older photo1/photo2/photo fields
const toPhotoObjs = (arr, legacy, alt, width) => {
  const raw = Array.isArray(arr) && arr.length ? arr.filter(Boolean) : legacy.filter(Boolean);
  return raw.map((src) => ({ src: cdn(src, width), alt }));
};

const ease = [0.22, 1, 0.36, 1];
const inView = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.8, delay: 0.1 * i, ease } });

function Slider({ a, onOpen, className = '', shift, badge }) {
  const list = pics(a);
  const n = list.length;
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const FallbackIcon = a.icon || Trophy;
  if (!n) {
    return (
      <div className={`flex items-center justify-center bg-brand-green ${className}`}>
        <FallbackIcon className="h-12 w-12 text-white/70" />
      </div>
    );
  }
  const safeI = i % n;
  const go = (d) => setI((v) => (v + d + n) % n);
  return (
    <div onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} className={`group relative overflow-hidden ${className}`}>
      <motion.div style={shift} className="absolute inset-0">
        {list.map((p, k) => (
          <div key={`${p.src}-${k}`} aria-hidden={k !== safeI} className={`absolute inset-0 transition-opacity duration-1000 ${k === safeI ? 'opacity-100' : 'opacity-0'}`}>
            <Photo src={p.src} alt={p.alt} icon={FallbackIcon} className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-linear ${k === safeI ? 'scale-[1.06]' : 'scale-100'}`} />
          </div>
        ))}
      </motion.div>
      <button type="button" onClick={() => onOpen({ ...a, pics: list, i: safeI })} aria-label={`Enlarge photo: ${list[safeI].alt}`} className="absolute inset-0 z-10 cursor-zoom-in focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-orange" />
      <span className="pointer-events-none absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-brand-green opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100"><Maximize2 size={15} /></span>
      {badge && <span className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-brand-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-ink">{badge}</span>}
      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-green opacity-0 shadow-lg transition-opacity hover:bg-white focus:opacity-100 focus:outline-none group-hover:opacity-100"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-green opacity-0 shadow-lg transition-opacity hover:bg-white focus:opacity-100 focus:outline-none group-hover:opacity-100"><ChevronRight size={18} /></button>

          {n <= 8 ? (
            <div className="absolute bottom-3 left-1/2 z-20 flex max-w-[90%] -translate-x-1/2 flex-wrap justify-center gap-2">
              {list.map((p, k) => (
                <button key={`${p.src}-${k}`} type="button" onClick={() => setI(k)} aria-label={`Show photo ${k + 1} of ${n}`} aria-current={k === safeI} className="relative h-2 w-8 overflow-hidden rounded-full bg-white/50 focus:outline-none">
                  {k < safeI && <span className="absolute inset-0 bg-white" />}
                  {k === safeI && <span key={safeI} onAnimationEnd={() => go(1)} style={reduce ? undefined : { animation: 'sl-fill 4.5s linear forwards', animationPlayState: hold ? 'paused' : 'running' }} className={`absolute inset-0 origin-left bg-white ${reduce ? '' : 'scale-x-0'}`} />}
                </button>
              ))}
            </div>
          ) : (
            <>
              <span className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold tabular-nums text-white">
                {safeI + 1} / {n}
              </span>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1 bg-white/30">
                <span key={safeI} onAnimationEnd={() => go(1)} style={reduce ? undefined : { animation: 'sl-fill 4.5s linear forwards', animationPlayState: hold ? 'paused' : 'running' }} className={`block h-full origin-left bg-brand-gold ${reduce ? '' : 'scale-x-0'}`} />
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}

function Frame({ a, onOpen, className, badge }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-7%', '7%']);
  return (
    <motion.div ref={ref} initial={{ clipPath: 'inset(0 100% 0 0 round 20px)' }} whileInView={{ clipPath: 'inset(0 0% 0 0 round 20px)' }} viewport={{ once: true }} transition={{ duration: 1.1, ease }} className={`relative overflow-hidden shadow-xl ${className}`}>
      <Slider a={a} onOpen={onOpen} badge={badge} className="h-full w-full" shift={{ y, scale: 1.12 }} />
    </motion.div>
  );
}

function Tilt({ children, className }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), { stiffness: 200, damping: 20 });
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5); };
  return <motion.div onMouseMove={reduce ? undefined : move} onMouseLeave={() => { x.set(0); y.set(0); }} style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 900 }} className={className}>{children}</motion.div>;
}

function Seg({ options, value, onChange, id }) {
  return (
    <div role="tablist" className="inline-flex rounded-full bg-brand-green/10 p-1">
      {options.map(([key, label]) => (
        <button key={key} role="tab" aria-selected={value === key} onClick={() => onChange(key)} className="relative rounded-full px-5 py-2 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange">
          {value === key && <motion.span layoutId={id} transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className="absolute inset-0 rounded-full bg-brand-green" />}
          <span className={`relative z-10 transition-colors ${value === key ? 'text-white' : 'text-brand-ink'}`}>{label}</span>
        </button>
      ))}
    </div>
  );
}

export default function StudentLife() {
  const site = useSiteInfo();
  const p = usePage('studentLife', pageDefaults.studentLife);
  const PHONE = site.phoneTel, PHONE_LABEL = site.phone, WHATSAPP = site.waNumber;
  usePageMeta(`Student Life | ${site.fullName}`, `Sports, swimming at Vine Gardens, Health Zone care, MDD, clubs, and uniform prices at ${site.fullName}.`);

  const features = (Array.isArray(p.features) ? p.features : []).filter((f) => f && f.title).map((f, idx) => ({
    id: f.id || `feature-${idx}`,
    title: f.title,
    icon: featureIcons[idx % featureIcons.length],
    photos: toPhotoObjs(f.photos, [f.photo1, f.photo2], f.title, 1000),
    text: f.text,
    tags: parseTags(f.tags),
  }));

  const cards = (Array.isArray(p.cards) ? p.cards : []).filter((c) => c && c.title).map((c, idx) => ({
    id: c.id || `card-${idx}`,
    title: c.title,
    icon: cardIcons[idx % cardIcons.length],
    photos: toPhotoObjs(c.photos, [c.photo], c.title, 650),
    text: c.text,
    tags: parseTags(c.tags),
  }));

  const uniform = {
    official: {
      photos: toPhotoObjs(p.uniformOfficialPhotos, [p.uniformOfficialPhoto1, p.uniformOfficialPhoto2], 'Official school uniform', 800),
      text: p.uniformOfficialText,
      price: p.uniformOfficialPrice || 'Price: UGX 42,000 · Sweater: UGX 40,000 · Stockings: UGX 15,000 (2 pairs)',
    },
    sportswear: {
      boys: {
        photos: toPhotoObjs(p.uniformBoysPhotos, [p.uniformBoysPhoto1, p.uniformBoysPhoto2], 'Boys sportswear', 800),
        text: p.uniformBoysText,
      },
      girls: {
        photos: toPhotoObjs(p.uniformGirlsPhotos, [p.uniformGirlsPhoto1, p.uniformGirlsPhoto2], 'Girls sportswear', 800),
        text: p.uniformGirlsText,
      },
      price: p.uniformSportswearPrice || 'Price: UGX 43,000',
    },
  };

  const ribbonHighlights = [
    ...features.map((f) => f.title),
    'Swimming @ Vine Gardens (50m Pool)',
    'Breakfast & Lunch Provided',
    'Health Zone · Montana Medical Chambers',
    ...cards.map((c) => c.title),
    'Birthday Celebrations for All Pupils',
    'Official Uniform & Sportswear',
  ];

  const allSections = [...features, ...cards];
  const numOf = (id) => String(Math.max(1, allSections.findIndex((x) => x.id === id) + 1)).padStart(2, '0');
  const uniformNum = String(allSections.length + 1).padStart(2, '0');

  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const mx = useMotionValue(380), my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(251,191,36,0.18), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  const [box, setBox] = useState(null);
  const step = (d) => setBox((b) => (b ? { ...b, i: (b.i + d + b.pics.length) % b.pics.length } : b));
  useEffect(() => {
    if (!box) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setBox(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [box]);

  const [kit, setKit] = useState('boys');
  const heroBg = p.heroPhoto || p.heroPhoto1 || pageDefaults.studentLife.heroPhoto;

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />
      <div className="sl bg-brand-cream text-brand-ink overflow-x-clip">

        {/* HERO (Centered on Laptop/Tablet + Uncropped 16:9 Wide Photo on Phones) */}
        <section onMouseMove={onMove} className="relative bg-brand-darkGreen text-white pt-[var(--nav-h,88px)] md:pt-44 lg:pt-48 pb-14 md:pb-24 lg:pb-28 md:min-h-[80vh] md:flex md:items-center overflow-hidden">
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
            style={{ background: 'radial-gradient(circle at center, rgba(11, 46, 29, 0.80) 0%, rgba(16, 79, 49, 0.68) 60%, rgba(11, 46, 29, 0.80) 100%)' }}
            className="hidden md:block absolute inset-0"
            aria-hidden="true"
          />
          <motion.div style={{ background: spot }} className="hidden md:block pointer-events-none absolute inset-0" aria-hidden="true" />

          {/* Mobile: uncropped 16:9 wide photo at top */}
          {heroBg && (
            <div className="relative md:hidden w-full aspect-[16/9] overflow-hidden bg-brand-darkGreen">
              <img
                src={cdn(heroBg, 960)}
                alt={`${site.fullName} student life`}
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

          <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-0">
            <div className="max-w-3xl mx-auto text-center">
              <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-1.5 text-sm text-emerald-100">
                <Link to="/" className="hover:text-brand-gold transition-colors">Home</Link>
                <ChevronRight size={14} />
                <span className="text-brand-gold font-semibold">Student life</span>
              </nav>
              <h1 className="disp mt-5 text-4xl sm:text-5xl lg:text-[3.8rem] font-semibold leading-[1.06]">
                <Reveal>Student life at</Reveal>
                <Reveal delay={0.1}><span className="text-brand-gold italic">{site.schoolName}</span></Reveal>
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease }} className="mt-6 max-w-2xl mx-auto text-base lg:text-lg leading-relaxed text-emerald-50/95">
                {p.heroText}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease }} className="mt-8 flex flex-wrap justify-center gap-3">
                {features[0] && <button onClick={() => go(features[0].id)} className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 text-base font-bold shadow-lg transition-colors">Explore student life <ArrowRight size={16} /></button>}
                <Link to="/gallery" className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white px-6 py-3.5 text-base font-semibold transition-colors"><Camera size={16} /> Photo Gallery</Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* MOVING ORANGE HIGHLIGHT RIBBON */}
        <div className="sl-marquee-wrap overflow-hidden bg-brand-orange py-4 text-white shadow-inner" aria-label="Student life highlights">
          <div className="sl-track flex w-max whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
                {ribbonHighlights.map((t, idx) => (
                  <span key={`${dup}-${idx}`} className="disp flex items-center gap-8 px-4 text-lg italic sm:text-2xl">
                    {t} <span className="not-italic text-brand-gold">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* FEATURE ROWS (unlimited slideshow photos) */}
        {features.map((a, i) => (
          <section key={a.id} id={a.id} className={`scroll-mt-28 py-16 lg:py-24 ${i % 2 ? 'bg-white border-y border-brand-green/10' : 'bg-brand-peach'}`}>
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
              <div className={`lg:col-span-7 ${i % 2 ? 'lg:order-2' : ''}`}>
                <Frame a={a} onOpen={setBox} className="h-[300px] rounded-3xl sm:h-[380px] lg:h-[440px]" />
              </div>
              <motion.div {...inView(1)} className="lg:col-span-5">
                <Eyebrow n={numOf(a.id)}>{a.title}</Eyebrow>
                <h2 className="disp mt-3 text-3xl font-semibold leading-tight md:text-4xl text-brand-green">{a.title}</h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-[#4A5D52] lg:text-lg">{a.text}</p>
                {a.tags.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {a.tags.map((t) => <li key={t} className="rounded-full border border-brand-orange/30 bg-white px-4 py-1.5 text-xs font-semibold text-brand-orange">{t}</li>)}
                  </ul>
                )}
              </motion.div>
            </div>
          </section>
        ))}

        {/* CARDS (unlimited slideshow photos) */}
        {cards.length > 0 && (
          <section className="relative overflow-hidden bg-brand-green py-20 text-white lg:py-28">
            <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <Eyebrow n={`${String(features.length + 1).padStart(2, '0')} to ${String(allSections.length).padStart(2, '0')}`} light>More ways to shine</Eyebrow>
                  <h2 className="disp mt-3 max-w-xl text-3xl font-semibold leading-tight md:text-5xl">Every child finds something they love</h2>
                </div>
                <Link to="/gallery" className="sl-sheen inline-flex items-center gap-2 self-start rounded-full bg-brand-gold hover:bg-white text-brand-ink px-6 py-3 text-sm font-bold shadow-lg transition-colors shrink-0">
                  <Camera size={16} /> View more in Gallery <ArrowRight size={15} />
                </Link>
              </div>
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((c, i) => {
                  const Icon = c.icon;
                  return (
                    <motion.div key={c.id} {...inView(i % 4)}>
                      <Tilt className="h-full">
                        <article id={c.id} className="group flex h-full scroll-mt-28 flex-col overflow-hidden rounded-3xl bg-brand-cream text-brand-ink shadow-2xl shadow-black/20">
                          <div className="relative h-48">
                            <Slider a={c} onOpen={setBox} className="h-full w-full" />
                            <span className="pointer-events-none absolute left-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-brand-orange text-white shadow-lg"><Icon size={16} /></span>
                            <span className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white">{numOf(c.id)}</span>
                          </div>
                          <div className="flex flex-1 flex-col p-6">
                            <h3 className="disp text-xl font-semibold text-brand-green">{c.title}</h3>
                            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#4A5D52]">{c.text}</p>
                            {c.tags.length > 0 && <ul className="mt-5 flex flex-wrap gap-1.5">{c.tags.map((t) => <li key={t} className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-brand-orange border border-brand-green/10">{t}</li>)}</ul>}
                          </div>
                        </article>
                      </Tilt>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* UNIFORM & PRICE GUIDE + TIKTOK SPOTLIGHT */}
        <section id="uniform" className="scroll-mt-28 py-20 lg:py-28 bg-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Eyebrow n={uniformNum}>School uniform</Eyebrow>
            <h2 className="disp mt-3 max-w-xl text-3xl font-semibold text-brand-green leading-tight md:text-4xl">Smart, comfortable and worn with pride</h2>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              <motion.article {...inView()} className="overflow-hidden rounded-3xl border border-brand-green/15 bg-brand-cream shadow-sm">
                <Frame a={{ ...uniform.official, icon: Shirt, title: 'Official school uniform' }} onOpen={setBox} badge="Official Uniform" className="h-72 rounded-none" />
                <div className="p-7 sm:p-8">
                  <h3 className="disp text-2xl font-semibold text-brand-green">Official school uniform</h3>
                  <p className="mt-3 text-base leading-relaxed text-[#4A5D52]">{uniform.official.text}</p>
                  {uniform.official.price && <p className="mt-4 text-sm font-bold text-brand-orange">{uniform.official.price}</p>}
                </div>
              </motion.article>

              <motion.article {...inView(1)} className="overflow-hidden rounded-3xl border border-brand-green/15 bg-brand-cream shadow-sm">
                <Frame key={kit} a={{ ...uniform.sportswear[kit], icon: Shirt, title: `Sportswear for ${kit}` }} onOpen={setBox} badge={kit === 'boys' ? 'Boys Sportswear' : 'Girls Sportswear'} className="h-72 rounded-none" />
                <div className="p-7 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="disp text-2xl font-semibold text-brand-green">Sportswear</h3>
                    <Seg id="kit" value={kit} onChange={setKit} options={[['boys', 'Boys'], ['girls', 'Girls']]} />
                  </div>
                  <p key={kit} className="sl-in mt-3 text-base leading-relaxed text-[#4A5D52]">{uniform.sportswear[kit].text}</p>
                  {uniform.sportswear.price && <p className="mt-4 text-sm font-bold text-brand-orange">{uniform.sportswear.price}</p>}
                </div>
              </motion.article>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-[#4A5D52]">
              <p>Questions about sizes or where to buy? <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello, I have a question about school uniforms and sportswear.')}`} target="_blank" rel="noreferrer" className="font-bold text-brand-orange underline underline-offset-4">Ask us on WhatsApp</a>.</p>
              <Link to="/gallery" className="inline-flex items-center gap-1.5 font-bold text-brand-green hover:text-brand-orange transition-colors">
                <Camera size={15} /> View more photos in Gallery <ArrowRight size={14} />
              </Link>
            </div>

            {site.tiktokUrl && (
              <motion.div {...inView(1)} className="mt-10 rounded-3xl bg-[#142119] text-white p-6 sm:p-7 shadow-xl border border-brand-green/30 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-orange text-white shadow-md">
                    <TikTokIcon className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold block">Official TikTok</span>
                    <h3 className="disp text-xl sm:text-2xl font-semibold text-white truncate">{site.tiktokHandle}</h3>
                    <p className="text-sm text-emerald-100/85">Watch sports, MDD, swimming & joyful school moments on TikTok.</p>
                  </div>
                </div>
                <a
                  href={site.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="sl-sheen inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white hover:bg-brand-orange text-[#142119] hover:text-white px-6 py-3 text-sm font-bold shadow-md transition-colors"
                >
                  <TikTokIcon className="w-4 h-4" /> Follow on TikTok <ArrowRight size={15} />
                </a>
              </motion.div>
            )}
          </div>
        </section>

        {/* CTA WITH BOTH PHONE NUMBERS */}
        <section className="relative overflow-hidden bg-brand-green text-white">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <motion.div {...inView()} className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-20">
            <div>
              <h2 className="disp text-3xl font-semibold leading-tight md:text-4xl">{p.ctaTitle}</h2>
              <p className="mt-3 max-w-md text-emerald-50/90">{p.ctaText}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link to="/admissions" className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 text-base font-bold shadow-lg transition-colors">Apply now <ArrowRight size={16} /></Link>
              <a href={`tel:${PHONE}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 hover:bg-white/10 text-white px-6 py-3.5 text-base font-semibold transition-colors"><Phone size={16} /> {PHONE_LABEL}</a>
              {site.secondaryPhone && (
                <a href={`tel:${site.secondaryPhoneTel}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 hover:bg-white/10 text-white px-6 py-3.5 text-base font-semibold transition-colors"><Phone size={16} /> {site.secondaryPhone}</a>
              )}
            </div>
          </motion.div>
        </section>
      </div>

      {/* LIGHTBOX */}
      <AnimatePresence>
        {box && (
          <motion.div role="dialog" aria-modal="true" aria-label={box.title || 'Photo viewer'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBox(null)} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
            <motion.figure initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.3, ease }} onClick={(e) => e.stopPropagation()} className="w-full max-w-5xl">
              <img key={box.pics[box.i].src} src={box.pics[box.i].src} alt={box.pics[box.i].alt} decoding="async" className="sl-in max-h-[72vh] w-full rounded-2xl object-contain mx-auto shadow-2xl" />
              {box.title && <figcaption className="mt-5 text-center text-white"><b className="disp text-2xl font-semibold">{box.title}</b><p className="mx-auto mt-1 max-w-xl text-base text-white/80">{box.text}</p></figcaption>}
            </motion.figure>
            <button aria-label="Close photo" onClick={() => setBox(null)} className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-green hover:bg-brand-orange hover:text-white shadow-xl transition-colors"><X size={20} /></button>
            {box.pics.length > 1 && (
              <>
                <button aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-green hover:bg-brand-orange hover:text-white shadow-xl transition-colors"><ChevronLeft size={22} /></button>
                <button aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-4 top-1/2 -translate-y-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-green hover:bg-brand-orange hover:text-white shadow-xl transition-colors"><ChevronRight size={22} /></button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}