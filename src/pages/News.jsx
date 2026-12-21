import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig, useScroll, useSpring, useReducedMotion, useMotionValue, useMotionTemplate, useTransform } from 'framer-motion';
import { ArrowUpRight, Bell, Calendar, CalendarPlus, MapPin, Clock, Newspaper, Search, X, ArrowRight, MessageCircle, Phone, ChevronRight, ChevronLeft, Pin, Share2 } from 'lucide-react';
import { Eyebrow, Photo, Reveal, Wave, usePageMeta } from '../components/ui';
import { useContent } from '../lib/content';
import { useSiteInfo } from '../lib/site';
import { cdn } from '../lib/cloudinary';

const img = (id, w = 1400) => `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

const at = (d, h = 9) => { const x = new Date(); x.setHours(h, 0, 0, 0); return new Date(x.getTime() + d * 864e5).toISOString(); };
const sample = {
  news: [
    { id: 'n1', title: '14 First Grades as St. Lucia Becomes a Full UNEB Sitting Centre', date: at(-3), category: 'Academics', featured: true, image: img('photo-1577896851231-70ef18881754'), summary: 'In our inaugural year as UNEB Sitting Centre No. 670212, 14 out of 15 P.7 candidates attained Division One—led by three Aggregate 7 scholars.', body: 'St. Lucia Learning Centre in Wabigalo, Mityana celebrated an extraordinary milestone in the 2024 Primary Leaving Examinations.\n\nSitting for the first time at our own UNEB Sitting Centre (No. 670212), 14 out of 15 candidates earned Division One—with Bukenya Georgewilliam, Kintu Gideon, and Muwonge Fahad leading the cohort at 7 aggregates each.\n\nDirector Lubega Michael and Headteacher Nabanoba Margret thanked teachers, parents, and pupils for their teamwork and commitment.' },
    { id: 'n2', title: 'Swearing-In of the 2024/2025 Prefectorial Body', date: at(-9), category: 'Leadership', image: img('photo-1581726690015-c9861fa5057f'), summary: 'Newly elected pupil leaders took their oath of service to promote discipline, peer mentorship, and school pride.', body: 'Pupils and staff gathered at the main assembly courtyard to witness the swearing-in of our 2024/2025 Prefectorial Body. Pupil leadership builds assertiveness, responsibility, and conflict-management skills.' },
    { id: 'n3', title: 'Health Zone & Guidance with Montana Medical Chambers', date: at(-15), category: 'School life', image: img('photo-1588072432836-e10032774350'), summary: 'Doctors and counselors from Montana Medical Chambers (Mengo, Kampala) visited campus for medical checkups and pupil guidance.', body: 'Through our ongoing Health Zone partnership with Montana Medical Chambers, pupils received routine health screenings, counseling, and wellness education right on campus.' },
    { id: 'n4', title: 'Champion Football & Netball Teams Celebrate Trophy Wins', date: at(-22), category: 'Sports', image: img('photo-1763639700456-e243b444c974'), summary: 'Our victorious football and netball teams posed with trophies alongside the Director and Headteacher after an exciting tournament.', body: 'Sport builds teamwork, humility, and fitness. Congratulations to our winning football and netball squads for representing St. Lucia with pride.' },
    { id: 'n5', title: 'Weekly Swimming Lessons at Vine Gardens', date: at(-30), category: 'Sports', image: img('photo-1588075592446-265fd1e6e76f'), summary: 'Our partnership with Vine Gardens—just 50 metres from school—gives learners safe, supervised swimming instruction.', body: 'Every week, learners walk 50 metres to Vine Gardens for structured swimming sessions designed to build water confidence and essential life skills.' },
    { id: 'n6', title: 'Hands-On Poultry Keeping & Agricultural Club', date: at(-38), category: 'Clubs', image: img('photo-1509062522246-3755977927d7'), summary: 'Pupils in our Agricultural Club apply science and self-reliance skills through practical poultry management on campus.', body: 'Our motto "Strive to Excel" includes practical self-reliance. Pupils care for the school poultry project while learning teamwork and responsibility.' },
  ],
  events: [
    { id: 'e1', title: 'Parents’ Academic Review & Visitation Day', start: at(9, 10), end: at(9, 14), location: 'St. Lucia Main Courtyard, Wabigalo', category: 'Meeting', description: 'Meet teachers, review pupil progress, and tour our classrooms.' },
    { id: 'e2', title: 'Inter-House Football, Netball & Swimming Gala', start: at(24, 9), end: at(24, 16), location: 'School Grounds & Vine Gardens', category: 'Sports', description: 'A joyful day of races, football, netball, and swimming. Parents are warmly invited.' },
    { id: 'e3', title: 'Open Day & New Admissions Interviews', start: at(40, 9), end: at(40, 14), location: 'Administration Block', category: 'Open day', description: 'Tour Nursery (Baby–Top) and Primary (P.1–P.7) sections and meet our Headteacher.' },
    { id: 'e5', title: 'Music, Dance & Drama + Prize-Giving Day', start: at(52, 10), end: at(52, 15), location: 'Assembly Grounds', category: 'Celebration', description: 'Celebrating pupil talent in MDD, academic excellence, and birthday milestones.' },
    { id: 'e4', title: 'Study Tour to Entebbe & Botanical Gardens', start: at(-12, 8), end: at(-12, 17), location: 'Entebbe', category: 'Trip', description: 'Pupils explored Uganda’s wildlife, science exhibits, and nature trails.' },
  ],
  notices: [
    { id: 't1', text: 'Registration is open for Baby Class to Primary Seven (Day & Boarding). Admission & interview fee: UGX 22,000.', date: at(-1) },
    { id: 't0', text: 'Tuition deposits should be made at Centenary Bank – Mityana Branch (A/C 9020392019). Policy items go to Opportunity Bank (A/C 1203320081116) or School Pay.', date: at(0), urgent: true },
    { id: 't2', text: 'Termly Medical Fee (UGX 15,000 Day / UGX 30,000 Boarders) supports our Health Zone partnership with Montana Medical Chambers.', date: at(-4) },
  ],
  calendar: [
    { id: 'c1', label: 'Term opens & boarders report', date: at(-45, 8), type: 'open' },
    { id: 'c2', label: 'Mid-term visitation & break', date: at(14, 8), type: 'break' },
    { id: 'c3', label: 'Pupils return from mid-term', date: at(18, 8), type: 'open' },
    { id: 'c4', label: 'End-of-term examinations begin', date: at(45, 8), type: 'exam' },
    { id: 'c5', label: 'Term closes & report day', date: at(60, 8), type: 'close' },
  ],
};

// Packs every row 100% edge-to-edge on 2-col (sm) and 3-col (lg) screens so no lonely card sits with empty space
function computeSpans(count) {
  if (!count) return [];
  return Array.from({ length: count }, (_, i) => {
    const isLast = i === count - 1;
    const lg = isLast ? 3 - (i % 3) : 1;
    const sm = isLast ? 2 - (i % 2) : 1;
    return { lg, sm };
  });
}
const smSpanCls = { 1: '', 2: 'sm:col-span-2' };
const lgSpanCls = { 1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3' };

const ease = [0.22, 1, 0.36, 1];
const inView = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.8, delay: 0.08 * (i % 6), ease } });
const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
.sl-c1,.sl-c2,.sl-c3{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.sl-c1{-webkit-line-clamp:1}.sl-c2{-webkit-line-clamp:2}.sl-c3{-webkit-line-clamp:3}
@keyframes sl-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.sl-in{animation:sl-in .45s cubic-bezier(.22,1,.36,1) both}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.95) 1.3px,transparent 1.3px);background-size:26px 26px;animation:sl-dots 5.5s linear infinite}
.sl-sheen{position:relative;overflow:hidden}
.sl-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.sl-sheen:hover::after{transform:translateX(120%)}
.sl-stroke{-webkit-text-stroke:1.5px rgba(255,255,255,.22);color:transparent}
.sl-stroke-dark{-webkit-text-stroke:1.5px rgba(19,93,58,.14);color:transparent}
@keyframes sl-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.sl-track{animation:sl-marquee 38s linear infinite}
@media (prefers-reduced-motion:reduce){.sl-in,.sl-track,.sl-dots{animation:none}}
html{scroll-behavior:smooth}
`;

