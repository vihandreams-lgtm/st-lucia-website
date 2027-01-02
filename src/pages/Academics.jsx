import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion, AnimatePresence, MotionConfig, useScroll, useTransform,
  useSpring, useReducedMotion, useInView, useMotionValue, useMotionTemplate
} from 'framer-motion';
import {
  Trophy, Award, Search, ArrowRight, ArrowUpRight,
  Phone, ChevronRight, Star, X, Calendar, CheckCircle2, GraduationCap
} from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { useContent, usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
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
const inView = (i = 0) => ({
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-50px' },
  transition: { duration: 0.7, delay: 0.07 * (i % 6), ease },
});

const milestones = [
  ['2013', 'School Founded', 'Initiated in Wabigalo, Mityana to provide quality education.'],
  ['2020', 'MoES Registered', 'Fully registered by the Ministry of Education and Sports in March 2020.'],
  ['2020', 'Pioneer P.7 Class', 'First P.L.E. sitting: 13 candidates, 7 First Grades, best pupil with 7 aggregates.'],
  ['2024', 'UNEB Sitting Centre', 'Awarded Centre No. 670212 with 14/15 First Grades (93%).'],
];

const samplePleYears = [
  {
    id: 'ple-2024',
    year: '2024',
    chapterTag: 'Chapter Two · Official Sitting Centre',
    title: 'Our First Year Sitting UNEB at St. Lucia',
    story: 'In 2024, our pupils sat their Primary Leaving Examinations right here at St. Lucia for the very first time (UNEB Centre No. 670212). Out of 15 candidates, 14 achieved Division One—led by three scholars scoring 7 aggregates.',
    photo: img('photo-1577896851231-70ef18881754', 900),
    totalCandidates: '15',
    firstGrades: '14',
    bestAggregate: '7',
    resultsText: [
      'Bukenya Georgewilliam | 7 | Div 1',
      'Kintu Gideon | 7 | Div 1',
      'Muwonge Fahad | 7 | Div 1',
      'Alinitwe Alvin | 9 | Div 1',
      'Beyinza Pamerah | 9 | Div 1',
      'Nankabirwa Hatima | 9 | Div 1',
      'Nsumba Sadrach | 9 | Div 1',
      'Amuka Musa | 10 | Div 1',
      'Mayega Sharif | 10 | Div 1',
      'Nakyaliwa Sumayyah | 10 | Div 1',
      'Pande Jotham Peagan | 10 | Div 1',
      'Nanteza Allen | 11 | Div 1',
      'Nassolo Benitah | 11 | Div 1',
      'Nakaweesi Josephine | 12 | Div 1',
      'Nakigudde Marion | 15 | Div 2',
    ].join('\n'),
    published: true,
  },
  {
    id: 'ple-2020',
    year: '2020',
    chapterTag: 'Chapter One · Where It All Began',
    title: 'The 2020 Pioneer Class That Opened the Way',
    story: 'Every school remembers its first P.7 class. In 2020, our 13 pioneers sat their national exams and returned with 7 First Grades—with our best pioneer scoring 7 aggregates. They proved what children in Wabigalo can achieve.',
    photo: img('photo-1509062522246-3755977927d7', 900),
    totalCandidates: '13',
    firstGrades: '7',
    bestAggregate: '7',
    resultsText: '',
    published: true,
  },
];

const samplePioneers = [
  {
    id: 'pi-1',
    name: '2020 Pioneer Top Scholar',
    cohort: '2020 Pioneer Class',
    aggregate: '7 Agg. (Div 1)',
    secondarySchool: 'Partner Secondary School',
    olevelPerformance: 'Senior Four Candidate',
    story: 'Led our very first Primary Seven class of 13 candidates in 2020, helping St. Lucia earn 7 First Grades and inspiring every younger pupil who followed.',
    photo: '',
    displayOrder: 1,
    featured: true,
    published: true,
  },
  {
    id: 'pi-2',
    name: '2020 First Grade Scholar A',
    cohort: '2020 Pioneer Class',
    aggregate: '8 Agg. (Div 1)',
    secondarySchool: 'Secondary Placement',
    olevelPerformance: 'In Secondary School',
    story: 'Attained a strong Division One score in the 2020 Primary Leaving Examinations as part of St. Lucia’s pioneering cohort.',
    photo: '',
    displayOrder: 2,
    featured: true,
    published: true,
  },
  {
    id: 'pi-3',
    name: '2020 First Grade Scholar B',
    cohort: '2020 Pioneer Class',
    aggregate: '9 Agg. (Div 1)',
    secondarySchool: 'Secondary Placement',
    olevelPerformance: 'In Secondary School',
    story: 'Achieved First Grade honors in 2020, demonstrating the standard of academic focus established from the beginning.',
    photo: '',
    displayOrder: 3,
    featured: true,
    published: true,
  },
  {
    id: 'pi-4',
    name: 'Bukenya Georgewilliam',
    cohort: '2024 P.L.E. Class',
    aggregate: '7 Agg. (Div 1)',
    secondarySchool: 'Secondary Placement',
    olevelPerformance: 'In Secondary School',
    story: 'One of three top pupils who earned 7 aggregates in 2024 during St. Lucia’s first year as an official UNEB sitting centre.',
    photo: '',
    displayOrder: 1,
    featured: false,
    published: true,
  },
];

const inferDivision = (agg) => {
  const n = Number(agg);
  if (isNaN(n)) return 'Div 1';
  if (n <= 12) return 'Div 1';
  if (n <= 23) return 'Div 2';
  if (n <= 29) return 'Div 3';
  return 'Div 4';
};

function parseResults(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s*[|,-]\s*/).map((s) => s.trim()).filter(Boolean);
      const name = parts[0] || line;
      const agg = parts[1] ? parseInt(parts[1].replace(/\D/g, ''), 10) : null;
      const div = parts[2] || (agg !== null && !isNaN(agg) ? inferDivision(agg) : 'Div 1');
      return { name, aggregate: isNaN(agg) ? '-' : agg, division: div };
    })
    .sort((a, b) => (Number(a.aggregate) || 99) - (Number(b.aggregate) || 99));
}

