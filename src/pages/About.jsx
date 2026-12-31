import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion, AnimatePresence, MotionConfig, useScroll, useTransform,
  useSpring, useReducedMotion, useMotionValue, useMotionTemplate
} from 'framer-motion';
import {
  MapPin, Users, GraduationCap, BookOpen, ArrowRight, Phone,
  ChevronRight, Baby, Trophy, Target, Waves, MessageCircle, Handshake, Scale, Lightbulb
} from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { cdn } from '../lib/cloudinary';
import { Eyebrow, Reveal, usePageMeta } from '../components/ui';

const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.025em}
@keyframes sl-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
@keyframes sl-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes sl-wave{to{transform:translateX(-50%)}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.9) 1.2px,transparent 1.2px);background-size:26px 26px;animation:sl-dots 6s linear infinite}
.sl-float{animation:sl-float 7s ease-in-out infinite}
.sl-wave{animation:sl-wave 24s linear infinite}
.sl-sheen{position:relative;overflow:hidden}
.sl-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.sl-sheen:hover::after{transform:translateX(120%)}
@media (prefers-reduced-motion:reduce){.sl-dots,.sl-float,.sl-wave{animation:none}}
`;

const hide = (e) => { e.currentTarget.style.visibility = 'hidden'; };

const initialsOf = (name) =>
  String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'SL';

const teacherIcons = { kg: Baby, class: GraduationCap, co: Trophy };

const pupilSkills = [
  ['Life skills', 'Everyday habits, from hygiene and swimming to poultry care.', Waves],
  ['Communication', 'Fluent reading, writing, listening, and public speaking.', MessageCircle],
  ['Interpersonal', 'Kindness, teamwork, and respect among boarders and day scholars.', Handshake],
  ['Conflict management', 'Listening calmly and resolving disagreements peacefully.', Scale],
  ['Cognitive', 'Sharp memory, logical analysis, and strong exam readiness.', Lightbulb],
];

const ease = [0.22, 1, 0.36, 1];
const inView = () => ({});
const slide = () => ({});

function WaveDivider({ className = 'text-[#FAF7F2]', top }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 ${top ? 'top-0 rotate-180' : 'bottom-0'} h-10 sm:h-16 overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 2880 80" preserveAspectRatio="none" className="sl-wave h-full w-[200%] block" fill="currentColor">
        <path d="M0 40C240 0 480 0 720 40S1200 80 1440 40C1680 0 1920 0 2160 40S2640 80 2880 40V80H0Z" />
      </svg>
    </div>
  );
}

function BgPhoto({ src, progress, strength = 8, eager = false, className = '' }) {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], reduce ? ['0%', '0%'] : [`-${strength}%`, `${strength}%`]);
  return (
    <motion.div style={{ y }} className={`absolute -inset-y-[12%] inset-x-0 ${className}`} aria-hidden="true">
      {src && <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={hide} className="w-full h-full object-cover scale-105" />}
    </motion.div>
  );
}

function ParallaxImg({ src, alt, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-9%', '9%']);
  return (
    <motion.div
      ref={ref}
      initial={{ clipPath: 'inset(0 100% 0 0 round 20px)' }}
      whileInView={{ clipPath: 'inset(0 0% 0 0 round 20px)' }}
      viewport={{ once: true }}
      transition={{ duration: 1.05, ease }}
      className={`overflow-hidden bg-brand-green/10 ${className}`}
    >
      <motion.img src={src} alt={alt} loading="lazy" decoding="async" onError={hide} style={{ y, scale: 1.16 }} className="w-full h-full object-cover" />
    </motion.div>
  );
}

export default function About() {
  const site = useSiteInfo();
  const p = usePage('about', pageDefaults.about);
  usePageMeta(
    `About Us | ${site.fullName}`,
    `Learn about ${site.fullName} (Nursery: ${site.nurseryReg}) and St. Lucia Learning Primary School (Primary: ${site.primaryReg}, UNEB ${site.unebCentre}) in Wabigalo, Mityana.`
  );

  const facts = [
    { icon: MapPin, label: 'Location', text: site.address },
    { icon: Baby, label: 'Nursery School', text: `Registered as St. Lucia Learning Centre (${site.nurseryReg})` },
    { icon: GraduationCap, label: 'Primary School', text: `Registered as St. Lucia Learning Primary School (${site.primaryReg} · UNEB ${site.unebCentre})` },
    { icon: Users, label: 'Sections', text: p.sectionsText || 'Day & Boarding · Mixed School' },
    site.curriculum && { icon: BookOpen, label: 'Curriculum', text: site.curriculum },
  ].filter(Boolean);

  const schoolObjectives = Array.isArray(p.objectives) && p.objectives.length
    ? p.objectives
    : pageDefaults.about.objectives;

  const values = Array.isArray(p.values) ? p.values : [];
  const leaders = (Array.isArray(p.leaders) ? p.leaders : []).map((ld) => {
    const roleLower = String(ld.role || '').toLowerCase();
    const isDir = roleLower.includes('director') && !roleLower.includes('deputy');
    const isHead = roleLower.includes('head');
    const name = ld.name || (isDir ? site.directorName : isHead ? site.headteacherName : ld.role);
    return { ...ld, name, initials: initialsOf(name) };
  });
  const teachers = Array.isArray(p.teachers) ? p.teachers : [];
  const mottoWords = String(site.motto || 'Strive to Excel').trim().split(/\s+/).filter(Boolean);

  const [activeObj, setActiveObj] = useState(0);
  const safeObjIdx = schoolObjectives.length ? Math.min(activeObj, schoolObjectives.length - 1) : 0;

  useEffect(() => {
    const els = schoolObjectives.map((_, i) => document.getElementById(`obj-${i}`)).filter(Boolean);
    if (!els.length) return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActiveObj(Number(e.target.dataset.idx)); }),
      { rootMargin: '-40% 0px -45% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [schoolObjectives.length]);

  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const heroRef = useRef(null), bandRef = useRef(null), valRef = useRef(null), ctaRef = useRef(null), visRef = useRef(null);
  const sp = (target) => useScroll({ target, offset: ['start end', 'end start'] }).scrollYProgress;
  const heroP = useScroll({ target: heroRef, offset: ['start start', 'end start'] }).scrollYProgress;
  const bandP = sp(bandRef), valP = sp(valRef), ctaP = sp(ctaRef), visP = sp(visRef);

  const mx = useMotionValue(380), my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(460px circle at ${mx}px ${my}px, rgba(251,191,36,0.18), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  const heroBg = p.heroPhoto || pageDefaults.about.heroPhoto;

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />
      <div className="sl bg-[#FAF7F2] text-[#112118] overflow-x-clip">

        {/* 1. HERO (Desktop full-bleed background photo + Mobile uncropped 16:9 wide banner) */}
        <section ref={heroRef} onMouseMove={onMove} className="relative bg-brand-darkGreen text-white pt-[var(--nav-h,88px)] md:pt-44 lg:pt-48 pb-24 lg:pb-32 overflow-hidden">
          <BgPhoto src={cdn(heroBg, 1600)} progress={heroP} strength={6} eager className="hidden md:block" />
          <div
            style={{ background: 'linear-gradient(105deg, rgba(11, 46, 29, 0.90) 0%, rgba(16, 79, 49, 0.78) 55%, rgba(16, 79, 49, 0.45) 100%)' }}
            className="hidden md:block absolute inset-0"
            aria-hidden="true"
          />
          <motion.div style={{ background: spot }} className="hidden md:block absolute inset-0 pointer-events-none" aria-hidden="true" />
          <div className="sl-float hidden md:block absolute right-[8%] top-32 w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-brand-gold/60" aria-hidden="true" />

          {/* Mobile: uncropped 16:9 wide photo at top */}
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

          <motion.div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-0 grid lg:grid-cols-12 gap-10 lg:gap-14 items-end">
            <div className="lg:col-span-7">
              <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }} aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm font-medium text-emerald-100">
                <Link to="/" className="hover:text-brand-gold transition-colors">Home</Link>
                <ChevronRight size={14} />
                <span className="text-brand-gold font-semibold">About us</span>
              </motion.nav>
              <h1 className="disp mt-5 text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.05]">
                <Reveal>About</Reveal>
                <Reveal delay={0.1}><span className="text-brand-gold italic">{site.schoolName}</span></Reveal>
                {site.schoolType && <Reveal delay={0.2}>{site.schoolType}</Reveal>}
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease }} className="mt-5 text-base sm:text-lg text-emerald-50/95 leading-relaxed max-w-lg">
                {p.heroText}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease }} className="mt-8 flex flex-wrap gap-3">
                <Link to="/admissions" className="sl-sheen inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-bold shadow-lg transition-colors">
                  Apply for admission <ArrowRight size={16} />
                </Link>
                <Link to="/academics" className="inline-flex items-center px-6 py-3.5 rounded-full text-sm sm:text-base font-semibold border border-white/45 bg-white/10 hover:bg-white/20 backdrop-blur-xs transition-colors">
                  See P.L.E. Results
                </Link>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease }} className="lg:col-span-5 rounded-2xl border border-white/25 bg-[#0B2E1D]/70 backdrop-blur-md p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">At a glance · Est. {site.foundedYear || '2013'}</p>
              <ul className="mt-3 divide-y divide-white/15">
                {facts.map(({ icon: Icon, label, text }) => (
                  <li key={label} className="py-3 flex gap-3 items-start">
                    <Icon className="w-4 h-4 mt-1 shrink-0 text-brand-gold" />
                    <span className="text-sm leading-snug">
                      <b className="block text-[11px] font-bold uppercase tracking-widest text-emerald-100">{label}</b>
                      {text}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
          <WaveDivider />
        </section>

        {/* 01 BACKGROUND & HISTORY */}
        <section className="py-16 lg:py-28 bg-[#FAF7F2]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-14 lg:gap-16 items-center">
            <div className="lg:col-span-5 relative pb-8 sm:pb-0">
              <motion.div initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.35, ease }} className="absolute -left-3 top-6 bottom-[-12px] w-1.5 origin-top bg-brand-orange rounded-full" aria-hidden="true" />
              <ParallaxImg src={cdn(p.welcomePhoto, 800)} alt={`Pupils at ${site.fullName}`} className="relative h-[360px] sm:h-[420px] lg:h-[500px] shadow-xl" />
              <div className="sl-float absolute -top-5 -right-2 sm:-right-5 grid place-items-center h-24 w-24 rounded-full bg-brand-gold text-[#112118] shadow-xl text-center leading-tight">
                <span><b className="disp block text-xl">Est.</b><b className="disp block text-2xl">{site.foundedYear || '2013'}</b></span>
              </div>
              {p.storySmallPhoto && (
                <img src={cdn(p.storySmallPhoto, 480)} alt="" loading="lazy" decoding="async" onError={hide} className="sl-float hidden sm:block absolute -bottom-8 -right-5 w-36 lg:w-48 aspect-square object-cover rounded-2xl border-4 border-[#FAF7F2] shadow-xl" />
              )}
            </div>

            <motion.div {...inView(1)} className="lg:col-span-7">
              <Eyebrow n="01">Background & History</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-semibold text-brand-green leading-tight">{p.welcomeTitle}</h2>
              <div className="mt-5 space-y-4 text-base sm:text-[17px] text-[#3E5046] leading-relaxed max-w-xl">
                {p.welcomeP1 && <p className="first-letter:disp first-letter:float-left first-letter:mr-2.5 first-letter:text-5xl first-letter:font-semibold first-letter:leading-[0.85] first-letter:text-brand-orange">{p.welcomeP1}</p>}
                {p.welcomeP2 && <p>{p.welcomeP2}</p>}
                {p.welcomeStory && <p className="whitespace-pre-line font-medium text-brand-green">{p.welcomeStory}</p>}
              </div>

              <div className="mt-8 grid sm:grid-cols-2 gap-4 border-t border-brand-green/15 pt-7">
                <div className="border-l-2 border-brand-orange pl-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-orange">Nursery Section</span>
                  <h3 className="disp mt-1 text-lg font-semibold text-brand-green">St. Lucia Learning Centre</h3>
                  <p className="mt-0.5 text-sm text-[#4A5D52]">Baby, Middle & Top Class · {site.nurseryReg}</p>
                </div>
                <div className="border-l-2 border-brand-green pl-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-green">Primary Section</span>
                  <h3 className="disp mt-1 text-lg font-semibold text-brand-green">St. Lucia Learning Primary School</h3>
                  <p className="mt-0.5 text-sm text-[#4A5D52]">P.1 to P.7 · {site.primaryReg} · UNEB {site.unebCentre}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 02 MISSION | 03 VISION */}
        <section ref={visRef} className="grid md:grid-cols-2">
          <motion.article {...slide(-1)} className="bg-[#FAF7F2] p-8 sm:p-14 lg:p-20 flex flex-col justify-between">
            <div>
              <Eyebrow n="02">Our Mission</Eyebrow>
              <p className="disp mt-5 text-2xl md:text-[1.7rem] font-normal text-[#112118] leading-snug">{p.mission}</p>
            </div>
            <div className="mt-10 pt-6 border-t border-brand-green/10">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange flex items-center gap-1.5">
                <Target size={14} /> Our Goal
              </span>
              <p className="mt-2 text-base font-medium text-[#3E5046] leading-relaxed">
                To increase access of quality education to the children of the active poor and the middle class society.
              </p>
            </div>
          </motion.article>

          <motion.article {...slide(1)} className="relative bg-brand-green text-white p-8 sm:p-14 lg:p-20 overflow-hidden flex flex-col justify-between">
            <BgPhoto src={cdn(p.visionPhoto, 900)} progress={visP} strength={6} />
            <div className="absolute inset-0 bg-gradient-to-br from-brand-green/85 to-brand-green/60" aria-hidden="true" />
            <div className="relative">
              <Eyebrow n="03" light>Our Vision</Eyebrow>
              <p className="disp mt-5 text-2xl md:text-4xl font-medium text-brand-gold leading-snug">“{p.vision}”</p>
            </div>
            <div className="relative mt-10 grid grid-cols-3 gap-4 pt-6 border-t border-white/25">
              <div><b className="disp text-2xl sm:text-3xl block text-white">2013</b><span className="text-xs text-emerald-100">School Initiated</span></div>
              <div><b className="disp text-2xl sm:text-3xl block text-brand-gold">2020</b><span className="text-xs text-emerald-100">MoES Registered</span></div>
              <div><b className="disp text-2xl sm:text-3xl block text-white">{site.unebCentre}</b><span className="text-xs text-emerald-100">UNEB Centre</span></div>
            </div>
          </motion.article>
        </section>

        {/* 04 MOTTO */}
        <section ref={bandRef} className="relative bg-brand-green text-white py-24 sm:py-32 lg:py-40 overflow-hidden">
          <BgPhoto src={cdn(p.mottoPhoto, 1200)} progress={bandP} strength={10} />
          <div className="absolute inset-0 bg-brand-green/70" aria-hidden="true" />
          <WaveDivider />
          <motion.div className="relative text-center max-w-4xl mx-auto px-5 sm:px-6">
            <div className="flex justify-center"><Eyebrow n="04" light>Our Guiding Motto</Eyebrow></div>
            <p className="disp mt-6 text-5xl sm:text-6xl md:text-7xl font-semibold italic leading-[1.05]" aria-label={site.motto}>
              {mottoWords.map((w, i) => (
                <motion.span
                  key={`${w}-${i}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 36, rotate: -2 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.75, delay: 0.14 * i, ease }}
                  className={`inline-block mr-[0.25em] ${i === mottoWords.length - 1 ? 'text-brand-gold' : ''}`}
                >
                  {w}
                </motion.span>
              ))}
            </p>
            <p className="disp mt-8 text-xl sm:text-2xl md:text-3xl text-white leading-snug max-w-3xl mx-auto">{p.mottoText}</p>
          </motion.div>
        </section>

        {/* 05 SEVEN COMMITMENTS */}
        {schoolObjectives.length > 0 && (
          <section className="py-16 lg:py-28 bg-[#FAF7F2]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-28">
                <Eyebrow n="05">School Direction</Eyebrow>
                <h2 className="disp mt-4 text-3xl sm:text-4xl lg:text-[2.5rem] font-semibold text-brand-green leading-[1.1]">
                  Seven commitments guiding every child’s growth
                </h2>

                <div className="mt-6 flex items-center gap-4">
                  <span className="disp text-5xl font-semibold text-brand-orange tabular-nums">{String(safeObjIdx + 1).padStart(2, '0')}</span>
                  <div className="flex-1">
                    <span className="block text-xs font-bold uppercase tracking-[0.18em] text-[#4A5D52]">
                      Objective {safeObjIdx + 1} of {String(schoolObjectives.length).padStart(2, '0')}
                    </span>
                    <div className="mt-2 h-[3px] w-full bg-brand-green/15 rounded-full overflow-hidden">
                      <motion.div animate={{ width: `${((safeObjIdx + 1) / schoolObjectives.length) * 100}%` }} transition={{ duration: 0.35, ease }} className="h-full bg-brand-orange rounded-full" />
                    </div>
                  </div>
                </div>

                <div className="relative mt-6 hidden lg:block aspect-[16/10] rounded-2xl overflow-hidden bg-brand-green/10 shadow-xl">
                  <AnimatePresence mode="wait">
                    {schoolObjectives[safeObjIdx]?.photo && (
                      <motion.img
                        key={`${safeObjIdx}-${schoolObjectives[safeObjIdx].photo}`}
                        src={cdn(schoolObjectives[safeObjIdx].photo, 750)}
                        alt={schoolObjectives[safeObjIdx].title}
                        loading="lazy"
                        decoding="async"
                        onError={hide}
                        initial={{ opacity: 0, scale: 1.08 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease }}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <ol className="lg:col-span-7 divide-y divide-brand-green/15 border-y border-brand-green/15">
                {schoolObjectives.map((obj, idx) => {
                  const isCurrent = safeObjIdx === idx;
                  return (
                    <motion.li key={`${obj.title}-${idx}`} id={`obj-${idx}`} data-idx={idx} {...inView(0)} className="py-7 sm:py-9 grid grid-cols-12 gap-4 items-start">
                      <span className={`disp col-span-2 text-2xl sm:text-3xl font-semibold tabular-nums transition-colors ${isCurrent ? 'text-brand-orange' : 'text-brand-green/35'}`}>{String(idx + 1).padStart(2, '0')}</span>
                      <div className="col-span-10">
                        <h3 className={`disp text-xl sm:text-2xl font-semibold transition-colors ${isCurrent ? 'text-brand-green' : 'text-[#112118]'}`}>{obj.title}</h3>
                        <p className="mt-2.5 text-base sm:text-lg text-[#4A5D52] leading-relaxed">{obj.text}</p>
                        {obj.photo && (
                          <img src={cdn(obj.photo, 600)} alt="" loading="lazy" decoding="async" onError={hide} className="lg:hidden mt-4 w-full aspect-[16/9] object-cover rounded-xl" />
                        )}
                      </div>
                    </motion.li>
                  );
                })}
              </ol>
            </div>
          </section>
        )}

        {/* 06 CORE VALUES */}
        {values.length > 0 && (
          <section ref={valRef} className="relative bg-brand-green text-white py-20 lg:py-28 overflow-hidden">
            <BgPhoto src={cdn(p.valuesPhoto, 1100)} progress={valP} strength={8} />
            <div className="absolute inset-0 bg-brand-green/80" aria-hidden="true" />
            <WaveDivider top />
            <WaveDivider />
            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <Eyebrow n="06" light>Our Core Values</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-semibold max-w-xl leading-tight">The values we live by at {site.fullName}</h2>
              <ul className="mt-10 border-b border-white/25">
                {values.map(({ title, text }, i) => (
                  <motion.li key={`${title}-${i}`} {...inView(i)} className="group relative overflow-hidden border-t border-white/25">
                    <span className="absolute inset-0 bg-[#FAF7F2] origin-left scale-x-0 group-hover:scale-x-100 group-focus-within:scale-x-100 transition-transform duration-500 ease-out" aria-hidden="true" />
                    <div className="relative grid grid-cols-12 items-center gap-x-4 gap-y-1 px-2 md:px-6 py-5 group-hover:text-brand-green transition-colors duration-300">
                      <span className="col-span-2 md:col-span-1 text-xs font-bold tabular-nums text-brand-gold group-hover:text-brand-orange transition-colors">{String(i + 1).padStart(2, '0')}</span>
                      <h3 className="disp col-span-10 md:col-span-4 text-2xl md:text-[1.7rem] font-semibold">{title}</h3>
                      <p className="col-span-10 col-start-3 md:col-start-auto md:col-span-6 text-sm md:text-base text-emerald-50 group-hover:text-[#3E5046] transition-colors">{text}</p>
                      <ArrowRight className="hidden md:block col-span-1 justify-self-end w-5 h-5 opacity-0 -translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 text-brand-orange transition-all duration-300" />
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* 07 LIFE SKILLS */}
        <section className="py-14 lg:py-24 bg-[#FAF7F2]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Eyebrow n="07">Life Skills</Eyebrow>
            <h2 className="disp mt-4 text-3xl sm:text-4xl lg:text-5xl font-semibold text-brand-green leading-tight max-w-3xl">
              5 Essential Pupil Skills <span className="text-brand-orange italic">Built Every Term</span>
            </h2>

            <div className="mt-10 grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {pupilSkills.map(([title, desc, Icon], idx) => (
                <div key={title} className="group flex items-start gap-4 sm:block rounded-2xl bg-white border border-brand-green/15 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange hover:shadow-lg sm:last:col-span-2 lg:last:col-span-1">
                  <span className="grid place-items-center h-12 w-12 shrink-0 rounded-2xl bg-brand-green text-brand-gold transition-colors group-hover:bg-brand-orange group-hover:text-white">
                    <Icon size={22} />
                  </span>
                  <div className="min-w-0 sm:mt-4">
                    <span className="disp text-xs font-bold text-brand-orange">0{idx + 1}</span>
                    <h3 className="disp text-lg font-semibold text-brand-green leading-snug">{title}</h3>
                    <p className="mt-1 text-sm text-[#4A5D52] leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 08 LEADERSHIP MESSAGES */}
        {leaders.length > 0 && (
          <section className="py-16 lg:py-28 bg-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <Eyebrow n="08">School Leadership</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-semibold text-brand-green max-w-xl leading-tight">Messages from our Director & Headteacher</h2>
              <div className="mt-10 grid lg:grid-cols-2 gap-8">
                {leaders.map((ld, i) => (
                  <motion.figure key={`${ld.role}-${i}`} {...slide(i % 2 ? 1 : -1)} className="relative rounded-2xl bg-[#FAF7F2] border border-brand-green/10 p-6 sm:p-7 lg:p-9 overflow-hidden">
                    <span className="absolute top-0 left-0 h-1 w-full bg-brand-orange" aria-hidden="true" />
                    <span className="disp absolute right-6 top-2 text-[5rem] leading-none text-brand-green/10 select-none" aria-hidden="true">“</span>
                    <div className="flex items-center gap-5">
                      <div className="w-24 h-32 sm:w-28 sm:h-36 shrink-0 rounded-t-full rounded-b-xl overflow-hidden bg-brand-green flex items-center justify-center shadow-lg">
                        {ld.photo
                          ? <img src={cdn(ld.photo, 500)} alt={`${ld.name}, ${ld.role}`} loading="lazy" decoding="async" className="w-full h-full object-cover object-top" />
                          : <span className="disp text-3xl font-semibold text-brand-gold">{ld.initials}</span>}
                      </div>
                      <figcaption>
                        <b className="disp block text-xl sm:text-2xl font-semibold text-brand-green leading-tight">{ld.name}</b>
                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">{ld.role}</span>
                      </figcaption>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-green mt-6">Message from the {ld.role}</p>
                    <blockquote className="disp mt-2 text-lg leading-relaxed font-normal text-[#112118]">“{ld.message}”</blockquote>
                  </motion.figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 09 TEACHERS */}
        {teachers.length > 0 && (
          <section className="py-16 lg:py-28 bg-[#FAF7F2]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <Eyebrow n="09">Our Teachers</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-semibold text-brand-green max-w-xl leading-tight">Dedicated teachers behind {site.fullName}</h2>
              <p className="mt-3 text-base text-[#4A5D52] max-w-lg">Meet the teams who guide every child from Baby Class to Primary Seven.</p>

              <div className={`mt-10 grid gap-6 ${teachers.length >= 3 ? 'md:grid-cols-2 lg:grid-cols-3' : teachers.length === 2 ? 'md:grid-cols-2' : 'max-w-xl'}`}>
                {teachers.map((item, idx) => {
                  const Icon = teacherIcons[item.key] || GraduationCap;
                  return (
                    <article key={`${item.tab}-${idx}`} className="group flex flex-col overflow-hidden rounded-3xl bg-white border border-brand-green/10 shadow-lg shadow-brand-green/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl md:last:odd:col-span-2 lg:last:odd:col-span-1">
                      <div className="relative h-48 sm:h-52 overflow-hidden bg-brand-green">
                        {item.photo
                          ? <img src={cdn(item.photo, 700)} alt={`${item.tab} teachers at ${site.fullName}`} loading="lazy" decoding="async" onError={hide} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          : <Icon size={64} className="absolute inset-0 m-auto text-white/20" aria-hidden="true" />}
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-green/90 via-brand-green/15 to-transparent" aria-hidden="true" />
                        <span className="disp absolute right-4 top-2 text-5xl font-semibold text-white/30" aria-hidden="true">0{idx + 1}</span>
                        <span className="absolute left-5 bottom-4 inline-flex items-center gap-2 rounded-full bg-brand-gold text-[#112118] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider">
                          <Icon size={14} /> {item.tab} teachers
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="disp text-2xl font-semibold text-brand-green">{item.tab} teachers</h3>
                        <dl className="mt-4 space-y-4">
                          {[['What they do', item.what], ['How they do it', item.how], ['Why it matters', item.why]].filter(([, b]) => b).map(([h, b]) => (
                            <div key={h} className="flex gap-3">
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-orange" aria-hidden="true" />
                              <div>
                                <dt className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">{h}</dt>
                                <dd className="mt-1 text-sm sm:text-base text-[#3E5046] leading-relaxed">{b}</dd>
                              </div>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* CTA (with both phone numbers) */}
        <section ref={ctaRef} className="relative bg-brand-green text-white overflow-hidden">
          <BgPhoto src={cdn(p.ctaPhoto, 1100)} progress={ctaP} strength={8} />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-green/90 via-brand-green/75 to-brand-green/50" aria-hidden="true" />
          <WaveDivider top />
          <motion.div {...inView()} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div>
              <h2 className="disp text-3xl md:text-5xl font-semibold leading-tight max-w-xl">{p.ctaTitle}</h2>
              <p className="mt-3 text-emerald-50/95 max-w-md">{p.ctaText}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/admissions" className="sl-sheen inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-bold shadow-lg transition-colors">
                Start application <ArrowRight size={16} />
              </Link>
              <a href={`tel:${site.phoneTel}`} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-semibold border border-white/50 hover:bg-white/10 transition-colors">
                <Phone size={16} /> {site.phone}
              </a>
              {site.secondaryPhone && (
                <a href={`tel:${site.secondaryPhoneTel}`} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-semibold border border-white/50 hover:bg-white/10 transition-colors">
                  <Phone size={16} /> {site.secondaryPhone}
                </a>
              )}
            </div>
          </motion.div>
        </section>

      </div>
    </MotionConfig>
  );
}