const toDate = (v) => { const d = v?.toDate ? v.toDate() : v ? new Date(v) : null; return d && !isNaN(d) ? d : null; };
const fmt = (d, o) => (d ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', ...o }).format(d) : '');
const longDate = (d) => fmt(d, { day: 'numeric', month: 'long', year: 'numeric' });
const timeRange = (s, e) => (s ? `${fmt(s, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '').toLowerCase()}${e ? ` to ${fmt(e, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '').toLowerCase()}` : ''}` : '');
const live = (o) => o.published !== false;
const paras = (t) => String(t || '').split(/\n\s*\n/).filter(Boolean);
const summaryOf = (n) => n.summary || paras(n.body)[0] || '';
const esc = (t) => String(t || '').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');

function downloadIcs(e, fallbackLocation, schoolName) {
  const s = toDate(e.start); if (!s) return;
  const en = toDate(e.end) || new Date(s.getTime() + 36e5);
  const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${esc(schoolName)}//EN`, 'BEGIN:VEVENT', `UID:${e.id || s.getTime()}@school`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(en)}`, `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.location || fallbackLocation)}`, `DESCRIPTION:${esc(e.description)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = 'event.ics'; a.click(); URL.revokeObjectURL(a.href);
}
const calStyle = { open: 'bg-brand-green text-white', close: 'bg-brand-ink text-white', break: 'bg-brand-gold text-brand-ink', exam: 'border border-brand-orange text-brand-orange', holiday: 'bg-brand-peach text-brand-orange' };
const calLabel = { open: 'Opens', close: 'Closes', break: 'Break', exam: 'Exams', holiday: 'Holiday' };

function Read({ onClick, label, children, className = '' }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 300, damping: 30 }), sy = useSpring(y, { stiffness: 300, damping: 30 });
  const [on, setOn] = useState(false);
  return (
    <button type="button" onClick={onClick} aria-label={label} onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - r.left - 32); y.set(e.clientY - r.top - 32); }}
      className={`block overflow-hidden text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-orange ${className}`}>
      {children}
      <motion.span style={{ x: sx, y: sy }} animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.25 }} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-20 flex h-16 w-16 items-center justify-center rounded-full bg-white text-brand-green shadow-xl [@media(hover:none)]:hidden"><ArrowUpRight size={26} /></motion.span>
    </button>
  );
}