const shortAgg = (txt) => String(txt || '').replace(/aggregates?/i, 'Agg.');
const aggNumOf = (txt) => {
  const m = String(txt || '').match(/\d+/);
  return m ? parseInt(m[0], 10) : 99;
};

const initialsOf = (name) =>
  String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'SL';

function Avatar({ pi, className = '' }) {
  return (
    <div className={`shrink-0 overflow-hidden bg-brand-orange text-white flex items-center justify-center ${className}`}>
      {pi.photo
        ? <img src={cdn(pi.photo, 200)} alt={pi.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        : <span className="disp font-bold">{initialsOf(pi.name)}</span>}
    </div>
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
      const p = Math.min(1, (now - start) / 850);
      setNum(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, visible, reduce]);

  if (target === null) return <span ref={ref}>{str}</span>;
  return <span ref={ref}>{visible ? `${num}${suffix}` : `0${suffix}`}</span>;
}

function WordToken({ children, progress, range, minOpacity }) {
  const opacity = useTransform(progress, range, [minOpacity, 1]);
  return <motion.span style={{ opacity }} className="inline-block mr-[0.25em]">{children}</motion.span>;
}
function AliveText({ text, className = '', minOpacity = 0.3 }) {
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

export default function Academics() {
  const site = useSiteInfo();
  const plePage = usePage('ple', pageDefaults.ple);
  usePageMeta(
    `P.L.E. Results & Pioneers | ${site.fullName}`,
    `Discover the story of ${site.fullName}'s P.L.E. performance (UNEB Centre No. ${site.unebCentre}), our 2020 Pioneers, and their O-Level progress.`
  );

  const cPle = useContent('pleResults', samplePleYears);
  const cPioneers = useContent('pioneers', samplePioneers);

  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const dotsShift = useTransform(scrollY, [0, 2000], [0, reduce ? 0 : -140]);

  const hx = useMotionValue(360), hy = useMotionValue(220);
  const heroSpot = useMotionTemplate`radial-gradient(460px circle at ${hx}px ${hy}px, rgba(251,191,36,0.18), transparent 65%)`;
  const onHeroMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); hx.set(e.clientX - r.left); hy.set(e.clientY - r.top); };

  const px = useMotionValue(420), py = useMotionValue(240);
  const pioneerSpot = useMotionTemplate`radial-gradient(500px circle at ${px}px ${py}px, rgba(234,88,12,0.22), transparent 65%)`;
  const onPioneerMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); px.set(e.clientX - r.left); py.set(e.clientY - r.top); };

  const years = useMemo(() => {
    return cPle.items
      .filter((it) => it.published !== false && it.year)
      .map((it) => {
        const rows = parseResults(it.resultsText);
        const total = it.totalCandidates || (rows.length ? String(rows.length) : '-');
        const div1 = it.firstGrades || (rows.length ? String(rows.filter((r) => String(r.division).includes('1') || Number(r.aggregate) <= 12).length) : '-');
        const best = it.bestAggregate || (rows.length && rows[0].aggregate !== '-' ? String(rows[0].aggregate) : '-');
        return { ...it, rows, total, div1, best };
      })
      .sort((a, b) => String(b.year).localeCompare(String(a.year)));
  }, [cPle.items]);

  const pioneersList = useMemo(() => {
    return cPioneers.items.filter((p) => p.published !== false && p.name);
  }, [cPioneers.items]);

  const cohorts = useMemo(() => {
    return Array.from(new Set(pioneersList.map((p) => p.cohort).filter(Boolean))).sort().reverse();
  }, [pioneersList]);

  // Priority 1: Any pupils with `featured === true` (Top 3 Card toggle ON)
  // Priority 2: If none are explicitly toggled on, use the chosen cohort or the first cohort
  const explicitlyFeatured = useMemo(() => {
    return pioneersList
      .filter((p) => p.featured === true)
      .sort((a, b) => {
        const ordA = Number(a.displayOrder) || 999;
        const ordB = Number(b.displayOrder) || 999;
        if (ordA !== ordB) return ordA - ordB;
        return aggNumOf(a.aggregate) - aggNumOf(b.aggregate);
      });
  }, [pioneersList]);

  // Determine which cohort name to display in the eyebrow and summary line
  const displayedCohortName = useMemo(() => {
    if (explicitlyFeatured.length > 0) {
      // If the starred pupils are all from the same class, show that class name!
      const uniqueClasses = Array.from(new Set(explicitlyFeatured.map((p) => p.cohort).filter(Boolean)));
      if (uniqueClasses.length === 1) return uniqueClasses[0];
      return uniqueClasses.join(' & ');
    }
    const desired = String(plePage.featuredCohort || '').trim();
    if (desired && cohorts.includes(desired)) return desired;
    return cohorts[0] || 'Pioneers & Alumni';
  }, [explicitlyFeatured, plePage.featuredCohort, cohorts]);

  // The 3 pupils shown in the top cards
  const featured = useMemo(() => {
    if (explicitlyFeatured.length > 0) {
      return explicitlyFeatured.slice(0, 3);
    }
    // Fallback: top 3 pupils from the chosen cohort
    const list = pioneersList.filter((p) => p.cohort === displayedCohortName);
    const pool = list.length > 0 ? list : pioneersList;
    return [...pool]
      .sort((a, b) => {
        const ordA = Number(a.displayOrder) || 999;
        const ordB = Number(b.displayOrder) || 999;
        if (ordA !== ordB) return ordA - ordB;
        const agg = aggNumOf(a.aggregate) - aggNumOf(b.aggregate);
        if (agg !== 0) return agg;
        return String(a.name).localeCompare(String(b.name));
      })
      .slice(0, 3);
  }, [explicitlyFeatured, pioneersList, displayedCohortName]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [yearInput, setYearInput] = useState('');
  const [yearMsg, setYearMsg] = useState('');

  const [sheetModalOpen, setSheetModalOpen] = useState(false);
  const [modalFilter, setModalFilter] = useState('all');
  const [modalSearch, setModalSearch] = useState('');
  const [storyModal, setStoryModal] = useState(null);

  const [pioneersOpen, setPioneersOpen] = useState(false);
  const [pioneerSearch, setPioneerSearch] = useState('');
  const [pioneerFilter, setPioneerFilter] = useState('all');

  const safeIdx = years.length ? activeIdx % years.length : 0;
  const activeCohort = years[safeIdx];

  const handleYearSearch = (e) => {
    e.preventDefault();
    setYearMsg('');
    const q = yearInput.trim();
    if (!q) {
      if (activeCohort) setSheetModalOpen(true);
      return;
    }
    const idx = years.findIndex((y) => String(y.year).toLowerCase().includes(q.toLowerCase()));
    if (idx === -1) {
      setYearMsg(`Results for "${q}" have not been added yet. Available years: ${years.map((y) => y.year).join(', ')}.`);
      return;
    }
    setActiveIdx(idx);
    setModalFilter('all');
    setModalSearch('');
    setSheetModalOpen(true);
  };

  useEffect(() => {
    const anyOpen = sheetModalOpen || storyModal || pioneersOpen;
    if (!anyOpen) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (storyModal) setStoryModal(null);
      else { setSheetModalOpen(false); setPioneersOpen(false); }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [sheetModalOpen, storyModal, pioneersOpen]);

  const modalRows = useMemo(() => {
    if (!activeCohort) return [];
    const q = modalSearch.trim().toLowerCase();
    return activeCohort.rows.filter((r) => {
      const agg = Number(r.aggregate);
      if (modalFilter === 'top' && (isNaN(agg) || agg > 8)) return false;
      if (modalFilter === 'div1' && !String(r.division).includes('1')) return false;
      if (!q) return true;
      return `${r.name} ${r.aggregate} ${r.division}`.toLowerCase().includes(q);
    });
  }, [activeCohort, modalFilter, modalSearch]);

  const modalPioneers = useMemo(() => {
    const q = pioneerSearch.trim().toLowerCase();
    return pioneersList
      .filter((p) => {
        if (pioneerFilter !== 'all' && p.cohort !== pioneerFilter) return false;
        if (!q) return true;
        return `${p.name} ${p.cohort} ${p.secondarySchool} ${p.olevelPerformance} ${p.aggregate}`.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const cCmp = String(b.cohort || '').localeCompare(String(a.cohort || ''));
        if (cCmp !== 0) return cCmp;
        const ordA = Number(a.displayOrder) || 999;
        const ordB = Number(b.displayOrder) || 999;
        if (ordA !== ordB) return ordA - ordB;
        return aggNumOf(a.aggregate) - aggNumOf(b.aggregate);
      });
  }, [pioneersList, pioneerFilter, pioneerSearch]);

  const previewRows = activeCohort ? activeCohort.rows.slice(0, 6) : [];
  const heroPhoto = plePage.heroPhoto || pageDefaults.ple.heroPhoto;
  const ctaPhoto = cdn(plePage.ctaPhoto || img('photo-1427504494785-3a9ca7044f45', 1200), 1200);

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />

      <div className="sl bg-brand-peach text-brand-ink overflow-x-clip">

        {/* 1. STORYBOOK HERO */}
        <section onMouseMove={onHeroMove} className="relative bg-brand-darkGreen text-white pt-[var(--nav-h,88px)] md:pt-44 lg:pt-48 pb-14 md:pb-24 lg:pb-28 md:min-h-[80vh] md:flex md:items-center overflow-hidden">
          {heroPhoto && (
            <img
              src={cdn(heroPhoto, 1600)}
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
          <motion.div style={{ background: heroSpot }} className="hidden md:block pointer-events-none absolute inset-0" aria-hidden="true" />

          {heroPhoto && (
            <div className="relative md:hidden w-full aspect-[16/9] overflow-hidden bg-brand-darkGreen">
              <img
                src={cdn(heroPhoto, 960)}
                alt={`${site.fullName} P.L.E. candidates`}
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
                <span className="text-brand-gold font-semibold">PLE & Pioneers</span>
              </nav>

              <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-gold text-brand-ink px-4 py-1.5 text-xs font-bold uppercase tracking-wider shadow-md">
                <Trophy size={14} /> UNEB Sitting Centre No. {site.unebCentre}
              </motion.p>

              <h1 className="disp mt-5 text-4xl sm:text-5xl lg:text-[3.8rem] font-semibold leading-[1.06]">
                <Reveal>Our Story of</Reveal>
                <Reveal delay={0.1}><span className="text-brand-gold italic">Academic Excellence</span></Reveal>
              </h1>

              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease }} className="mt-5 text-base sm:text-lg text-emerald-50/95 leading-relaxed max-w-2xl mx-auto">
                {plePage.heroText || 'From our pioneer Primary Seven class in 2020 (13 candidates, 7 First Grades) to becoming an official UNEB Sitting Centre in 2024—explore every exam year and see where our graduates shine today.'}
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease }} className="mt-8 flex flex-wrap justify-center gap-3">
                <a href="#results-story" className="inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 text-base font-bold shadow-lg transition-all hover:-translate-y-0.5">
                  Read Our P.L.E. Story <ArrowRight size={17} />
                </a>
                <a href="#pioneers-story" className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white px-6 py-3.5 text-base font-semibold transition-colors">
                  Meet Our Pioneers
                </a>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. EXAM STAGE */}
        <section id="results-story" className="scroll-mt-24 py-16 lg:py-24 bg-brand-peach">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

            <motion.div {...inView()} className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <Eyebrow n="01">Our Exam Journey</Eyebrow>
                <h2 className="disp mt-3 text-3xl sm:text-5xl font-semibold text-brand-green leading-tight">
                  Every Year’s Story & Results
                </h2>
              </div>

              <form onSubmit={handleYearSearch} className="flex items-center gap-2">
                <label className="relative block w-48 sm:w-56">
                  <span className="sr-only">Check a year</span>
                  <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
                  <input
                    list="ple-years-list"
                    value={yearInput}
                    onChange={(e) => { setYearInput(e.target.value); setYearMsg(''); }}
                    placeholder="Find year (e.g. 2024)"
                    className="w-full rounded-full border border-brand-orange/30 bg-brand-cream py-2.5 pl-10 pr-4 text-sm font-medium outline-none focus:border-brand-green focus:bg-white"
                  />
                  <datalist id="ple-years-list">
                    {years.map((y) => <option key={y.id} value={y.year} />)}
                  </datalist>
                </label>
                <button type="submit" className="rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-5 py-2.5 text-sm font-bold shadow-md transition-all hover:scale-105">
                  Check Year
                </button>
              </form>
            </motion.div>

            {yearMsg && (
              <p role="status" className="mt-4 rounded-2xl bg-white border border-brand-orange/40 px-5 py-3 text-sm font-semibold text-brand-orange">
                {yearMsg}
              </p>
            )}

            <motion.div {...inView(1)} role="tablist" aria-label="Examination Years" className="mt-8 flex flex-wrap gap-3">
              {years.map((y, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={y.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => { setActiveIdx(idx); setModalFilter('all'); setModalSearch(''); }}
                    className={`rounded-full px-6 py-3 text-sm sm:text-base font-bold transition-all hover:-translate-y-0.5 focus:outline-none ${
                      active
                        ? 'bg-brand-green text-white shadow-lg shadow-brand-green/25'
                        : 'bg-brand-cream text-brand-ink border border-brand-orange/25 hover:border-brand-orange'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Calendar size={15} className={active ? 'text-brand-gold' : 'text-brand-orange'} />
                      {y.year} {y.year === '2020' || y.year === '2021' ? 'Pioneers' : 'P.L.E.'}
                    </span>
                  </button>
                );
              })}
            </motion.div>

            {activeCohort && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCohort.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease }}
                  className="mt-8 grid lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl shadow-brand-green/15 border border-brand-green/15"
                >
                  {/* LEFT: story panel */}
                  <div className="lg:col-span-5 min-w-0 bg-brand-green text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.10]" aria-hidden="true" />
                    <div className="relative h-52 overflow-hidden">
                      <Photo
                        src={cdn(activeCohort.photo || img('photo-1577896851231-70ef18881754', 800), 800)}
                        alt={activeCohort.title}
                        icon={Award}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-green via-brand-green/35 to-transparent" />
                      <span className="absolute left-5 sm:left-6 bottom-3 inline-block max-w-[calc(100%-2.5rem)] rounded-full bg-brand-orange px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow">
                        {activeCohort.chapterTag || `${activeCohort.year} Cohort`}
                      </span>
                    </div>

                    <div className="relative p-6 sm:p-8 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="disp text-2xl sm:text-3xl font-semibold leading-tight">
                          {activeCohort.title}
                        </h3>
                        <p className="mt-3 text-base text-emerald-50/90 leading-relaxed">
                          {activeCohort.story || activeCohort.summary}
                        </p>
                      </div>

                      <div className="mt-7 pt-6 border-t border-white/15 grid grid-cols-3 gap-2 sm:gap-3 text-center">
                        <div className="rounded-2xl bg-white/10 p-3">
                          <span className="disp block text-2xl sm:text-3xl font-bold text-white tabular-nums"><CountUp value={activeCohort.total} /></span>
                          <span className="text-xs text-emerald-100">Sat</span>
                        </div>
                        <div className="rounded-2xl bg-brand-orange p-3">
                          <span className="disp block text-2xl sm:text-3xl font-bold text-white tabular-nums"><CountUp value={activeCohort.div1} /></span>
                          <span className="text-xs text-white/95">First Grades</span>
                        </div>
                        <div className="rounded-2xl bg-brand-gold text-brand-ink p-3">
                          <span className="disp block text-2xl sm:text-3xl font-bold tabular-nums"><CountUp value={activeCohort.best} /></span>
                          <span className="text-xs font-bold">Best Score</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT: honor roll or milestones */}
                  <div className="lg:col-span-7 min-w-0 p-5 sm:p-10 flex flex-col justify-between bg-brand-cream">
                    {activeCohort.rows.length > 0 ? (
                      <>
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-brand-green/15">
                            <div className="min-w-0">
                              <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">
                                UNEB Centre No. {site.unebCentre}
                              </span>
                              <h4 className="disp text-2xl sm:text-3xl font-semibold text-brand-green">
                                {activeCohort.year} P.L.E. Honor Roll
                              </h4>
                            </div>
                            <span className="rounded-full bg-brand-green text-white px-3.5 py-1 text-xs font-bold whitespace-nowrap">
                              {activeCohort.div1}/{activeCohort.total} Div 1
                            </span>
                          </div>

                          <ul className="mt-2 divide-y divide-brand-green/10">
                            {previewRows.map((st, idx) => (
                              <motion.li
                                key={`${st.name}-${idx}`}
                                initial={reduce ? false : { opacity: 0, x: -16 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.45, delay: idx * 0.06, ease }}
                                className="group py-3 flex items-center justify-between gap-3 hover:bg-brand-mint/60 transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="disp flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white font-bold text-sm group-hover:scale-110 transition-transform">
                                    {idx + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <b className="disp block text-[0.95rem] sm:text-lg font-semibold leading-snug text-brand-ink group-hover:text-brand-green transition-colors break-words">{st.name}</b>
                                    <span className="text-xs text-brand-muted">{activeCohort.year} P.L.E. · {st.division}</span>
                                  </div>
                                </div>
                                <span className="rounded-full bg-brand-gold/30 border border-brand-gold px-2.5 sm:px-3.5 py-1 text-xs sm:text-sm font-bold text-brand-ink whitespace-nowrap shrink-0">
                                  {st.aggregate} <span className="hidden sm:inline">Aggregates</span><span className="sm:hidden">Agg.</span>
                                </span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-6 pt-5 border-t border-brand-green/15 flex flex-wrap items-center justify-between gap-4">
                          <span className="text-sm font-medium text-brand-muted">
                            Showing top {previewRows.length} of {activeCohort.rows.length} candidates
                          </span>
                          <button
                            onClick={() => setSheetModalOpen(true)}
                            className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-brand-green hover:bg-brand-darkGreen text-white px-6 py-3 text-sm sm:text-base font-bold shadow-md transition-all hover:-translate-y-0.5"
                          >
                            View full {activeCohort.year} list ({activeCohort.rows.length}) <ArrowUpRight size={17} />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <span className="inline-block rounded-full bg-brand-orange text-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                            How Our Standard Began
                          </span>
                          <h4 className="disp mt-3 text-2xl sm:text-3xl font-semibold text-brand-green">
                            From 2013 Founding to UNEB Sitting Centre
                          </h4>

                          <ul className="mt-6 space-y-3.5">
                            {milestones.map(([yr, title, desc], idx) => (
                              <motion.li
                                key={`${yr}-${title}`}
                                initial={reduce ? false : { opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: idx * 0.08, ease }}
                                className="flex items-start gap-3 sm:gap-4 rounded-2xl bg-brand-mint p-3.5 sm:p-4 border border-brand-green/15 hover:border-brand-orange/40 hover:shadow-md transition-all"
                              >
                                <span className="disp shrink-0 rounded-xl bg-brand-green text-white px-3 py-1.5 text-sm font-bold">
                                  {yr}
                                </span>
                                <div className="min-w-0">
                                  <b className="disp text-base sm:text-lg text-brand-ink flex items-center gap-1.5">
                                    {title} <CheckCircle2 size={15} className="text-brand-orange shrink-0" />
                                  </b>
                                  <p className="text-sm text-brand-muted leading-snug mt-0.5">{desc}</p>
                                </div>
                              </motion.li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-6 pt-5 border-t border-brand-green/15 flex flex-wrap items-center justify-between gap-4">
                          <span className="text-sm font-medium text-brand-muted">
                            {activeCohort.total} Candidates · {activeCohort.div1} First Grades · Best: {activeCohort.best} Aggregates
                          </span>
                          <button
                            onClick={() => setSheetModalOpen(true)}
                            className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-6 py-3 text-sm font-bold shadow-md transition-all hover:-translate-y-0.5"
                          >
                            View {activeCohort.year} Summary <ArrowUpRight size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </section>

        {/* 3. PIONEERS: Shows the exact pupils you starred / ordered */}
        <div className="bg-brand-peach leading-none"><Wave /></div>
        <section
          id="pioneers-story"
          onMouseMove={onPioneerMove}
          className="relative scroll-mt-24 bg-brand-green text-white pt-6 pb-20 lg:pb-28 overflow-hidden"
        >
          <motion.div style={{ y: dotsShift }} className="sl-dots pointer-events-none absolute -inset-y-24 inset-x-0 opacity-[0.18]" aria-hidden="true" />
          <motion.div style={{ background: pioneerSpot }} className="pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="grid lg:grid-cols-12 gap-8 items-end">
              <motion.div {...inView()} className="lg:col-span-7">
                <Eyebrow n="02" light>{displayedCohortName}</Eyebrow>
                <h2 className="disp mt-3 text-3xl sm:text-5xl font-semibold text-white leading-tight">
                  {plePage.pioneersHeading || 'Pioneers & Secondary School Placement'}
                </h2>
              </motion.div>
              <div className="lg:col-span-5">
                <AliveText
                  text={plePage.pioneersSubText || 'See how many aggregates our former pupils scored in P.L.E., which secondary schools they joined, and how they performed at O-Level.'}
                  className="text-base sm:text-lg text-emerald-50/90 leading-relaxed"
                />
              </div>
            </div>

            {featured.length === 0 ? (
              <div className="mt-10 rounded-3xl border border-dashed border-white/25 bg-white/10 p-8 text-center text-emerald-100">
                No pupils found. Star pupils in Admin Studio → Pioneers & Alumni with “Top 3 Card”.
              </div>
            ) : (
              <div className="mt-10 grid gap-5 md:grid-cols-3">
                {featured.map((pi, i) => (
                  <motion.article
                    key={pi.id || pi.name + i}
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-30px' }}
                    transition={{ duration: 0.55, delay: i * 0.1, ease }}
                    className="group relative flex flex-col rounded-3xl bg-brand-cream text-brand-ink p-6 shadow-xl border border-white/20 transition-transform duration-300 hover:-translate-y-1.5"
                  >
                    <span className="absolute top-0 inset-x-7 h-1 rounded-b-full bg-brand-orange" aria-hidden="true" />
                    <div className="flex items-center gap-4">
                      <Avatar pi={pi} className="h-14 w-14 rounded-2xl text-lg shadow-md group-hover:scale-105 transition-transform" />
                      <div className="min-w-0">
                        <b className="disp block text-lg sm:text-xl font-semibold text-brand-green leading-snug break-words">{pi.name}</b>
                        <span className="text-xs font-semibold text-brand-muted">{pi.cohort}</span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between rounded-2xl border border-brand-gold/60 bg-brand-gold/25 px-4 py-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">P.L.E. score</span>
                      <b className="disp text-xl text-brand-ink">{shortAgg(pi.aggregate)}</b>
                    </div>

                    <div className="mt-5 space-y-4 text-sm flex-1">
                      <div className="flex gap-3">
                        <GraduationCap size={18} className="mt-0.5 shrink-0 text-brand-orange" />
                        <div>
                          <span className="block text-xs font-bold uppercase tracking-wider text-brand-muted">Secondary school</span>
                          <b className="text-base text-brand-ink">{pi.secondarySchool || 'Partner Secondary School'}</b>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Award size={18} className="mt-0.5 shrink-0 text-brand-orange" />
                        <div>
                          <span className="block text-xs font-bold uppercase tracking-wider text-brand-muted">O-Level result</span>
                          <b className="text-base text-brand-green">{pi.olevelPerformance || 'In Progress'}</b>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setStoryModal(pi)}
                      className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-full border border-brand-orange/40 py-2.5 text-sm font-bold text-brand-orange hover:bg-brand-orange hover:text-white transition-colors"
                    >
                      Read story <ArrowUpRight size={15} />
                    </button>
                  </motion.article>
                ))}
              </div>
            )}

            {pioneersList.length > 0 && (
              <motion.div {...inView()} className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-3xl border border-white/20 bg-white/10 px-6 py-5 backdrop-blur">
                <p className="text-sm sm:text-base text-emerald-50/95 text-center sm:text-left">
                  Showing {displayedCohortName} ({featured.length} featured of {pioneersList.length} total pupils)
                </p>
                <button
                  onClick={() => { setPioneerFilter('all'); setPioneerSearch(''); setPioneersOpen(true); }}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 text-sm sm:text-base font-bold shadow-lg transition-all hover:-translate-y-0.5"
                >
                  View full list ({pioneersList.length}) <ArrowUpRight size={17} />
                </button>
              </motion.div>
            )}
          </div>
        </section>

        {/* 4. ATMOSPHERIC PHOTO CTA */}
        <section className="relative py-24 lg:py-32 text-white px-4 overflow-hidden bg-brand-darkGreen">
          <img
            src={ctaPhoto}
            alt=""
            loading="lazy"
            decoding="async"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div style={{ background: 'linear-gradient(to right, rgba(16, 79, 49, 0.86), rgba(25, 115, 72, 0.76), rgba(16, 79, 49, 0.84))' }} className="absolute inset-0" />
          <motion.div {...inView()} className="relative max-w-4xl mx-auto text-center">
            <span className="inline-block rounded-full bg-brand-orange px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white mb-5">
              Strive to Excel
            </span>
            <h2 className="disp text-3xl sm:text-5xl font-semibold leading-tight">
              {plePage.ctaTitle || 'Your child’s success story starts here'}
            </h2>
            <p className="mt-4 text-lg text-emerald-50/90 max-w-xl mx-auto">
              {plePage.ctaText || `Registration is open from Baby Class to Primary Seven (Day & Boarding) at UNEB Centre No. ${site.unebCentre}.`}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <Link to="/admissions" className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-8 py-4 rounded-full text-base font-bold shadow-xl transition-all hover:-translate-y-0.5">
                Apply for admission <ArrowRight size={17} />
              </Link>
              <a href={`tel:${site.phoneTel}`} className="inline-flex items-center gap-2 border border-white/45 bg-white/10 hover:bg-white/20 backdrop-blur-xs px-7 py-4 rounded-full text-base font-semibold transition-colors">
                <Phone size={17} /> {site.phone}
              </a>
              {site.secondaryPhone && (
                <a href={`tel:${site.secondaryPhoneTel}`} className="inline-flex items-center gap-2 border border-white/45 bg-white/10 hover:bg-white/20 backdrop-blur-xs px-7 py-4 rounded-full text-base font-semibold transition-colors">
                  <Phone size={17} /> {site.secondaryPhone}
                </a>
              )}
            </div>
          </motion.div>
        </section>
      </div>

      {/* POP-UP 1: FULL P.L.E. RESULTS LIST */}
      <AnimatePresence>
        {sheetModalOpen && activeCohort && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeCohort.year} P.L.E. Results`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSheetModalOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.3, ease }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-brand-cream shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 bg-brand-green px-5 sm:px-6 py-5 text-white">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
                    UNEB Centre No. {site.unebCentre}
                  </span>
                  <h3 className="disp text-2xl sm:text-3xl font-semibold">
                    {activeCohort.year} P.L.E. Results
                  </h3>
                </div>
                <button
                  onClick={() => setSheetModalOpen(false)}
                  aria-label="Close window"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-brand-orange transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {activeCohort.rows.length > 0 ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-green/10 bg-brand-peach px-5 sm:px-6 py-4">
                    <div className="inline-flex rounded-full bg-white border border-brand-green/15 p-1">
                      {[
                        ['all', `All (${activeCohort.rows.length})`],
                        ['top', 'Agg. 4–8'],
                        ['div1', 'Division 1'],
                      ].map(([k, lbl]) => (
                        <button
                          key={k}
                          onClick={() => setModalFilter(k)}
                          className={`rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${modalFilter === k ? 'bg-brand-orange text-white' : 'text-brand-ink hover:text-brand-green'}`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                    <label className="relative block w-full sm:w-60">
                      <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
                      <input
                        value={modalSearch}
                        onChange={(e) => setModalSearch(e.target.value)}
                        placeholder="Search pupil name..."
                        className="w-full rounded-full border border-brand-green/15 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-brand-orange"
                      />
                    </label>
                  </div>

                  <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 bg-white">
                    {modalRows.length === 0 ? (
                      <p className="py-10 text-center text-base text-brand-muted">No pupils match that search.</p>
                    ) : (
                      <ul className="divide-y divide-brand-green/10">
                        {modalRows.map((r, idx) => {
                          const isTop = Number(r.aggregate) <= 7;
                          return (
                            <li key={`${r.name}-${idx}`} className={`flex items-center justify-between gap-3 py-3.5 px-2 sm:px-3 rounded-xl text-base ${isTop ? 'bg-brand-peach/45' : ''}`}>
                              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                                <span className="w-6 sm:w-7 text-sm font-bold text-brand-muted tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                                <span className="font-semibold text-brand-ink flex items-center gap-2 min-w-0 break-words leading-snug">
                                  {isTop && <Star size={15} className="text-brand-orange fill-brand-orange shrink-0" />}
                                  {r.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                                <span className={`rounded-full px-2.5 sm:px-3.5 py-1 text-xs sm:text-sm font-bold whitespace-nowrap ${isTop ? 'bg-brand-orange text-white' : 'bg-brand-mint text-brand-green'}`}>
                                  {r.aggregate} Agg.
                                </span>
                                <span className="hidden sm:inline rounded-full bg-brand-cream px-3 py-1 text-sm font-bold text-brand-ink">
                                  {r.division}
                                </span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </>
              ) : (
                <div className="p-8 text-center bg-white">
                  <p className="text-lg font-semibold text-brand-green">{activeCohort.title}</p>
                  <p className="mt-3 text-base text-brand-muted leading-relaxed">{activeCohort.story || activeCohort.summary}</p>
                  <div className="mt-6 grid grid-cols-3 gap-3 max-w-md mx-auto">
                    <div className="rounded-2xl bg-brand-cream p-4"><b className="disp text-2xl text-brand-green block">{activeCohort.total}</b><span className="text-xs text-brand-muted">Sat</span></div>
                    <div className="rounded-2xl bg-brand-peach p-4"><b className="disp text-2xl text-brand-orange block">{activeCohort.div1}</b><span className="text-xs text-brand-muted">Div 1</span></div>
                    <div className="rounded-2xl bg-brand-gold/30 p-4"><b className="disp text-2xl text-brand-ink block">{activeCohort.best}</b><span className="text-xs text-brand-muted">Best</span></div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POP-UP 2: ALL PIONEERS (Distinguished strictly by cohort tabs!) */}
      <AnimatePresence>
        {pioneersOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="All pioneers and former pupils"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPioneersOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.3, ease }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-brand-cream shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 bg-brand-green px-5 sm:px-6 py-5 text-white">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
                    {pioneersList.length} former pupils
                  </span>
                  <h3 className="disp text-2xl sm:text-3xl font-semibold">Pioneers & Placements</h3>
                </div>
                <button
                  onClick={() => setPioneersOpen(false)}
                  aria-label="Close window"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-brand-orange transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3 border-b border-brand-green/10 bg-brand-peach px-5 sm:px-6 py-4">
                <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <button
                    onClick={() => setPioneerFilter('all')}
                    className={`shrink-0 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
                      pioneerFilter === 'all'
                        ? 'bg-brand-green text-white shadow-sm'
                        : 'bg-white border border-brand-green/15 text-brand-ink hover:border-brand-green'
                    }`}
                  >
                    All Cohorts ({pioneersList.length})
                  </button>
                  {cohorts.map((c) => {
                    const count = pioneersList.filter((p) => p.cohort === c).length;
                    const active = pioneerFilter === c;
                    return (
                      <button
                        key={c}
                        onClick={() => setPioneerFilter(c)}
                        className={`shrink-0 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
                          active
                            ? 'bg-brand-orange text-white shadow-sm'
                            : 'bg-white border border-brand-green/15 text-brand-ink hover:border-brand-orange'
                        }`}
                      >
                        {c} ({count})
                      </button>
                    );
                  })}
                </div>

                <label className="relative block">
                  <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
                  <input
                    value={pioneerSearch}
                    onChange={(e) => setPioneerSearch(e.target.value)}
                    placeholder="Search name, school or result..."
                    className="w-full rounded-full border border-brand-green/15 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-brand-orange"
                  />
                </label>
              </div>

              <div className="flex-1 overflow-y-auto bg-white px-4 sm:px-6 py-2">
                {modalPioneers.length === 0 ? (
                  <p className="py-10 text-center text-base text-brand-muted">No pupils found in this view.</p>
                ) : (
                  <ul className="divide-y divide-brand-green/10">
                    {modalPioneers.map((pi, i) => (
                      <li key={pi.id || pi.name + i} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 sm:w-[38%] min-w-0">
                          <Avatar pi={pi} className="h-12 w-12 rounded-full text-sm" />
                          <div className="min-w-0">
                            <b className="disp block text-base sm:text-lg font-semibold text-brand-green leading-snug break-words">{pi.name}</b>
                            <span className="text-xs font-semibold text-brand-muted">{pi.cohort}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm sm:flex-1 min-w-0">
                          <span className="rounded-full bg-brand-gold/30 border border-brand-gold px-3 py-1 text-xs sm:text-sm font-bold text-brand-ink whitespace-nowrap">
                            {shortAgg(pi.aggregate)}
                          </span>
                          <span className="flex items-center gap-1.5 font-semibold text-brand-ink">
                            <GraduationCap size={15} className="text-brand-orange shrink-0" />
                            {pi.secondarySchool || 'Partner Secondary School'}
                          </span>
                          <span className="flex items-center gap-1.5 font-semibold text-brand-green">
                            <Award size={15} className="text-brand-orange shrink-0" />
                            {pi.olevelPerformance || 'In Progress'}
                          </span>
                        </div>

                        <button
                          onClick={() => setStoryModal(pi)}
                          aria-label={`Read ${pi.name}'s story`}
                          className="self-start sm:self-center inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-peach hover:bg-brand-orange text-brand-orange hover:text-white px-3.5 py-1.5 text-xs font-bold transition-colors"
                        >
                          Read <ArrowUpRight size={13} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POP-UP 3: PIONEER STORY */}
      <AnimatePresence>
        {storyModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={storyModal.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setStoryModal(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.article
              initial={{ scale: 0.94, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.3, ease }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-brand-cream shadow-2xl"
            >
              {storyModal.photo ? (
                <div className="relative h-64 bg-brand-green overflow-hidden">
                  <img src={cdn(storyModal.photo, 700)} alt={storyModal.name} decoding="async" className="w-full h-full object-cover object-top" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute bottom-4 left-6 right-6 text-white">
                    <span className="inline-block rounded-full bg-brand-gold text-brand-ink px-3 py-0.5 text-xs font-bold">
                      {storyModal.cohort}
                    </span>
                    <h3 className="disp mt-1.5 text-2xl sm:text-3xl font-semibold">{storyModal.name}</h3>
                  </div>
                </div>
              ) : (
                <div className="bg-brand-green px-6 sm:px-7 py-6 pr-14 text-white flex items-center gap-4">
                  <Avatar pi={storyModal} className="h-16 w-16 rounded-2xl text-xl shadow-md" />
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-brand-gold text-brand-ink px-3 py-0.5 text-xs font-bold">
                      {storyModal.cohort}
                    </span>
                    <h3 className="disp mt-1 text-2xl font-semibold text-white leading-snug">{storyModal.name}</h3>
                  </div>
                </div>
              )}

              <div className="p-6 sm:p-8">
                <div className="space-y-3 rounded-2xl bg-brand-mint p-4 text-sm sm:text-base border border-brand-green/15">
                  <div className="flex justify-between gap-3">
                    <span className="text-brand-muted">P.L.E. Score:</span>
                    <b className="text-brand-orange text-right">{shortAgg(storyModal.aggregate)}</b>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-brand-green/15 pt-2.5">
                    <span className="text-brand-muted">Secondary School:</span>
                    <b className="text-brand-ink text-right">{storyModal.secondarySchool || 'Partner Secondary School'}</b>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-brand-green/15 pt-2.5">
                    <span className="text-brand-muted">O-Level Result:</span>
                    <b className="text-brand-green text-right">{storyModal.olevelPerformance || 'In Progress'}</b>
                  </div>
                </div>

                <p className="mt-5 text-base leading-relaxed text-brand-muted whitespace-pre-line">
                  {storyModal.story}
                </p>
              </div>
              <button
                onClick={() => setStoryModal(null)}
                aria-label="Close story"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white hover:bg-brand-orange transition-colors"
              >
                <X size={18} />
              </button>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}