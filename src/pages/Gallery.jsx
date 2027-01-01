import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion, AnimatePresence, MotionConfig, useScroll,
  useSpring, useReducedMotion, useMotionValue, useMotionTemplate
} from 'framer-motion';
import {
  Camera, ChevronRight, ChevronLeft, X, Maximize2, ArrowRight, Phone
} from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { useContent } from '../lib/content';
import { cdn } from '../lib/cloudinary';
import { Photo, Reveal, usePageMeta } from '../components/ui';

const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.95) 1.3px,transparent 1.3px);background-size:26px 26px;animation:sl-dots 5.5s linear infinite}
@media (prefers-reduced-motion:reduce){.sl-dots{animation:none}}
`;

function TikTokIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

const LIGHT_GREEN = '#D4ECDC';
const img = (id, w = 960) => cdn(`https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`, w);
const ease = [0.22, 1, 0.36, 1];

// Fallback preview photos shown only if your Photo Gallery database is completely empty
const sampleGallery = [
  { id: 'g1', caption: 'Bright classrooms welcoming Nursery & Primary learners in Wabigalo', category: 'Campus & Facilities', image: img('photo-1588072432836-e10032774350', 1000), featured: true, published: true },
  { id: 'g2', caption: 'Exploring Uganda first-hand on school study tours', category: 'Study Tours', image: img('photo-1503676260728-1c00da094a0b', 900), featured: false, published: true },
  { id: 'g3', caption: 'Trophy-winning football & netball squads', category: 'Events & Trophies', image: img('photo-1763639700456-e243b444c974', 1000), featured: true, published: true },
  { id: 'g4', caption: 'Teamwork and lively discussion in class', category: 'Campus & Facilities', image: img('photo-1509062522246-3755977927d7', 900), featured: false, published: true },
  { id: 'g5', caption: 'Swearing-in of our pupil prefectorial body', category: 'Events & Trophies', image: img('photo-1581726690015-c9861fa5057f', 900), featured: false, published: true },
  { id: 'g6', caption: 'Music, Dance & Drama on stage', category: 'Events & Trophies', image: img('photo-1588075592405-d3d4f0846961', 900), featured: false, published: true },
];

const textOf = (it) => String(it.caption || it.title || '').trim();
const altOf = (it) => it.imageAlt || textOf(it) || it.category || 'St. Lucia Learning Centre photo';
const stampOf = (it) => {
  const v = it.updatedAt;
  if (!v) return 0;
  if (typeof v.toDate === 'function') return v.toDate().getTime();
  if (typeof v.seconds === 'number') return v.seconds * 1000;
  const t = new Date(v).getTime();
  return isNaN(t) ? 0 : t;
};

// Packs photos into justified Google-Photos-style rows: zero cropping AND zero lopsided gaps
function packJustifiedRows(items, ratios, targetSum = 2.6, maxPerRow = 3) {
  const n = items.length;
  if (!n) return [];
  const entries = items.map((item, idx) => ({
    item,
    idx,
    ratio: ratios[item.id || item.image] || 1.33,
  }));
  if (n === 1) return [entries];

  const rows = [];
  let i = 0;
  while (i < n) {
    const rem = n - i;
    if (rem <= 2) {
      rows.push(entries.slice(i));
      break;
    }
    if (rem === 4 && maxPerRow >= 2) {
      rows.push(entries.slice(i, i + 2));
      rows.push(entries.slice(i + 2, i + 4));
      break;
    }
    const row = [];
    let sum = 0;
    while (i < n && row.length < maxPerRow) {
      if (n - i === 1 && row.length >= 2) break;
      row.push(entries[i]);
      sum += entries[i].ratio;
      i += 1;
      if (sum >= targetSum && n - i !== 1) break;
    }
    rows.push(row);
  }

  if (rows.length >= 2 && rows[rows.length - 1].length === 1 && rows[rows.length - 2].length >= 3) {
    const moved = rows[rows.length - 2].pop();
    rows[rows.length - 1].unshift(moved);
  }
  return rows;
}

export default function Gallery() {
  const site = useSiteInfo();
  usePageMeta(
    `Photo Gallery | ${site.fullName}`,
    `Photos from ${site.fullName} in Wabigalo, Mityana — campus life, study tours, sports, and celebrations.`
  );

  const cGallery = useContent('gallery', sampleGallery);
  const waitingForReal = cGallery.loading && cGallery.fromSample;
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const hx = useMotionValue(360), hy = useMotionValue(160);
  const heroSpot = useMotionTemplate`radial-gradient(460px circle at ${hx}px ${hy}px, rgba(251,191,36,0.20), transparent 65%)`;
  const onHeroMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); hx.set(e.clientX - r.left); hy.set(e.clientY - r.top); };

  const [category, setCategory] = useState('All');
  const [limit, setLimit] = useState(18);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [ratios, setRatios] = useState({});

  const recordRatio = (key, imgEl) => {
    if (!key || !imgEl?.naturalWidth || !imgEl?.naturalHeight) return;
    const raw = imgEl.naturalWidth / imgEl.naturalHeight;
    const clamped = Math.max(0.5, Math.min(2.2, Number(raw.toFixed(3))));
    setRatios((prev) => (prev[key] === clamped ? prev : { ...prev, [key]: clamped }));
  };

  const liveItems = useMemo(() => {
    return cGallery.items
      .filter((it) => it.published !== false && it.image)
      .sort((a, b) => stampOf(b) - stampOf(a));
  }, [cGallery.items]);

  const categories = useMemo(() => {
    const map = new Map();
    liveItems.forEach((it) => {
      const cat = String(it.category || '').trim();
      if (cat) map.set(cat, (map.get(cat) || 0) + 1);
    });
    if (map.size === 0) return [];
    return [['All', liveItems.length], ...Array.from(map.entries())];
  }, [liveItems]);

  const activeCategory = categories.some(([c]) => c === category) ? category : 'All';

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return liveItems;
    return liveItems.filter((it) => String(it.category || '').trim() === activeCategory);
  }, [liveItems, activeCategory]);

  const visibleItems = filtered.slice(0, limit);
  const tabletRows = useMemo(() => packJustifiedRows(visibleItems, ratios, 1.9, 2), [visibleItems, ratios]);
  const desktopRows = useMemo(() => packJustifiedRows(visibleItems, ratios, 2.55, 3), [visibleItems, ratios]);

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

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

  const renderCard = (item, idx, { ratio = null, singleSolo = false, imgWidth = 960 } = {}) => {
    const key = item.id || item.image;
    const caption = textOf(item);
    const cat = String(item.category || '').trim();
    const flexStyle = ratio
      ? { flex: `${ratio} 1 0%`, aspectRatio: String(ratio) }
      : undefined;

    return (
      <motion.figure
        key={`${key}-${idx}`}
        style={flexStyle}
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-30px' }}
        transition={{ duration: 0.45, delay: (idx % 6) * 0.04, ease }}
        className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#B8DEC5] shadow-md hover:shadow-2xl transition-shadow min-w-0 ${
          singleSolo ? 'max-w-4xl mx-auto w-full' : 'w-full'
        }`}
      >
        <button
          type="button"
          onClick={() => setLightboxIdx(idx)}
          aria-label={`View photo${caption ? `: ${caption}` : ''}`}
          className={`relative block w-full cursor-zoom-in focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-orange ${
            ratio ? 'h-full' : ''
          }`}
        >
          <Photo
            loading={idx < 4 ? 'eager' : 'lazy'}
            src={cdn(item.image, imgWidth)}
            alt={altOf(item)}
            icon={Camera}
            onLoad={(e) => recordRatio(key, e.currentTarget)}
            className={`w-full block transition-transform duration-700 group-hover:scale-[1.03] ${
              ratio
                ? 'h-full object-cover object-center'
                : singleSolo
                  ? 'h-auto max-h-[75vh] object-contain bg-[#0B2E1D]'
                  : 'h-auto'
            }`}
          />

          {/* Subtle hover zoom badge */}
          <span className="pointer-events-none absolute right-3 top-3 z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/95 text-brand-green opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100">
            <Maximize2 size={14} />
          </span>

          {/* Optional category pill */}
          {cat && (
            <span
              style={{ backgroundColor: 'rgba(25, 115, 72, 0.90)' }}
              className="pointer-events-none absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-[11px] font-bold text-brand-gold shadow-md backdrop-blur-md border border-white/20 max-w-[calc(100%-3.5rem)] truncate"
            >
              {cat}
            </span>
          )}

          {/* Optional description badge (light frosted glass hugging ONLY the words) */}
          {caption && (
            <figcaption className="pointer-events-none absolute inset-x-2.5 sm:inset-x-3 bottom-2.5 sm:bottom-3 z-10 flex justify-start">
              <span
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.88)', color: '#104F31' }}
                className="inline-block max-w-full rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 text-left text-xs sm:text-sm font-semibold leading-snug shadow-md backdrop-blur-md border border-white/60 line-clamp-3"
              >
                {caption}
              </span>
            </figcaption>
          )}
        </button>
      </motion.figure>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />

      <div className="sl text-brand-ink overflow-x-clip" style={{ backgroundColor: LIGHT_GREEN }}>

        {/* COMPACT PHOTO-FIRST HEADER */}
        <section onMouseMove={onHeroMove} className="relative bg-brand-green text-white pt-[calc(var(--nav-h,96px)+1.75rem)] pb-8 sm:pb-10 overflow-hidden">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <motion.div style={{ background: heroSpot }} className="pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-emerald-100">
                <Link to="/" className="hover:text-brand-gold transition-colors">Home</Link>
                <ChevronRight size={14} />
                <span className="text-brand-gold font-semibold">Photo Gallery</span>
              </nav>
              <h1 className="disp mt-3 text-3xl sm:text-5xl font-semibold leading-tight">
                <Reveal>School <span className="text-brand-gold italic">Photo Gallery</span></Reveal>
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-2 text-xs sm:text-sm font-bold text-white backdrop-blur-xs">
                <Camera size={15} className="text-brand-gold" />
                {waitingForReal ? 'Loading photos...' : `${liveItems.length} Photo${liveItems.length === 1 ? '' : 's'}`}
              </span>
            </div>
          </div>
        </section>

        {/* Wave transition directly into LIGHT_GREEN */}
        <div className="bg-brand-green leading-none">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-8 w-full md:h-14" aria-hidden="true">
            <path fill={LIGHT_GREEN} d="M0,30 C240,62 480,0 720,26 C960,50 1200,6 1440,30 L1440,60 L0,60 Z" />
          </svg>
        </div>

        {/* LIGHTER GREEN JUSTIFIED PHOTO GALLERY */}
        <section className="min-h-[75vh] pt-4 pb-16 lg:pb-24" style={{ backgroundColor: LIGHT_GREEN }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            {!waitingForReal && cGallery.fromSample && (
              <p className="mb-6 rounded-2xl bg-brand-green text-white px-5 py-2.5 text-xs sm:text-sm font-medium flex flex-wrap items-center justify-between gap-2 shadow-sm">
                <span>Showing preview photos until you upload your real photos in Admin Studio → Photo Gallery.</span>
                <span className="rounded-full bg-brand-gold text-brand-ink px-3 py-0.5 text-xs font-bold">Preview</span>
              </p>
            )}

            {/* Optional category filter bar */}
            {!waitingForReal && categories.length > 0 && (
              <div role="tablist" aria-label="Filter gallery by category" className="mb-7 flex flex-wrap gap-2">
                {categories.map(([cat, count]) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      role="tab"
                      aria-selected={active}
                      onClick={() => { setCategory(cat); setLimit(18); }}
                      className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all hover:-translate-y-0.5 focus:outline-none ${
                        active
                          ? 'bg-brand-green text-white shadow-md'
                          : 'bg-white/90 text-brand-ink border border-brand-green/15 hover:bg-brand-orange hover:text-white hover:border-brand-orange'
                      }`}
                    >
                      {cat} <span className={`ml-1 text-xs ${active ? 'text-brand-gold' : 'opacity-70'}`}>({count})</span>
                    </button>
                  );
                })}
              </div>
            )}

            {waitingForReal ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-label="Loading gallery photos">
                {[260, 320, 280, 300, 250, 310].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}px` }}
                    className="rounded-2xl sm:rounded-3xl bg-[#BCE0C9] animate-pulse"
                  />
                ))}
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="min-h-[55vh] flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-green/30 bg-white/60 py-16 px-6 text-center">
                <Camera className="h-10 w-10 text-brand-green" />
                <p className="disp mt-3 text-xl font-semibold text-brand-green">No photos in this category yet</p>
                {activeCategory !== 'All' && (
                  <button onClick={() => setCategory('All')} className="mt-4 rounded-full bg-brand-orange text-white px-5 py-2 text-sm font-bold">
                    Show all photos
                  </button>
                )}
              </div>
            ) : visibleItems.length === 1 ? (
              <div>{renderCard(visibleItems[0], 0, { singleSolo: true, imgWidth: 1400 })}</div>
            ) : (
              <>
                {/* Mobile: 1 column, natural height per photo */}
                <div className="space-y-4 sm:hidden">
                  {visibleItems.map((item, idx) => renderCard(item, idx, { imgWidth: 760 }))}
                </div>

                {/* Tablet: Justified 2-item rows */}
                <div className="hidden sm:block lg:hidden space-y-4">
                  {tabletRows.map((row, rIdx) => (
                    <div key={`trow-${rIdx}`} className="flex items-stretch gap-4">
                      {row.map(({ item, idx, ratio }) => renderCard(item, idx, { ratio, imgWidth: 850 }))}
                    </div>
                  ))}
                </div>

                {/* Desktop: Justified 2-3 item rows */}
                <div className="hidden lg:block space-y-5">
                  {desktopRows.map((row, rIdx) => (
                    <div key={`drow-${rIdx}`} className="flex items-stretch gap-5">
                      {row.map(({ item, idx, ratio }) => renderCard(item, idx, { ratio, imgWidth: ratio > 1.2 ? 1050 : 800 }))}
                    </div>
                  ))}
                </div>
              </>
            )}

            {!waitingForReal && filtered.length > limit && (
              <div className="mt-10 text-center">
                <button
                  onClick={() => setLimit((l) => l + 18)}
                  className="rounded-full bg-brand-green hover:bg-brand-darkGreen text-white px-8 py-3.5 text-sm sm:text-base font-bold shadow-lg transition-colors"
                >
                  Load more photos ({filtered.length - limit} remaining)
                </button>
              </div>
            )}

            {/* TIKTOK VIDEO SPOTLIGHT */}
            {site.tiktokUrl && (
              <div className="mt-12 rounded-3xl bg-[#142119] text-white p-6 sm:p-7 shadow-xl border border-brand-green/30 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-orange text-white shadow-md">
                    <TikTokIcon className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold block">Official TikTok</span>
                    <h3 className="disp text-xl sm:text-2xl font-semibold text-white truncate">{site.tiktokHandle}</h3>
                    <p className="text-sm text-emerald-100/85">Watch more videos of classroom life, sports & celebrations on TikTok.</p>
                  </div>
                </div>
                <a
                  href={site.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white hover:bg-brand-orange text-[#142119] hover:text-white px-6 py-3 text-sm font-bold shadow-md transition-colors"
                >
                  <TikTokIcon className="w-4 h-4" /> Follow on TikTok <ArrowRight size={15} />
                </a>
              </div>
            )}

            {/* CLEAN COMPACT CTA CARD WITH BOTH PHONE NUMBERS */}
            <div className="mt-8 rounded-3xl bg-brand-green text-white p-7 sm:p-10 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left relative overflow-hidden">
              <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />
              <div className="relative">
                <h2 className="disp text-2xl sm:text-3xl font-semibold">Visit {site.fullName} in Wabigalo, Mityana</h2>
                <p className="mt-1.5 text-sm sm:text-base text-emerald-50/90">{site.address}</p>
              </div>
              <div className="relative flex flex-wrap justify-center gap-3 shrink-0">
                <Link to="/admissions" className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-6 py-3 rounded-full text-sm sm:text-base font-bold shadow-md transition-colors">
                  Apply now <ArrowRight size={16} />
                </Link>
                <a href={`tel:${site.phoneTel}`} className="inline-flex items-center gap-2 border border-white/40 hover:bg-white/10 px-5 py-3 rounded-full text-sm sm:text-base font-semibold transition-colors">
                  <Phone size={16} /> {site.phone}
                </a>
                {site.secondaryPhone && (
                  <a href={`tel:${site.secondaryPhoneTel}`} className="inline-flex items-center gap-2 border border-white/40 hover:bg-white/10 px-5 py-3 rounded-full text-sm sm:text-base font-semibold transition-colors">
                    <Phone size={16} /> {site.secondaryPhone}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* FULLSCREEN LIGHTBOX */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={altOf(activePhoto)}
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
                alt={altOf(activePhoto)}
                decoding="async"
                className="max-h-[78vh] w-full rounded-2xl object-contain mx-auto"
              />
              {(textOf(activePhoto) || activePhoto.category) && (
                <figcaption className="mt-4 text-center text-white max-w-2xl mx-auto">
                  {activePhoto.category && (
                    <span className="inline-block rounded-full bg-brand-orange px-3.5 py-0.5 text-xs font-bold uppercase tracking-wider">
                      {activePhoto.category}
                    </span>
                  )}
                  {textOf(activePhoto) && (
                    <p className="mt-2 text-base sm:text-lg font-medium text-white/95">{textOf(activePhoto)}</p>
                  )}
                </figcaption>
              )}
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