function Countdown({ to }) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(id); }, []);
  const ms = Math.max(0, to.getTime() - t);
  const parts = [['Days', Math.floor(ms / 864e5)], ['Hours', Math.floor(ms / 36e5) % 24], ['Mins', Math.floor(ms / 6e4) % 60], ['Secs', Math.floor(ms / 1e3) % 60]];
  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-label="Time until the next event">
      {parts.map(([l, v]) => (
        <div key={l} className="rounded-xl bg-brand-cream py-3 text-center">
          <span key={l === 'Secs' ? v : l} className={`disp block text-3xl font-semibold tabular-nums text-brand-green ${l === 'Secs' ? 'sl-in' : ''}`}>{String(v).padStart(2, '0')}</span>
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">{l}</span>
        </div>
      ))}
    </div>
  );
}

function Empty({ icon: Icon, children }) {
  return <div className="flex flex-col items-center rounded-2xl border border-dashed border-brand-green/25 bg-white/70 px-6 py-12 text-center"><Icon className="h-8 w-8 text-brand-orange" /><p className="mt-3 max-w-sm text-base text-[#4A5D52]">{children}</p></div>;
}

const secNum = { notices: '01', events: '02', calendar: '03', news: '04' };
const ymd = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Kampala', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

export default function News() {
  const site = useSiteInfo();
  usePageMeta(`News & Events | ${site.fullName}`, `School news, upcoming events, notices, and the term calendar from ${site.fullName} in Wabigalo, Mityana.`);
  const PHONE = site.phoneTel, PHONE_LABEL = site.phone, WHATSAPP = site.waNumber;
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const ghostY = useTransform(scrollY, [0, 700], [0, reduce ? 0 : 140]);
  const mx = useMotionValue(380), my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(251,191,36,0.18), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  const cNews = useContent('news', sample.news), cEvents = useContent('events', sample.events), cNotices = useContent('notices', sample.notices), cCal = useContent('calendar', sample.calendar);
  const usingSample = [cNews, cEvents, cNotices, cCal].some((c) => c.fromSample);
  const now = Date.now();

  const [type, setType] = useState('all');
  const [q, setQ] = useState('');
  const [past, setPast] = useState(false);
  const [limit, setLimit] = useState(6);
  const [story, setStory] = useState(null);
  const [sel, setSel] = useState(null);
  const [moreEv, setMoreEv] = useState(false);
  const [spy, setSpy] = useState('notices');

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSpy(e.target.id)), { rootMargin: '-35% 0px -60% 0px' });
    ['notices', 'events', 'calendar', 'news'].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [type, q]);

  const [view, setView] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const hit = (...v) => !q.trim() || v.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const show = (k) => type === 'all' || type === k;

  const notices = useMemo(() => cNotices.items.filter(live).filter((n) => n.text && hit(n.text)).sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || (toDate(b.date) || 0) - (toDate(a.date) || 0)), [cNotices.items, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const visibleNotices = notices.slice(0, 6);
  const noticeSpans = useMemo(() => computeSpans(visibleNotices.length), [visibleNotices.length]);

  const events = useMemo(() => cEvents.items.filter(live).filter((e) => e.title && toDate(e.start)).map((e) => ({ ...e, s: toDate(e.start), e: toDate(e.end) })), [cEvents.items]);
  const upcoming = events.filter((e) => (e.e || e.s).getTime() >= now).sort((a, b) => a.s - b.s);
  const pastEv = events.filter((e) => (e.e || e.s).getTime() < now).sort((a, b) => b.s - a.s);
  const byDay = useMemo(() => { const m = {}; events.forEach((e) => { const k = ymd(e.s); (m[k] = m[k] || []).push(e); }); return m; }, [events]);
  const listed = (past ? [...upcoming, ...pastEv] : upcoming).filter((e) => hit(e.title, e.description, e.location, e.category));
  const agenda = sel ? (byDay[sel] || []).filter((e) => hit(e.title, e.description, e.location, e.category)) : listed;
  const next = upcoming[0];
  const calendar = useMemo(() => cCal.items.filter(live).filter((c) => c.label && toDate(c.date)).map((c) => ({ ...c, d: toDate(c.date) })).sort((a, b) => a.d - b.d), [cCal.items]);
  const allNews = useMemo(() => cNews.items.filter(live).filter((n) => n.title).map((n) => ({ ...n, d: toDate(n.date) })).sort((a, b) => (b.d || 0) - (a.d || 0)), [cNews.items]);
  const newsF = allNews.filter((n) => hit(n.title, summaryOf(n), n.category));
  const lead = newsF.find((n) => n.featured) || newsF[0];
  const ordered = lead ? [lead, ...newsF.filter((n) => n !== lead)] : [];
  const restNews = ordered.slice(1, limit + 1);
  const newsSpans = useMemo(() => computeSpans(restNews.length), [restNews.length]);
  const headlines = [...allNews.slice(0, 5).map((n) => n.title), ...upcoming.slice(0, 3).map((e) => `${e.title}, ${fmt(e.s, { day: 'numeric', month: 'short' })}`)];

  const tl = show('events') && calendar.length > 0 && !q;
  const first = calendar[0]?.d.getTime(), last = calendar[calendar.length - 1]?.d.getTime();
  const span = first && last && last > first ? last - first : 1;
  const pct = first ? Math.min(100, Math.max(0, ((now - first) / span) * 100)) : 0;
  const daysToFirst = first ? Math.max(0, Math.ceil((first - now) / 864e5)) : 0;
  const rows = useMemo(() => { const r = calendar.map((c) => ({ ...c, kind: 'c' })); const i = r.findIndex((c) => c.d.getTime() > now); r.splice(i === -1 ? r.length : i, 0, { kind: 'today', id: 'today' }); return r; }, [calendar]); // eslint-disable-line react-hooks/exhaustive-deps

  const firstOfMonth = new Date(view.y, view.m, 1);
  const lead0 = (firstOfMonth.getDay() + 6) % 7;
  const cells = [...Array(lead0).fill(null), ...Array.from({ length: new Date(view.y, view.m + 1, 0).getDate() }, (_, i) => i + 1)];
  const keyOf = (d) => `${view.y}-${String(view.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const todayKey = ymd(new Date(now));
  const move = (d) => setView((v) => { const x = new Date(v.y, v.m + d, 1); return { y: x.getFullYear(), m: x.getMonth() }; });

  useEffect(() => {
    if (!story) return undefined;
    const k = (e) => e.key === 'Escape' && setStory(null);
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [story]);
  const share = (n) => `https://wa.me/?text=${encodeURIComponent(`${n.title} - ${site.fullName}\n${window.location.href}`)}`;

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />
      <div className="sl bg-brand-cream text-brand-ink overflow-x-clip">

        {/* HERO */}
        <section onMouseMove={onMove} className="relative overflow-hidden bg-brand-green pb-20 pt-32 text-white lg:pb-28 lg:pt-36">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <motion.div style={{ background: spot }} className="pointer-events-none absolute inset-0" aria-hidden="true" />
          <motion.p style={{ y: ghostY }} className="disp sl-stroke pointer-events-none absolute -left-4 bottom-0 select-none whitespace-nowrap text-[30vw] font-bold leading-[0.8] lg:text-[17rem]" aria-hidden="true">News</motion.p>

          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-emerald-100">
                <Link to="/" className="transition-colors hover:text-brand-gold">Home</Link><ChevronRight size={14} /><span className="text-brand-gold font-semibold">News & Events</span>
              </nav>
              <h1 className="disp mt-6 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-[3.4rem]">
                <Reveal>News and events at</Reveal>
                <Reveal delay={0.1}><span className="italic text-brand-gold">{site.schoolName}</span></Reveal>
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease }} className="mt-6 max-w-lg text-base leading-relaxed text-emerald-50/90 lg:text-lg">
                Stories from our classrooms in Wabigalo, important term dates for parents, and official notices from the school office.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease }} className="mt-8 flex flex-wrap gap-3">
                <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hello, please add me to the ${site.fullName} (Wabigalo, Mityana) updates.`)}`} target="_blank" rel="noreferrer" className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 text-sm sm:text-base font-bold shadow-lg transition-colors"><MessageCircle size={16} /> Get updates on WhatsApp</a>
                <button onClick={() => document.getElementById('events')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm sm:text-base font-semibold transition-colors hover:bg-white/10">See the calendar <ArrowRight size={16} /></button>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 40, rotate: 3 }} animate={{ opacity: 1, y: 0, rotate: -1.5 }} transition={{ duration: 1, delay: 0.4, ease }} className="lg:col-span-5">
              <div className="rounded-3xl bg-white text-brand-ink shadow-2xl shadow-black/30">
                <div className="p-6 pb-5">
                  <p className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em]">
                    <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-orange opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-orange" /></span>Next event
                  </p>
                  {next ? (
                    <>
                      <h2 className="disp sl-c2 mt-4 text-2xl font-semibold leading-snug text-brand-green">{next.title}</h2>
                      <p className="mt-2 flex items-center gap-2 text-sm text-[#4A5D52]"><Calendar size={15} className="shrink-0 text-brand-orange" />{longDate(next.s)}</p>
                      {next.location && <p className="mt-1 flex items-center gap-2 text-sm text-[#4A5D52]"><MapPin size={15} className="shrink-0 text-brand-orange" /><span className="[overflow-wrap:anywhere]">{next.location}</span></p>}
                    </>
                  ) : <h2 className="disp mt-4 text-xl font-semibold leading-snug">No events are scheduled right now. Check back soon.</h2>}
                </div>
                <div className="relative">
                  <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-brand-green" /><span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-brand-green" />
                  <div className="mx-6 border-t-2 border-dashed border-brand-green/15" />
                </div>
                <div className="p-6 pt-5">
                  {next ? (<><Countdown to={next.s} /><button onClick={() => downloadIcs(next, site.address, site.fullName)} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-orange transition-all hover:gap-3 rounded-full"><CalendarPlus size={16} /> Add to my calendar</button></>)
                    : <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-bold text-brand-orange"><MessageCircle size={16} /> Ask on WhatsApp</a>}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* HEADLINES TICKER */}
        {headlines.length > 0 && (
          <div className="flex items-stretch overflow-hidden bg-brand-orange text-white">
            <span className="relative z-10 flex shrink-0 items-center gap-2 bg-brand-darkGreen px-4 text-xs font-bold uppercase tracking-[0.2em] text-white sm:px-6"><span className="h-2 w-2 animate-pulse rounded-full bg-brand-gold" />Latest</span>
            <div className="overflow-hidden py-3" aria-hidden="true">
              <div className="sl-track flex w-max whitespace-nowrap">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex shrink-0 items-center">
                    {headlines.map((h, i) => <span key={`${dup}-${i}`} className="disp flex items-center gap-8 px-4 text-lg italic sm:text-xl">{h}<span className="not-italic text-brand-gold">✦</span></span>)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {usingSample && <p className="bg-brand-darkGreen px-4 py-2 text-center text-xs font-semibold text-brand-gold">Showing sample school updates until live notices and stories are published in Admin Studio.</p>}

        {/* NOTICE BOARD (GAP-FREE) */}
        {visibleNotices.length > 0 && show('notices') && (
          <section id="notices" className="scroll-mt-36 bg-brand-peach py-16 lg:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <Eyebrow n="01" on={spy === 'notices'}>Notice board</Eyebrow>
              <h2 className="disp mt-4 text-3xl font-semibold leading-tight text-brand-green md:text-4xl">Pinned from the school office</h2>
              <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {visibleNotices.map((n, i) => {
                  const sp = noticeSpans[i] || { lg: 1, sm: 1 };
                  return (
                    <motion.article key={n.id || n.text} {...inView(i)} whileHover={{ rotate: 0, y: -6 }} style={{ rotate: sp.lg > 1 ? 0 : [-1.4, 0.9, -0.6][i % 3] }} className={`relative rounded-2xl p-6 pt-8 shadow-xl ${smSpanCls[sp.sm]} ${lgSpanCls[sp.lg]} ${n.urgent ? 'bg-brand-orange text-white' : 'bg-white border border-brand-green/10'}`}>
                      <span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2 bg-brand-gold shadow" aria-hidden="true" />
                      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]">
                        {n.urgent ? <><Bell size={14} className="text-brand-gold" /><span className="text-brand-gold">Important</span></> : <Pin size={14} className="text-brand-green" />}
                        <span className={n.urgent ? 'text-white/90' : 'text-[#4A5D52]'}>{longDate(toDate(n.date))}</span>
                      </p>
                      <p className="mt-3 text-base leading-relaxed [overflow-wrap:anywhere]">{n.text}</p>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* FILTER BAR */}
        <div className="sticky top-[var(--nav-h,84px)] z-40 border-y border-brand-green/10 bg-brand-cream/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <div className="flex items-baseline gap-1 border-r border-brand-green/15 pr-4" aria-hidden="true">
                <span key={spy} className="sl-in disp text-2xl font-semibold tabular-nums text-brand-orange">{secNum[spy]}</span>
                <span className="text-xs font-semibold tabular-nums text-[#4A5D52]">/ 04</span>
              </div>
              <div role="tablist" aria-label="Filter" className="inline-flex rounded-full bg-brand-green/10 p-1">
                {[['all', 'All'], ['news', 'News'], ['events', 'Events'], ['notices', 'Notices']].map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={type === k} onClick={() => setType(k)} className="relative rounded-full px-4 py-1.5 text-sm font-bold focus:outline-none">
                    {type === k && <motion.span layoutId="ftab" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className="absolute inset-0 rounded-full bg-brand-green" />}
                    <span className={`relative z-10 transition-colors ${type === k ? 'text-white' : 'text-brand-ink'}`}>{l}</span>
                  </button>
                ))}
              </div>
            </div>
            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search news and events</span>
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5D52]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="w-full rounded-full border border-brand-green/15 bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-brand-orange" />
            </label>
          </div>
        </div>

        {/* EVENTS: compact calendar + agenda */}
        {show('events') && (
          <>
            <div className="bg-brand-cream leading-none"><Wave /></div>
            <section id="events" className="relative scroll-mt-36 overflow-hidden bg-brand-green pb-16 pt-6 text-white lg:pb-20">
              <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
              <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <Eyebrow n="02" light on={spy === 'events'}>Events</Eyebrow>
                <h2 className="disp mt-4 text-3xl font-semibold leading-tight md:text-4xl">What is coming up</h2>
                <div className="mt-8 grid gap-6 lg:grid-cols-12">
                  <motion.div {...inView()} className="lg:col-span-4">
                    <div className="rounded-3xl bg-white p-5 text-brand-ink shadow-2xl shadow-black/25 lg:sticky lg:top-40">
                      <div className="flex items-center justify-between">
                        <button onClick={() => move(-1)} aria-label="Previous month" className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-brand-mint"><ChevronLeft size={17} /></button>
                        <p key={`${view.y}-${view.m}`} className="sl-in disp text-lg font-semibold text-brand-green">{new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(firstOfMonth)}</p>
                        <button onClick={() => move(1)} aria-label="Next month" className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-brand-mint"><ChevronRight size={17} /></button>
                      </div>
                      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-[#4A5D52]">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
                      <div key={`${view.y}-${view.m}`} className="sl-in mt-1.5 grid grid-cols-7 gap-1">
                        {cells.map((d, i) => {
                          if (!d) return <span key={`b${i}`} />;
                          const k = keyOf(d), ev = byDay[k] || [], isSel = sel === k, isToday = k === todayKey, shape = ev.length || isSel ? 'rounded-full' : 'rounded-lg';
                          return (
                            <button key={k} onClick={() => setSel(isSel ? null : k)} aria-label={`${d} ${new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(firstOfMonth)}${ev.length ? `, ${ev.length} event${ev.length > 1 ? 's' : ''}` : ''}`} aria-pressed={isSel}
                              className={`relative flex aspect-square flex-col items-center justify-center ${shape} text-[13px] font-semibold tabular-nums transition-all focus:outline-none ${isSel ? 'bg-brand-green text-white shadow-lg' : ev.length ? `bg-brand-gold font-bold text-brand-ink shadow-sm hover:scale-110 ${isToday ? 'ring-2 ring-brand-orange ring-offset-1' : ''}` : isToday ? 'text-brand-orange ring-2 ring-brand-orange' : 'hover:bg-brand-mint'}`}>
                              {d}
                              {ev.length > 1 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 text-[9px] font-bold text-white ring-2 ring-white">{ev.length}</span>}
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-3 flex items-center gap-4 text-[11px] text-[#4A5D52]"><span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-full bg-brand-gold" />Event day</span><span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded ring-2 ring-brand-orange" />Today</span></p>
                    </div>
                  </motion.div>

                  <div className="lg:col-span-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="disp text-xl font-semibold">{sel ? `Events on ${longDate(new Date(`${sel}T12:00:00`))}` : past ? 'All events' : 'Coming up'}</h3>
                      {sel ? <button onClick={() => setSel(null)} className="inline-flex items-center gap-1.5 rounded-full border border-white/40 px-4 py-1.5 text-sm font-semibold transition-colors hover:bg-white hover:text-brand-green"><X size={14} /> Clear day</button>
                        : pastEv.length > 0 && (
                          <button role="switch" aria-checked={past} onClick={() => setPast((v) => !v)} className="inline-flex items-center gap-3 rounded-full text-sm font-semibold">
                            <span className={`relative h-6 w-11 rounded-full transition-colors ${past ? 'bg-brand-gold' : 'bg-white/30'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${past ? 'left-[22px]' : 'left-0.5'}`} /></span>Show past events
                          </button>
                        )}
                    </div>
                    <div key={String(sel) + past} className="sl-in mt-4 space-y-2.5">
                      {agenda.length === 0 && <div className="rounded-xl border border-dashed border-white/40 px-6 py-10 text-center text-base text-emerald-50">{sel ? 'No events on this day.' : 'No events match right now.'}</div>}
                      {(moreEv ? agenda : agenda.slice(0, 5)).map((e, i) => {
                        const old = (e.e || e.s).getTime() < now;
                        return (
                          <motion.article key={e.id || e.title + i} {...inView(i)} className={`group flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-sm transition-colors hover:bg-white/20 ${old ? 'opacity-60' : ''}`}>
                            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-white text-brand-green">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-orange">{fmt(e.s, { month: 'short' })}</span>
                              <span className="disp text-2xl font-bold leading-none tabular-nums">{fmt(e.s, { day: 'numeric' })}</span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="disp sl-c2 text-lg font-semibold leading-snug">{e.title}</h4>
                              <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-emerald-50">
                                <span className="flex items-center gap-1.5"><Clock size={13} className="text-brand-gold" />{fmt(e.s, { weekday: 'short' })}, {timeRange(e.s, e.e)}</span>
                                {e.location && <span className="flex min-w-0 items-center gap-1.5"><MapPin size={13} className="shrink-0 text-brand-gold" /><span className="[overflow-wrap:anywhere]">{e.location}</span></span>}
                                {e.category && <span className="rounded-full bg-brand-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-ink">{e.category}</span>}
                              </p>
                              {e.description && <p className="sl-c1 mt-1 hidden text-sm text-emerald-50/85 sm:block">{e.description}</p>}
                            </div>
                            {!old && <button onClick={() => downloadIcs(e, site.address, site.fullName)} aria-label={`Add ${e.title} to my calendar`} title="Add to calendar" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 transition-colors hover:bg-brand-orange hover:border-brand-orange hover:text-white"><CalendarPlus size={17} /></button>}
                          </motion.article>
                        );
                      })}
                    </div>
                    {agenda.length > 5 && <button onClick={() => setMoreEv((v) => !v)} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-gold hover:text-white">{moreEv ? 'Show fewer' : `Show all ${agenda.length} events`} <ArrowRight size={15} className={moreEv ? '-rotate-90' : 'rotate-90'} /></button>}
                  </div>
                </div>
              </div>
            </section>
            <div className="leading-none" style={{ background: tl ? '#D8EDE0' : '#FFF2E6' }}><Wave flip /></div>
          </>
        )}

        {/* TERM TIMELINE */}
        {tl && (
          <section id="calendar" className="relative scroll-mt-36 overflow-hidden bg-[#D8EDE0] pb-16 pt-4 lg:pb-24">
            <p className="disp sl-stroke-dark pointer-events-none absolute -right-4 top-4 select-none text-[24vw] font-bold leading-none lg:text-[15rem]" aria-hidden="true">Term</p>
            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <Eyebrow n="03" on={spy === 'calendar'}>Term calendar</Eyebrow>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <h2 className="disp max-w-xl text-3xl font-semibold leading-tight text-brand-green md:text-4xl">Key dates this term</h2>
                {pct <= 0 && daysToFirst > 0
                  ? <p className="disp text-4xl font-semibold tabular-nums text-brand-orange">{daysToFirst}<span className="text-xl text-[#4A5D52]"> {daysToFirst === 1 ? 'day' : 'days'} to the first key date</span></p>
                  : <p className="disp text-5xl font-semibold tabular-nums text-brand-orange">{Math.round(pct)}<span className="text-xl text-[#4A5D52]">% of term done</span></p>}
              </div>

              <div className={`relative mt-6 hidden h-[400px] ${calendar.length <= 8 ? 'lg:block' : ''}`}>
                <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-green/15" />
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1.6, ease }} className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-orange" />
                <div className="absolute top-1/2" style={{ left: `${pct}%` }}>
                  <span className="absolute -left-3 -top-3 h-6 w-6 animate-ping rounded-full bg-brand-orange/40" /><span className="absolute -left-2 -top-2 h-4 w-4 rounded-full border-2 border-white bg-brand-orange" />
                  <span className={`absolute top-4 rounded-full bg-brand-orange px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${pct < 6 ? '-left-2' : pct > 94 ? 'right-0' : '-left-7'}`}>Today</span>
                </div>
                {calendar.map((c, i) => {
                  const p = ((c.d.getTime() - first) / span) * 100, up = i % 2 === 0, done = c.d.getTime() < now;
                  return (
                    <motion.div key={c.id || c.label} {...inView(i)} className="absolute top-1/2" style={{ left: `${p}%` }}>
                      <span className={`absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border-4 border-[#D8EDE0] ring-2 ring-brand-green ${done ? 'bg-brand-green' : 'bg-white'}`} />
                      <span className={`absolute left-0 w-px bg-brand-green/25 ${up ? 'bottom-2.5 h-12' : 'top-2.5 h-12'}`} />
                      <div className={`absolute w-44 rounded-xl border border-brand-green/15 bg-white p-3 shadow-lg ${up ? 'bottom-14' : 'top-14'} ${p < 10 ? 'left-0' : p > 90 ? 'right-0 text-right' : '-translate-x-1/2 text-center'}`}>
                        <p className="text-[11px] font-semibold tabular-nums text-[#4A5D52]">{fmt(c.d, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        <p className="disp mt-0.5 text-[15px] font-semibold leading-tight text-brand-green [overflow-wrap:anywhere]">{c.label}</p>
                        <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${calStyle[c.type] || calStyle.holiday}`}>{calLabel[c.type] || 'Date'}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <ol className={`mt-8 overflow-hidden rounded-2xl border border-brand-green/15 bg-white ${calendar.length <= 8 ? 'lg:hidden' : ''}`}>
                {rows.map((r) => r.kind === 'today' ? (
                  <li key="today" className="bg-brand-orange px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white">Today, {longDate(new Date(now))}</li>
                ) : (
                  <li key={r.id || r.label} className={`flex flex-col gap-1 border-b border-brand-green/10 px-5 py-4 last:border-b-0 ${r.d.getTime() < now ? 'opacity-50' : ''}`}>
                    <span className="text-xs font-semibold tabular-nums text-[#4A5D52]">{fmt(r.d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <span className="disp text-lg font-semibold text-brand-green [overflow-wrap:anywhere]">{r.label}</span>
                    <span className={`self-start rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${calStyle[r.type] || calStyle.holiday}`}>{calLabel[r.type] || 'Date'}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* NEWS (ZERO EMPTY SPACES — LAST CARD EXPANDS AUTOMATICALLY LIKE GALLERY!) */}
        {show('news') && (
          <section id="news" className="scroll-mt-36 bg-brand-peach py-16 lg:py-24">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <Eyebrow n="04" on={spy === 'news'}>Latest news</Eyebrow>
              <h2 className="disp mt-4 text-3xl font-semibold leading-tight text-brand-green md:text-4xl">Stories from St. Lucia</h2>
              {ordered.length === 0 && <div className="mt-10"><Empty icon={Newspaper}>No news matches right now. Please check back soon.</Empty></div>}

              {lead && (
                <motion.article {...inView()} className="group mt-10 grid overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-12">
                  <Read onClick={() => setStory(lead)} label={`Read: ${lead.title}`} className="relative h-64 lg:col-span-7 lg:h-[430px]">
                    <Photo src={cdn(lead.image, 1200)} alt={lead.imageAlt || lead.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </Read>
                  <div className="flex flex-col justify-center border-t-4 border-brand-orange p-7 lg:col-span-5 lg:border-l-4 lg:border-t-0 lg:p-12">
                    <p className="flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em]">
                      <span className="rounded-full bg-brand-gold px-3 py-1 text-brand-ink">{lead.featured ? 'Featured' : 'Latest'}</span>
                      {lead.category && <span className="text-brand-orange">{lead.category}</span>}
                      <span className="text-[#4A5D52]">{longDate(lead.d)}</span>
                    </p>
                    <h3 className="disp sl-c3 mt-5 text-2xl font-semibold leading-tight text-brand-green md:text-4xl">{lead.title}</h3>
                    <p className="sl-c3 mt-4 text-base leading-relaxed text-[#4A5D52]">{summaryOf(lead)}</p>
                    <button onClick={() => setStory(lead)} className="sl-sheen mt-7 inline-flex items-center gap-2 self-start rounded-full bg-brand-green hover:bg-brand-darkGreen px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors">Read the story <ArrowRight size={16} /></button>
                  </div>
                </motion.article>
              )}

              {restNews.length > 0 && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {restNews.map((n, i) => {
                    const sp = newsSpans[i] || { lg: 1, sm: 1 };
                    const isWide = sp.lg >= 2;
                    return (
                      <motion.article
                        key={n.id || n.title + i}
                        {...inView(i)}
                        className={`group overflow-hidden rounded-3xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${smSpanCls[sp.sm]} ${lgSpanCls[sp.lg]} ${
                          isWide ? 'grid md:grid-cols-12' : 'flex flex-col'
                        }`}
                      >
                        <Read
                          onClick={() => setStory(n)}
                          label={`Read: ${n.title}`}
                          className={`relative ${isWide ? 'md:col-span-6 h-60 md:h-full md:min-h-[260px]' : 'aspect-[16/10]'}`}
                        >
                          <Photo src={cdn(n.image, isWide ? 1200 : 800)} alt={n.imageAlt || n.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        </Read>
                        <div className={`flex flex-1 flex-col justify-between p-6 ${isWide ? 'md:col-span-6 md:p-8 border-t-4 md:border-t-0 md:border-l-4 border-brand-orange' : 'border-t-4 border-brand-orange'}`}>
                          <div>
                            <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em]">
                              {n.category && <><span className="text-brand-orange">{n.category}</span><span className="h-1 w-1 rounded-full bg-stone-300" /></>}
                              <span className="text-[#4A5D52]">{longDate(n.d)}</span>
                            </p>
                            <h3 className={`disp mt-3 font-semibold leading-snug text-brand-green ${isWide ? 'text-2xl' : 'sl-c2 text-xl'}`}>{n.title}</h3>
                            <p className={`mt-2.5 text-sm sm:text-base leading-relaxed text-[#4A5D52] ${isWide ? '' : 'sl-c3'}`}>{summaryOf(n)}</p>
                          </div>
                          <button onClick={() => setStory(n)} className="mt-5 inline-flex items-center gap-2 self-start rounded-full text-sm font-bold text-brand-orange transition-all hover:gap-3">Read story <ArrowRight size={15} /></button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
              {ordered.length - 1 > limit && <div className="mt-8 text-center"><button onClick={() => setLimit((l) => l + 6)} className="rounded-full border border-brand-green/25 bg-white px-7 py-3 text-sm font-bold text-brand-green hover:bg-brand-green hover:text-white transition-colors">Load more stories</button></div>}
            </div>
          </section>
        )}

        {/* STAY UPDATED */}
        <div className="leading-none" style={{ background: show('news') ? '#FFF2E6' : '#FAF8F5' }}><Wave /></div>
        <section className="relative overflow-hidden bg-brand-green text-white">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <motion.p initial={{ x: 0 }} whileInView={{ x: -80 }} transition={{ duration: 3, ease: 'linear' }} className="disp sl-stroke pointer-events-none absolute -bottom-6 left-0 select-none whitespace-nowrap text-[18vw] font-bold leading-none lg:text-[11rem]" aria-hidden="true">Stay updated</motion.p>
          <motion.div {...inView()} className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8 lg:py-20">
            <div>
              <h2 className="disp text-3xl font-semibold leading-tight md:text-4xl">Never miss a date at {site.fullName}</h2>
              <p className="mt-3 max-w-md text-emerald-50">Get school news, visitation dates, and reminders straight on WhatsApp.</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hello, please add me to the ${site.fullName} updates.`)}`} target="_blank" rel="noreferrer" className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg transition-colors"><MessageCircle size={16} /> Join WhatsApp updates</a>
              <a href={`tel:${PHONE}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm sm:text-base font-semibold transition-colors hover:bg-white/10"><Phone size={16} /> {PHONE_LABEL}</a>
            </div>
          </motion.div>
        </section>
      </div>

      {/* STORY READER */}
      <AnimatePresence>
        {story && (
          <motion.div role="dialog" aria-modal="true" aria-label={story.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStory(null)} className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:p-8">
            <motion.article initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.35, ease }} onClick={(e) => e.stopPropagation()} className="relative my-auto w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
              {story.image && <Photo src={cdn(story.image, 1400)} alt={story.imageAlt || story.title} className="h-56 w-full object-cover sm:h-80" />}
              <div className="p-6 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">{[story.category, longDate(story.d)].filter(Boolean).join('  ·  ')}</p>
                <h2 className="disp mt-3 text-3xl font-semibold leading-tight text-brand-green [overflow-wrap:anywhere] sm:text-4xl">{story.title}</h2>
                <div className="mt-5 space-y-4 text-base leading-relaxed text-[#3E5046]">{(paras(story.body).length ? paras(story.body) : [summaryOf(story)]).map((p, i) => <p key={i} className="[overflow-wrap:anywhere]">{p}</p>)}</div>
                <a href={share(story)} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange px-6 py-3 text-sm font-bold text-white transition-colors"><Share2 size={16} /> Share on WhatsApp</a>
              </div>
              <button aria-label="Close story" onClick={() => setStory(null)} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-green hover:bg-brand-orange hover:text-white shadow-lg transition-colors"><X size={20} /></button>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}