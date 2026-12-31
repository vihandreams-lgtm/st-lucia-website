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

const LIGHT_GREEN = '#D4ECDC';
const img = (id, w = 960) => cdn(`https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`, w);
const ease = [0.22, 1, 0.36, 1];

// Fallback preview photos shown only while your Photo Gallery database is empty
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
const stampOf = (it) => (it.updatedAt?.toDate ? it.updatedAt.toDate().getTime() : 0);

// Builds exact, self-contained rows so every single row fills 100% of the screen width with zero trailing gaps
function buildGalleryRows(items, allowFeatured) {
  const n = items.length;
  if (!n) return [];
  const rows = [];
  let i = 0;

  while (i < n) {
    const rem = n - i;
    if (rem === 1) {
      rows.push({ items: [{ item: items[i], idx: i }], type: 'one', solo: n === 1 });
      i += 1;
    } else if (rem === 2) {
      rows.push({ items: [{ item: items[i], idx: i }, { item: items[i + 1], idx: i + 1 }], type: 'two', few: n <= 4 });
      i += 2;
    } else if (rem === 4) {
      rows.push({ items: [{ item: items[i], idx: i }, { item: items[i + 1], idx: i + 1 }], type: 'two', few: n <= 4 });
      rows.push({ items: [{ item: items[i + 2], idx: i + 2 }, { item: items[i + 3], idx: i + 3 }], type: 'two', few: n <= 4 });
      i += 4;
    } else if (allowFeatured && (items[i]?.featured || items[i + 1]?.featured) && rem >= 5) {
      rows.push({
        items: [{ item: items[i], idx: i }, { item: items[i + 1], idx: i + 1 }],
        type: 'two-featured',
        widePos: items[i]?.featured ? 0 : 1,
      });
      i += 2;
    } else {
      rows.push({
        items: [
          { item: items[i], idx: i },
          { item: items[i + 1], idx: i + 1 },
          { item: items[i + 2], idx: i + 2 },
        ],
        type: 'three',
        few: n === 3,
      });
      i += 3;
    }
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
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const hx = useMotionValue(360), hy = useMotionValue(160);
  const heroSpot = useMotionTemplate`radial-gradient(460px circle at ${hx}px ${hy}px, rgba(251,191,36,0.20), transparent 65%)`;
  const onHeroMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); hx.set(e.clientX - r.left); hy.set(e.clientY - r.top); };

  const [category, setCategory] = useState('All');
  const [limit, setLimit] = useState(18);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const liveItems = useMemo(() => {
    return cGallery.items
      .filter((it) => it.published !== false && it.image)
      .sort((a, b) => stampOf(b) - stampOf(a));
  }, [cGallery.items]);

  // Only show category tabs when photos actually have categories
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
  const rows = useMemo(
    () => buildGalleryRows(visibleItems, activeCategory === 'All'),
    [visibleItems, activeCategory]
  );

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

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />

      <div className="sl text-brand-ink overflow-x-clip" style={{ backgroundColor: LIGHT_GREEN }}>

        {/* COMPACT PHOTO-FIRST HEADER */}
        <section onMouseMove={onHeroMove} className="relative bg-brand-green text-white pt-28 sm:pt-32 pb-8 sm:pb-10 overflow-hidden">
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
                <Camera size={15} className="text-brand-gold" /> {liveItems.length} Photo{liveItems.length === 1 ? '' : 's'}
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

        {/* LIGHTER GREEN FULL-BLEED PHOTO ROWS */}
        <section className="min-h-[75vh] pt-4 pb-16 lg:pb-24" style={{ backgroundColor: LIGHT_GREEN }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            {cGallery.fromSample && (
              <p className="mb-6 rounded-2xl bg-brand-green text-white px-5 py-2.5 text-xs sm:text-sm font-medium flex flex-wrap items-center justify-between gap-2 shadow-sm">
                <span>Showing preview photos until you upload your real photos in Admin Studio → Photo Gallery.</span>
                <span className="rounded-full bg-brand-gold text-brand-ink px-3 py-0.5 text-xs font-bold">Preview</span>
              </p>
            )}

            {/* Optional category filter bar (auto-hides if no categories exist) */}
            {categories.length > 0 && (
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

            {visibleItems.length === 0 ? (
              <div className="min-h-[55vh] flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-green/30 bg-white/60 py-16 px-6 text-center">
                <Camera className="h-10 w-10 text-brand-green" />
                <p className="disp mt-3 text-xl font-semibold text-brand-green">No photos in this category yet</p>
                {activeCategory !== 'All' && (
                  <button onClick={() => setCategory('All')} className="mt-4 rounded-full bg-brand-orange text-white px-5 py-2 text-sm font-bold">
                    Show all photos
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-5">
                {rows.map((row, rIdx) => {
                  const gridCls =
                    row.type === 'one'
                      ? 'grid grid-cols-1 gap-4 sm:gap-5'
                      : row.type === 'two'
                        ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5'
                        : row.type === 'two-featured'
                          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5'
                          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5';

                  const rowHeight =
                    row.type === 'one'
                      ? (row.solo ? 'h-[60vh] min-h-[360px] max-h-[680px]' : 'h-[290px] sm:h-[380px] lg:h-[440px]')
                      : row.type === 'two'
                        ? (row.few ? 'h-[280px] sm:h-[44vh] sm:min-h-[300px] sm:max-h-[520px]' : 'h-[270px] sm:h-[340px] lg:h-[380px]')
                        : row.type === 'two-featured'
                          ? 'h-[270px] sm:h-[330px] lg:h-[370px]'
                          : (row.few ? 'h-[280px] sm:h-[330px] lg:h-[52vh] lg:min-h-[350px] lg:max-h-[540px]' : 'h-[270px] sm:h-[320px] lg:h-[350px]');

                  return (
                    <div key={`row-${rIdx}`} className={gridCls}>
                      {row.items.map(({ item, idx }, cIdx) => {
                        const caption = textOf(item);
                        const cat = String(item.category || '').trim();

                        let spanCls = '';
                        let isWide = false;
                        if (row.type === 'one') {
                          isWide = true;
                        } else if (row.type === 'two') {
                          isWide = true;
                        } else if (row.type === 'two-featured') {
                          const wide = cIdx === row.widePos;
                          spanCls = wide ? 'lg:col-span-7' : 'lg:col-span-5';
                          isWide = wide;
                        } else if (row.type === 'three') {
                          spanCls = cIdx === 2 ? 'sm:col-span-2 lg:col-span-1' : '';
                        }

                        return (
                          <motion.figure
                            key={item.id || item.image + idx}
                            initial={reduce ? false : { opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-30px' }}
                            transition={{ duration: 0.5, delay: cIdx * 0.06, ease }}
                            className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#B8DEC5] shadow-md hover:shadow-2xl transition-shadow ${spanCls} ${rowHeight}`}
                          >
                            <button
                              type="button"
                              onClick={() => setLightboxIdx(idx)}
                              aria-label={`View photo${caption ? `: ${caption}` : ''}`}
                              className="relative block h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-orange"
                            >
                              <Photo
                                loading={idx < 4 ? 'eager' : 'lazy'}
                                src={cdn(item.image, isWide ? 1150 : 760)}
                                alt={altOf(item)}
                                icon={Camera}
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />

                              {/* Subtle hover zoom badge */}
                              <span className="pointer-events-none absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-brand-green opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100">
                                <Maximize2 size={15} />
                              </span>

                              {/* Optional category pill (botanical green with gold text) */}
                              {cat && (
                                <span
                                  style={{ backgroundColor: 'rgba(25, 115, 72, 0.90)' }}
                                  className="pointer-events-none absolute left-3.5 top-3.5 z-10 rounded-full px-3 py-1 text-[11px] font-bold text-brand-gold shadow-md backdrop-blur-md border border-white/20"
                                >
                                  {cat}
                                </span>
                              )}

                              {/* Optional description badge (light frosted glass with crisp dark-green text, hugging ONLY the words) */}
                              {caption && (
                                <figcaption className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-start">
                                  <span
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.86)', color: '#104F31' }}
                                    className="inline-block max-w-full rounded-xl px-3.5 py-2 text-left text-xs sm:text-sm font-semibold leading-snug shadow-md backdrop-blur-md border border-white/60 line-clamp-3"
                                  >
                                    {caption}
                                  </span>
                                </figcaption>
                              )}
                            </button>
                          </motion.figure>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}

            {filtered.length > limit && (
              <div className="mt-10 text-center">
                <button
                  onClick={() => setLimit((l) => l + 18)}
                  className="rounded-full bg-brand-green hover:bg-brand-darkGreen text-white px-8 py-3.5 text-sm sm:text-base font-bold shadow-lg transition-colors"
                >
                  Load more photos ({filtered.length - limit} remaining)
                </button>
              </div>
            )}

            {/* CLEAN COMPACT CTA CARD WITH BOTH PHONE NUMBERS */}
            <div className="mt-14 rounded-3xl bg-brand-green text-white p-7 sm:p-10 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left relative overflow-hidden">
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