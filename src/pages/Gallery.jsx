import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion, AnimatePresence, MotionConfig, useScroll, useTransform,
  useSpring, useReducedMotion, useMotionValue, useMotionTemplate
} from 'framer-motion';
import {
  Camera, Search, ChevronRight, ChevronLeft, X, Maximize2,
  ArrowRight, Phone, MapPin, Calendar
} from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { useContent } from '../lib/content';
import { cdn } from '../lib/cloudinary';
import { Eyebrow, Photo, Reveal, Wave, usePageMeta } from '../components/ui';

const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.95) 1.3px,transparent 1.3px);background-size:26px 26px;animation:sl-dots 5.5s linear infinite}
@media (prefers-reduced-motion:reduce){.sl-dots{animation:none}}
`;

const img = (id, w = 960) => cdn(`https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`, w);
const ease = [0.22, 1, 0.36, 1];

// Sample gallery albums shown until real photos are uploaded in Admin Studio (/admin/c/gallery)
const sampleGallery = [
  {
    id: 'g1',
    title: 'Our Main Campus & Courtyard Since 2013',
    category: 'Campus & Facilities',
    date: '2024',
    location: 'Magala ‘A’ Cell, Wabigalo',
    caption: 'Bright green-and-orange classrooms welcoming eager Nursery and Primary learners every single morning.',
    image: img('photo-1588072432836-e10032774350', 1000),
    featured: true,
    published: true,
  },
  {
    id: 'g2',
    title: 'Discovering Uganda on Study Tours',
    category: 'Study Tours',
    date: '2024',
    location: 'Educational Field Trip',
    caption: 'Curiosity comes alive when our pupils step beyond the classroom to explore science, nature, and heritage first-hand.',
    image: img('photo-1503676260728-1c00da094a0b', 900),
    featured: false,
    published: true,
  },
  {
    id: 'g3',
    title: 'Caring Hands: Hospital & Health Outreach',
    category: 'Hospital Outreach',
    date: '2024',
    location: 'Partner Hospital & Campus',
    caption: 'Warm hospital outreach visits, medical checkups, and guidance sessions alongside Montana Medical Chambers.',
    image: img('photo-1577896851231-70ef18881754', 900),
    featured: false,
    published: true,
  },
  {
    id: 'g4',
    title: 'Champions on the Pitch & Netball Court',
    category: 'Events & Trophies',
    date: '2025',
    location: 'School Grounds',
    caption: 'Smiles of victory as our trophy-winning football and netball teams celebrate with the Director and Headteacher.',
    image: img('photo-1763639700456-e243b444c974', 1000),
    featured: true,
    published: true,
  },
  {
    id: 'g5',
    title: 'Making a Splash at Vine Gardens Pool',
    category: 'Events & Trophies',
    date: '2024',
    location: 'Vine Gardens (50m away)',
    caption: 'Confidence, fitness, and pure joy during our supervised swimming gala and weekly life-skill lessons.',
    image: img('photo-1588075592446-265fd1e6e76f', 900),
    featured: false,
    published: true,
  },
  {
    id: 'g6',
    title: 'Teamwork Inside Every Classroom',
    category: 'Campus & Facilities',
    date: '2024',
    location: 'Primary Section',
    caption: 'Pupils sharing ideas, asking bold questions, and encouraging one another during lively group discussions.',
    image: img('photo-1509062522246-3755977927d7', 900),
    featured: false,
    published: true,
  },
  {
    id: 'g7',
    title: 'Swearing-In of Our 2024/2025 Prefects',
    category: 'Events & Trophies',
    date: '2024',
    location: 'School Assembly',
    caption: 'Young leaders stepping forward with pride to serve their fellow pupils and uphold school values.',
    image: img('photo-1581726690015-c9861fa5057f', 900),
    featured: false,
    published: true,
  },
  {
    id: 'g8',
    title: 'Music, Dance & Drama Lights Up the Stage',
    category: 'Events & Trophies',
    date: '2024',
    location: 'Assembly Grounds',
    caption: 'Colourful cultural rhythms, soaring voices, and drama showcases celebrating every child’s creative gift.',
    image: img('photo-1588075592405-d3d4f0846961', 900),
    featured: false,
    published: true,
  },
];

// Packs every row 100% edge-to-edge on both 2-column (sm) and 3-column (lg) screens so zero empty gaps appear
function computeSpans(items, allowFeatured) {
  const n = items.length;
  if (!n) return [];

  const lg = [];
  let col3 = 0;
  for (let i = 0; i < n; i++) {
    const remAfter = n - 1 - i;
    const room = 3 - (col3 % 3);
    if (remAfter === 0) {
      lg.push(room);
    } else if (allowFeatured && items[i].featured && room >= 2 && !(remAfter === 1 && room === 2)) {
      lg.push(2);
      col3 += 2;
    } else {
      lg.push(1);
      col3 += 1;
    }
  }

  const sm = [];
  let col2 = 0;
  for (let i = 0; i < n; i++) {
    const remAfter = n - 1 - i;
    const room = 2 - (col2 % 2);
    if (remAfter === 0) {
      sm.push(room);
    } else if (allowFeatured && items[i].featured && room === 2 && remAfter >= 2) {
      sm.push(2);
      col2 += 2;
    } else {
      sm.push(1);
      col2 += 1;
    }
  }

  return items.map((_, i) => ({ lg: lg[i], sm: sm[i] }));
}

const smSpanCls = { 1: '', 2: 'sm:col-span-2' };
const lgSpanCls = { 1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3' };

function WordToken({ children, progress, range, minOpacity }) {
  const opacity = useTransform(progress, range, [minOpacity, 1]);
  return <motion.span style={{ opacity }} className="inline-block mr-[0.25em]">{children}</motion.span>;
}
function AliveText({ text, className = '', minOpacity = 0.25 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.94', 'end 0.62'] });
  const tokens = String(text || '').split(' ').filter(Boolean);
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {tokens.map((w, i) => (
        <WordToken key={`${w}-${i}`} progress={scrollYProgress} range={[i / tokens.length, (i + 1) / tokens.length]} minOpacity={minOpacity}>
          {w}
        </WordToken>
      ))}
    </p>
  );
}

export default function Gallery() {
  const site = useSiteInfo();
  usePageMeta(
    `Photo Gallery | ${site.fullName}`,
    `Browse photo albums from ${site.fullName} — campus facilities, study tours, hospital community outreach, and school celebrations.`
  );

  const cGallery = useContent('gallery', sampleGallery);
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const dotsShift = useTransform(scrollY, [0, 2000], [0, reduce ? 0 : -140]);
  const lift = useTransform(scrollY, [0, 500], [0, reduce ? 0 : -50]);
  const sink = useTransform(scrollY, [0, 500], [0, reduce ? 0 : 40]);

  const hx = useMotionValue(360), hy = useMotionValue(220);
  const heroSpot = useMotionTemplate`radial-gradient(460px circle at ${hx}px ${hy}px, rgba(251,191,36,0.22), transparent 65%)`;
  const onHeroMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); hx.set(e.clientX - r.left); hy.set(e.clientY - r.top); };

  const wx = useMotionValue(420), wy = useMotionValue(240);
  const wallSpot = useMotionTemplate`radial-gradient(520px circle at ${wx}px ${wy}px, rgba(234,88,12,0.22), transparent 65%)`;
  const onWallMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); wx.set(e.clientX - r.left); wy.set(e.clientY - r.top); };

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(12);
  const [slideIdx, setSlideIdx] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const liveItems = useMemo(
    () => cGallery.items.filter((it) => it.published !== false && it.image),
    [cGallery.items]
  );

  const categories = useMemo(() => {
    const map = new Map();
    liveItems.forEach((it) => {
      const cat = String(it.category || 'Campus & Facilities').trim();
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return [['All', liveItems.length], ...Array.from(map.entries())];
  }, [liveItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return liveItems.filter((it) => {
      if (category !== 'All' && String(it.category || 'Campus & Facilities').trim() !== category) return false;
      if (!q) return true;
      return `${it.title || ''} ${it.caption || ''} ${it.category || ''} ${it.location || ''}`.toLowerCase().includes(q);
    });
  }, [liveItems, category, search]);

  const visibleItems = filtered.slice(0, limit);
  const spans = useMemo(
    () => computeSpans(visibleItems, category === 'All' && !search),
    [visibleItems, category, search]
  );

  const safeSlideIdx = filtered.length ? slideIdx % filtered.length : 0;
  const slideItem = filtered[safeSlideIdx] || null;
  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  // Preload next & previous slideshow photos into browser cache for zero-gap crossfade
  useEffect(() => {
    if (filtered.length <= 1) return;
    const nextIdx = (safeSlideIdx + 1) % filtered.length;
    const prevIdx = (safeSlideIdx - 1 + filtered.length) % filtered.length;
    [filtered[nextIdx]?.image, filtered[prevIdx]?.image].forEach((url) => {
      if (!url) return;
      const pre = new Image();
      pre.src = cdn(url, 1100);
    });
  }, [safeSlideIdx, filtered]);

  useEffect(() => {
    if (reduce || filtered.length <= 1 || slidePaused || lightboxIdx !== null) return undefined;
    const t = setInterval(() => {
      setSlideIdx((i) => (i + 1) % filtered.length);
    }, 4500);
    return () => clearInterval(t);
  }, [reduce, filtered.length, slidePaused, lightboxIdx]);

  const stepSlide = (dir) => {
    if (!filtered.length) return;
    setSlideIdx((i) => (i + dir + filtered.length) % filtered.length);
  };

  const stepPhoto = (dir) => {
    if (!filtered.length) return;
    setLightboxIdx((idx) => (idx + dir + filtered.length) % filtered.length);
  };

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') stepPhoto(1);
      if (e.key === 'ArrowLeft') stepPhoto(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxIdx, filtered.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const heroPic1 = liveItems[0]?.image || img('photo-1588072432836-e10032774350', 860);
  const heroPic2 = liveItems[1]?.image || img('photo-1503676260728-1c00da094a0b', 560);

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />

      <div className="sl bg-[#D8EDE0] text-brand-ink overflow-x-clip">

        {/* 1. HERO (PURE UNOBSTRUCTED PHOTOS) */}
        <section onMouseMove={onHeroMove} className="relative bg-brand-green text-white pt-32 lg:pt-36 pb-20 lg:pb-28 overflow-hidden">
          <motion.div style={{ y: dotsShift }} className="sl-dots pointer-events-none absolute -inset-y-24 inset-x-0 opacity-[0.18]" aria-hidden="true" />
          <motion.div style={{ background: heroSpot }} className="pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="absolute -left-24 bottom-0 w-80 h-80 rounded-full bg-brand-orange/20 blur-3xl" aria-hidden="true" />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-emerald-100">
                <Link to="/" className="hover:text-brand-gold transition-colors">Home</Link>
                <ChevronRight size={14} />
                <span className="text-brand-gold font-semibold">Photo Gallery</span>
              </nav>

              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-gold text-brand-ink px-4 py-1.5 text-xs font-bold uppercase tracking-wider shadow-md">
                <Camera size={14} /> {liveItems.length} Real School Moments
              </p>

              <h1 className="disp mt-5 text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.06]">
                <Reveal>School Photo</Reveal>
                <Reveal delay={0.1}><span className="text-brand-gold italic">Albums & Memories</span></Reveal>
              </h1>

              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease }} className="mt-5 text-lg text-emerald-50/95 leading-relaxed max-w-xl">
                Every photograph tells a story—from joyful classroom breakthroughs in Wabigalo to study tours across Uganda, hospital outreach, and trophy celebrations.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease }} className="mt-8 flex flex-wrap gap-3">
                <a href="#slideshow" className="inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 text-base font-bold shadow-lg transition-all hover:-translate-y-0.5">
                  Explore Albums <ArrowRight size={17} />
                </a>
                <Link to="/student-life" className="inline-flex items-center gap-2 rounded-full border border-white/40 hover:bg-white/10 text-white px-6 py-3.5 text-base font-semibold transition-colors">
                  Programs & Uniforms
                </Link>
              </motion.div>
            </div>

            <div className="lg:col-span-6 relative h-[360px] sm:h-[440px]">
              <motion.div style={{ y: lift }} className="absolute right-0 top-0 h-[78%] w-[72%] rotate-2 overflow-hidden rounded-3xl shadow-2xl border-4 border-white/25">
                <Photo loading="eager" fetchPriority="high" src={cdn(heroPic1, 860)} alt="St. Lucia campus" icon={Camera} className="w-full h-full object-cover" />
              </motion.div>
              <motion.div style={{ y: sink }} className="absolute bottom-2 left-0 h-[52%] w-[52%] -rotate-6 rounded-2xl bg-brand-orange p-2 pb-6 shadow-2xl">
                <Photo loading="eager" src={cdn(heroPic2, 560)} alt="St. Lucia study tour" icon={Camera} className="w-full h-full rounded-xl object-cover" />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. CATEGORY SLIDESHOW (TRUE OVERLAPPING CROSSFADE + FULL-HEIGHT IMAGE) */}
        <section id="slideshow" className="scroll-mt-24 py-16 lg:py-20 bg-[#D8EDE0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="grid lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7">
                <Eyebrow n="01">Album Slideshow</Eyebrow>
                <h2 className="disp mt-3 text-3xl sm:text-5xl font-semibold text-brand-green leading-tight">
                  Campus, Study Tours & Outreach
                </h2>
              </div>
              <div className="lg:col-span-5">
                <AliveText
                  text="Choose any album to watch its story unfold automatically, or click a picture to admire every detail full screen."
                  className="text-base sm:text-lg text-brand-ink/85 leading-relaxed"
                />
              </div>
            </div>

            {cGallery.fromSample && (
              <p className="mt-6 rounded-2xl bg-brand-green text-white px-5 py-3 text-xs sm:text-sm font-medium flex flex-wrap items-center justify-between gap-2 shadow-sm">
                <span>Showing sample photos until the Director’s real campus, study tour & hospital outreach photos are uploaded in Admin Studio.</span>
                <span className="rounded-full bg-brand-gold text-brand-ink px-3 py-0.5 text-xs font-bold">Ready for Uploads</span>
              </p>
            )}

            <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div role="tablist" aria-label="Filter gallery by album" className="flex flex-wrap gap-2">
                {categories.map(([cat, count]) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      role="tab"
                      aria-selected={active}
                      onClick={() => { setCategory(cat); setSlideIdx(0); setLimit(12); }}
                      className={`rounded-full px-4 py-2 text-sm font-bold transition-all hover:-translate-y-0.5 focus:outline-none ${
                        active
                          ? 'bg-brand-green text-white shadow-md shadow-brand-green/25'
                          : 'bg-brand-peach text-brand-ink border border-brand-green/15 hover:bg-brand-orange hover:text-white hover:border-brand-orange'
                      }`}
                    >
                      {cat} <span className={`ml-1 text-xs ${active ? 'text-brand-gold' : 'opacity-75'}`}>({count})</span>
                    </button>
                  );
                })}
              </div>

              <label className="relative block w-full lg:w-64 shrink-0">
                <span className="sr-only">Search photos</span>
                <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setSlideIdx(0); }}
                  placeholder="Search albums..."
                  className="w-full rounded-full border border-brand-green/20 bg-brand-cream py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-orange focus:bg-white"
                />
              </label>
            </div>

            {slideItem && (
              <div
                onMouseEnter={() => setSlidePaused(true)}
                onMouseLeave={() => setSlidePaused(false)}
                onFocus={() => setSlidePaused(true)}
                onBlur={() => setSlidePaused(false)}
                className="mt-8 grid lg:grid-cols-12 rounded-3xl overflow-hidden bg-brand-green shadow-2xl border-2 border-brand-green/20"
              >
                {/* Full-height photo container with zero-gap overlapping crossfade */}
                <div className="lg:col-span-8 relative h-[280px] sm:h-[400px] lg:h-full lg:min-h-[480px] bg-brand-darkGreen overflow-hidden">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={slideItem.id || slideItem.image + safeSlideIdx}
                      initial={{ opacity: 0, scale: 1.04, zIndex: 2 }}
                      animate={{ opacity: 1, scale: 1, zIndex: 2 }}
                      exit={{ opacity: 1, zIndex: 1 }}
                      transition={{ opacity: { duration: 0.75, ease: 'easeInOut' }, scale: { duration: 0.9, ease } }}
                      className="absolute inset-0"
                    >
                      <Photo
                        loading="eager"
                        src={cdn(slideItem.image, 1100)}
                        alt={slideItem.imageAlt || slideItem.title}
                        icon={Camera}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(safeSlideIdx)}
                    aria-label={`Open ${slideItem.title} full screen`}
                    className="absolute inset-0 z-10 cursor-zoom-in focus:outline-none"
                  />
                </div>

                <div className="lg:col-span-4 p-7 sm:p-9 text-white flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={slideItem.id || slideItem.image + safeSlideIdx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35, ease }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-brand-orange px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                          {slideItem.category || 'Campus'}
                        </span>
                        <span className="text-xs font-bold text-brand-gold tabular-nums">
                          Photo {safeSlideIdx + 1} of {filtered.length}
                        </span>
                      </div>

                      <h3 className="disp mt-5 text-2xl sm:text-3xl font-semibold leading-snug">
                        {slideItem.title}
                      </h3>

                      {slideItem.caption && (
                        <p className="mt-3 text-base text-emerald-50/90 leading-relaxed">
                          {slideItem.caption}
                        </p>
                      )}

                      {(slideItem.location || slideItem.date) && (
                        <div className="mt-5 pt-4 border-t border-white/15 space-y-1.5 text-sm text-brand-gold font-medium">
                          {slideItem.location && <p className="flex items-center gap-2"><MapPin size={14} /> {slideItem.location}</p>}
                          {slideItem.date && <p className="flex items-center gap-2"><Calendar size={14} /> {slideItem.date}</p>}
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-8 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(safeSlideIdx)}
                        className="inline-flex items-center gap-2 rounded-full bg-white text-brand-green hover:bg-brand-gold hover:text-brand-ink px-5 py-2.5 text-sm font-bold transition-colors"
                      >
                        <Maximize2 size={14} /> Full screen
                      </button>

                      {filtered.length > 1 && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => stepSlide(-1)}
                            aria-label="Previous slide"
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-brand-orange transition-colors"
                          >
                            <ChevronLeft size={19} />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepSlide(1)}
                            aria-label="Next slide"
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-brand-orange transition-colors"
                          >
                            <ChevronRight size={19} />
                          </button>
                        </div>
                      )}
                    </div>

                    {filtered.length > 1 && (
                      <div className="flex flex-wrap gap-1.5">
                        {filtered.slice(0, 12).map((it, idx) => (
                          <button
                            key={it.id || idx}
                            type="button"
                            onClick={() => setSlideIdx(idx)}
                            aria-label={`Show photo ${idx + 1}`}
                            className={`h-2 rounded-full transition-all ${idx === safeSlideIdx ? 'w-7 bg-brand-gold' : 'w-2 bg-white/35 hover:bg-white'}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 3. GAP-FREE SMART PHOTO WALL */}
        <div className="bg-[#D8EDE0] leading-none"><Wave fillClass="fill-brand-darkGreen" /></div>
        <section
          id="photo-wall"
          onMouseMove={onWallMove}
          className="relative bg-brand-darkGreen text-white pt-8 pb-20 lg:pb-28 overflow-hidden"
        >
          <motion.div style={{ y: dotsShift }} className="sl-dots pointer-events-none absolute -inset-y-24 inset-x-0 opacity-[0.16]" aria-hidden="true" />
          <motion.div style={{ background: wallSpot }} className="pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7">
                <Eyebrow n="02" light>Captured Across St. Lucia</Eyebrow>
                <h2 className="disp mt-2 text-3xl sm:text-4xl font-semibold text-white">
                  {category === 'All' ? 'Every Living Memory in One Place' : category}
                </h2>
              </div>
              <div className="lg:col-span-5 lg:text-right">
                <AliveText
                  text="Tap any photograph below to step inside the moment in full screen."
                  className="text-sm sm:text-base text-emerald-100/90"
                  minOpacity={0.35}
                />
              </div>
            </div>

            {visibleItems.length === 0 ? (
              <div className="mt-10 rounded-3xl border border-dashed border-white/25 bg-white/5 py-16 text-center">
                <Camera className="mx-auto h-10 w-10 text-brand-gold" />
                <p className="disp mt-3 text-xl font-semibold text-white">No photos match your search</p>
                <button onClick={() => { setCategory('All'); setSearch(''); }} className="mt-4 rounded-full bg-brand-orange text-white px-5 py-2 text-sm font-bold">
                  Show all photos
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleItems.map((item, idx) => {
                  const sp = spans[idx] || { lg: 1, sm: 1 };
                  const isFullRowBanner = sp.lg === 3;
                  const isWide = sp.lg >= 2;
                  return (
                    <motion.article
                      key={item.id || item.title + idx}
                      initial={reduce ? false : { opacity: 0, y: 26 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.65, delay: (idx % 6) * 0.06, ease }}
                      className={`group rounded-3xl overflow-hidden border border-white/15 bg-[#114B30] shadow-2xl hover:-translate-y-1 transition-all ${smSpanCls[sp.sm]} ${lgSpanCls[sp.lg]} ${
                        isFullRowBanner ? 'grid lg:grid-cols-12' : 'flex flex-col'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        aria-label={`Enlarge ${item.title}`}
                        className={`relative w-full overflow-hidden focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold ${
                          isFullRowBanner
                            ? 'lg:col-span-7 h-64 sm:h-80 lg:h-full lg:min-h-[320px]'
                            : isWide
                              ? 'h-64 sm:h-72'
                              : 'h-60'
                        }`}
                      >
                        <Photo
                          src={cdn(item.image, isWide ? 1000 : 650)}
                          alt={item.imageAlt || item.title}
                          icon={Camera}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </button>

                      <div className={`p-6 sm:p-7 flex-1 flex flex-col justify-between text-white ${isFullRowBanner ? 'lg:col-span-5 lg:p-9' : ''}`}>
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-brand-orange px-3 py-0.5 text-xs font-bold text-white">
                              {item.category || 'Campus'}
                            </span>
                            {item.date && <span className="text-xs font-semibold text-brand-gold">{item.date}</span>}
                          </div>

                          <h3 className={`disp mt-3 font-semibold leading-snug group-hover:text-brand-gold transition-colors ${isFullRowBanner ? 'text-2xl sm:text-3xl' : 'text-xl'}`}>
                            <button type="button" onClick={() => setLightboxIdx(idx)} className="text-left focus:outline-none">
                              {item.title}
                            </button>
                          </h3>

                          {item.caption && (
                            <p className={`mt-2 text-emerald-50/85 leading-relaxed ${isFullRowBanner ? 'text-base' : 'text-sm line-clamp-2'}`}>
                              {item.caption}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <span className="text-emerald-100/80 truncate flex items-center gap-1.5">
                            {item.location && <><MapPin size={13} className="text-brand-gold shrink-0" /> {item.location}</>}
                          </span>
                          <button
                            type="button"
                            onClick={() => setLightboxIdx(idx)}
                            className="shrink-0 inline-flex items-center gap-1.5 font-bold text-brand-gold hover:text-white transition-colors"
                          >
                            <Maximize2 size={13} /> View photo
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}

            {filtered.length > limit && (
              <div className="mt-12 text-center">
                <button
                  onClick={() => setLimit((l) => l + 12)}
                  className="rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-8 py-3.5 text-sm sm:text-base font-bold shadow-xl transition-colors"
                >
                  Load more photos ({filtered.length - limit} remaining)
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 4. WARM PEACH CLOSING CTA */}
        <div className="bg-brand-peach leading-none"><Wave flip fillClass="fill-brand-darkGreen" /></div>
        <section className="bg-brand-peach pt-8 pb-20 px-4">
          <div className="max-w-5xl mx-auto rounded-3xl bg-brand-green text-white p-8 sm:p-12 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left relative overflow-hidden">
            <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />
            <div className="relative">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">Visit Us in Wabigalo</span>
              <h2 className="disp mt-2 text-3xl sm:text-4xl font-semibold leading-tight">
                Walk our grounds and feel the St. Lucia spirit
              </h2>
              <p className="mt-2 text-emerald-50/90 max-w-xl">
                {site.address} — parents and guardians are warmly welcome to visit any day of the week.
              </p>
            </div>
            <div className="relative flex flex-wrap justify-center gap-3 shrink-0">
              <Link to="/admissions" className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 rounded-full text-base font-bold shadow-lg transition-colors">
                Apply now <ArrowRight size={17} />
              </Link>
              <a href={`tel:${site.phoneTel}`} className="inline-flex items-center gap-2 border border-white/40 hover:bg-white/10 px-6 py-3.5 rounded-full text-base font-semibold transition-colors">
                <Phone size={17} /> {site.phone}
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* FULLSCREEN LIGHTBOX VIEWER */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <motion.figure
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.25, ease }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl"
            >
              <img
                key={activePhoto.image + lightboxIdx}
                src={cdn(activePhoto.image, 1400)}
                alt={activePhoto.imageAlt || activePhoto.title}
                decoding="async"
                className="max-h-[72vh] w-full rounded-2xl object-contain mx-auto"
              />
              <figcaption className="mt-5 text-center text-white max-w-2xl mx-auto">
                <span className="inline-block rounded-full bg-brand-orange px-3.5 py-0.5 text-xs font-bold uppercase tracking-wider">
                  {activePhoto.category}
                </span>
                <b className="disp block mt-2 text-xl sm:text-2xl font-semibold">{activePhoto.title}</b>
                {activePhoto.caption && <p className="mt-1.5 text-sm sm:text-base text-white/80">{activePhoto.caption}</p>}
                {(activePhoto.location || activePhoto.date) && (
                  <p className="mt-2 text-xs text-brand-gold font-semibold">
                    {[activePhoto.location, activePhoto.date].filter(Boolean).join(' · ')}
                  </p>
                )}
              </figcaption>
            </motion.figure>

            <button
              aria-label="Close photo"
              onClick={() => setLightboxIdx(null)}
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-green hover:bg-brand-orange hover:text-white shadow-xl transition-colors"
            >
              <X size={20} />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  aria-label="Previous photo"
                  onClick={(e) => { e.stopPropagation(); stepPhoto(-1); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-green hover:bg-brand-orange hover:text-white shadow-xl transition-colors"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  aria-label="Next photo"
                  onClick={(e) => { e.stopPropagation(); stepPhoto(1); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-green hover:bg-brand-orange hover:text-white shadow-xl transition-colors"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}