import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import {
  Bell, Calendar, CalendarPlus, MapPin, Clock, Newspaper,
  Search, X, ArrowRight, MessageCircle, Phone, ChevronRight, Pin, Share2
} from 'lucide-react';
import { Photo, Reveal, usePageMeta } from '../components/ui';
import { useContent } from '../lib/content';
import { useSiteInfo } from '../lib/site';
import { cdn } from '../lib/cloudinary';

const img = (id, w = 900) => cdn(`https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`, w);
const at = (d, h = 9) => { const x = new Date(); x.setHours(h, 0, 0, 0); return new Date(x.getTime() + d * 864e5).toISOString(); };

const sample = {
  news: [
    { id: 'n1', title: '14 First Grades as St. Lucia Becomes a Full UNEB Sitting Centre', date: at(-3), category: 'Academics', featured: true, image: img('photo-1577896851231-70ef18881754', 960), summary: 'In our inaugural year as UNEB Sitting Centre No. 670212, 14 out of 15 P.7 candidates attained Division One—led by three Aggregate 7 scholars.', body: 'St. Lucia Learning Centre in Wabigalo, Mityana celebrated an extraordinary milestone in the 2024 Primary Leaving Examinations.\n\nSitting for the first time at our own UNEB Sitting Centre (No. 670212), 14 out of 15 candidates earned Division One—with Bukenya Georgewilliam, Kintu Gideon, and Muwonge Fahad leading the cohort at 7 aggregates each.\n\nDirector Lubega Michael and Headteacher Nabanoba Margret thanked teachers, parents, and pupils for their teamwork and commitment.' },
    { id: 'n2', title: 'Swearing-In of the Prefectorial Body', date: at(-9), category: 'Leadership', image: img('photo-1581726690015-c9861fa5057f', 700), summary: 'Newly elected pupil leaders took their oath of service to promote discipline, peer mentorship, and school pride.', body: 'Pupils and staff gathered at the main assembly courtyard to witness the swearing-in of our Prefectorial Body. Pupil leadership builds assertiveness, responsibility, and conflict-management skills.' },
    { id: 'n3', title: 'Health Zone & Guidance with Montana Medical Chambers', date: at(-15), category: 'School life', image: img('photo-1588072432836-e10032774350', 700), summary: 'Doctors and counselors from Montana Medical Chambers (Mengo, Kampala) visited campus for medical checkups and pupil guidance.', body: 'Through our ongoing Health Zone partnership with Montana Medical Chambers, pupils received routine health screenings, counseling, and wellness education right on campus.' },
    { id: 'n4', title: 'Champion Football & Netball Teams Celebrate Trophy Wins', date: at(-22), category: 'Sports', image: img('photo-1763639700456-e243b444c974', 700), summary: 'Our victorious football and netball teams posed with trophies alongside the Director and Headteacher after an exciting tournament.', body: 'Sport builds teamwork, humility, and fitness. Congratulations to our winning football and netball squads for representing St. Lucia with pride.' },
    { id: 'n5', title: 'Weekly Swimming Lessons at Vine Gardens', date: at(-30), category: 'Sports', image: img('photo-1588075592446-265fd1e6e76f', 700), summary: 'Our partnership with Vine Gardens’ 50-metre pool gives learners safe, supervised Thursday swimming instruction.', body: 'Every Thursday during games time, learners who opt for swimming head to Vine Gardens’ 50-metre pool for structured sessions designed to build water confidence and essential life skills.' },
    { id: 'n6', title: 'Hands-On Poultry Keeping & Agricultural Club', date: at(-38), category: 'Clubs', image: img('photo-1509062522246-3755977927d7', 700), summary: 'Pupils in our Agricultural Club apply science and self-reliance skills through practical poultry management on campus.', body: 'Our motto "Strive to Excel" includes practical self-reliance. Pupils care for the school poultry project while learning teamwork and responsibility.' },
  ],
  events: [
    { id: 'e1', title: 'Parents’ Academic Review & Visitation Day', start: at(9, 10), end: at(9, 14), location: 'St. Lucia Main Courtyard, Wabigalo', category: 'Meeting', description: 'Meet teachers, review pupil progress, and tour our classrooms.' },
    { id: 'e2', title: 'Inter-House Football, Netball & Swimming Gala', start: at(24, 9), end: at(24, 16), location: 'School Grounds & Vine Gardens', category: 'Sports', description: 'A joyful day of races, football, netball, and swimming. Parents are warmly invited.' },
    { id: 'e3', title: 'Open Day & New Admissions Interviews', start: at(40, 9), end: at(40, 14), location: 'Administration Block', category: 'Open day', description: 'Tour Nursery (Baby–Top) and Primary (P.1–P.7) sections and meet our Headteacher.' },
    { id: 'e5', title: 'Music, Dance & Drama + Prize-Giving Day', start: at(52, 10), end: at(52, 15), location: 'Assembly Grounds', category: 'Celebration', description: 'Celebrating pupil talent in MDD, academic excellence, and birthday milestones.' },
    { id: 'e4', title: 'Study Tour to Entebbe & Botanical Gardens', start: at(-12, 8), end: at(-12, 17), location: 'Entebbe', category: 'Trip', description: 'Pupils explored Uganda’s wildlife, science exhibits, and nature trails.' },
  ],
  notices: [
    { id: 't0', text: 'Tuition deposits should be made at Centenary Bank – Mityana Branch (A/C 9020392019). Policy items go to Opportunity Bank (A/C 1203320081116) or School Pay.', date: at(0), urgent: true },
    { id: 't1', text: 'Registration is open for Baby Class to Primary Seven (Day & Boarding). Admission & interview fee: UGX 22,000.', date: at(-1) },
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

const ease = [0.22, 1, 0.36, 1];
const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
.sl-c2,.sl-c3{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.sl-c2{-webkit-line-clamp:2}.sl-c3{-webkit-line-clamp:3}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.95) 1.3px,transparent 1.3px);background-size:26px 26px;animation:sl-dots 5.5s linear infinite}
@media (prefers-reduced-motion:reduce){.sl-dots{animation:none}}
`;

const toDate = (v) => { const d = v?.toDate ? v.toDate() : v ? new Date(v) : null; return d && !isNaN(d) ? d : null; };
const fmt = (d, o) => (d ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', ...o }).format(d) : '');
const longDate = (d) => fmt(d, { day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = (d) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' });
const timeRange = (s, e) => (s ? `${fmt(s, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '').toLowerCase()}${e ? ` – ${fmt(e, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '').toLowerCase()}` : ''}` : '');
const live = (o) => o.published !== false;
const paras = (t) => String(t || '').split(/\n\s*\n/).filter(Boolean);
const summaryOf = (n) => n.summary || paras(n.body)[0] || '';
const esc = (t) => String(t || '').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');

function downloadIcs(e, fallbackLocation, schoolName) {
  const s = toDate(e.start); if (!s) return;
  const en = toDate(e.end) || new Date(s.getTime() + 36e5);
  const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${esc(schoolName)}//EN`, 'BEGIN:VEVENT', `UID:${e.id || s.getTime()}@school`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(en)}`, `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.location || fallbackLocation)}`, `DESCRIPTION:${esc(e.description)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = 'st-lucia-event.ics'; a.click(); URL.revokeObjectURL(a.href);
}

const calStyle = {
  open: 'bg-[#D6E7DC] text-brand-green font-bold',
  close: 'bg-stone-200 text-brand-ink font-bold',
  break: 'bg-brand-gold/30 text-brand-ink font-bold',
  exam: 'bg-brand-peach text-brand-orange font-bold',
  holiday: 'bg-brand-peach text-brand-orange font-bold',
};
const calLabel = { open: 'Opens', close: 'Closes', break: 'Break', exam: 'Exams', holiday: 'Holiday' };

export default function News() {
  const site = useSiteInfo();
  usePageMeta(`News & Events | ${site.fullName}`, `School news, upcoming events, office notices, and term dates from ${site.fullName} in Wabigalo, Mityana.`);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const cNews = useContent('news', sample.news);
  const cEvents = useContent('events', sample.events);
  const cNotices = useContent('notices', sample.notices);
  const cCal = useContent('calendar', sample.calendar);
  const usingSample = [cNews, cEvents, cNotices, cCal].some((c) => c.fromSample);
  const now = Date.now();

  const [tab, setTab] = useState('all'); // 'all' | 'news' | 'events' | 'calendar' | 'notices'
  const [q, setQ] = useState('');
  const [showPast, setShowPast] = useState(false);
  const [storyLimit, setStoryLimit] = useState(6);
  const [story, setStory] = useState(null);

  const hit = (...v) => !q.trim() || v.join(' ').toLowerCase().includes(q.trim().toLowerCase());

  const notices = useMemo(() =>
    cNotices.items
      .filter(live)
      .filter((n) => n.text && hit(n.text))
      .sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || (toDate(b.date) || 0) - (toDate(a.date) || 0)),
    [cNotices.items, q] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const events = useMemo(() =>
    cEvents.items
      .filter(live)
      .filter((e) => e.title && toDate(e.start))
      .map((e) => ({ ...e, s: toDate(e.start), e: toDate(e.end) })),
    [cEvents.items]
  );

  const upcomingEvents = useMemo(() =>
    events.filter((e) => (e.e || e.s).getTime() >= now).sort((a, b) => a.s - b.s),
    [events, now]
  );
  const pastEvents = useMemo(() =>
    events.filter((e) => (e.e || e.s).getTime() < now).sort((a, b) => b.s - a.s),
    [events, now]
  );
  const shownEvents = (showPast ? [...upcomingEvents, ...pastEvents] : upcomingEvents)
    .filter((e) => hit(e.title, e.description, e.location, e.category));

  const nextEvent = upcomingEvents[0];

  const calendar = useMemo(() =>
    cCal.items
      .filter(live)
      .filter((c) => c.label && toDate(c.date))
      .map((c) => ({ ...c, d: toDate(c.date) }))
      .filter((c) => hit(c.label, calLabel[c.type] || ''))
      .sort((a, b) => a.d - b.d),
    [cCal.items, q] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const firstCal = calendar[0]?.d.getTime();
  const lastCal = calendar[calendar.length - 1]?.d.getTime();
  const calSpan = firstCal && lastCal && lastCal > firstCal ? lastCal - firstCal : 1;
  const termPct = firstCal ? Math.min(100, Math.max(0, Math.round(((now - firstCal) / calSpan) * 100))) : 0;

  const allNews = useMemo(() =>
    cNews.items
      .filter(live)
      .filter((n) => n.title)
      .map((n) => ({ ...n, d: toDate(n.date) }))
      .filter((n) => hit(n.title, summaryOf(n), n.category))
      .sort((a, b) => (b.d || 0) - (a.d || 0)),
    [cNews.items, q] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const leadNews = allNews.find((n) => n.featured) || allNews[0];
  const restNews = leadNews ? allNews.filter((n) => n !== leadNews) : [];
  const displayedRest = tab === 'all' ? restNews : restNews.slice(0, storyLimit);

  useEffect(() => {
    if (!story) return undefined;
    const onKey = (e) => e.key === 'Escape' && setStory(null);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [story]);

  const shareUrl = (n) => `https://wa.me/?text=${encodeURIComponent(`${n.title} - ${site.fullName}\n${window.location.href}`)}`;

  const navTabs = [
    ['all', 'All Updates'],
    ['news', `Stories (${allNews.length})`],
    ['events', `Events (${upcomingEvents.length})`],
    ['calendar', `Term Dates (${calendar.length})`],
    ['notices', `Notices (${notices.length})`],
  ];

  const showNotices = tab === 'all' || tab === 'notices';
  const showNews = tab === 'all' || tab === 'news';
  const showEvents = tab === 'all' || tab === 'events';
  const showCalendar = tab === 'all' || tab === 'calendar';

  // Dynamic grid column class based on how many cards need to be displayed so NO gap exists
  const restGridClass = useMemo(() => {
    const count = displayedRest.length;
    if (count === 1) return 'grid grid-cols-1';
    if (count === 2 || count === 4) return 'grid grid-cols-1 sm:grid-cols-2 gap-6';
    return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6';
  }, [displayedRest.length]);

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />

      {/* Fresh, softer anti-glare canvas (#E7F3EB) instead of harsh stark white */}
      <div className="sl bg-[#E7F3EB] text-brand-ink min-h-screen overflow-x-clip">

        {/* 1. CLEAN UNCLUTTERED HEADER */}
        <section className="relative bg-brand-green text-white pt-[calc(var(--nav-h,96px)+1.75rem)] pb-10 sm:pb-12 overflow-hidden">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-emerald-100">
                <Link to="/" className="hover:text-brand-gold transition-colors">Home</Link>
                <ChevronRight size={14} />
                <span className="text-brand-gold font-semibold">News & Events</span>
              </nav>
              <h1 className="disp mt-3 text-3xl sm:text-5xl font-semibold leading-tight">
                <Reveal>News, Events & <span className="text-brand-gold italic">Term Dates</span></Reveal>
              </h1>
              <p className="mt-3 max-w-xl text-sm sm:text-base text-emerald-50/90 leading-relaxed">
                Everything parents need in one calm place—school stories, upcoming dates, and office notices from Wabigalo.
              </p>
            </div>

            {nextEvent && (
              <div className="shrink-0 rounded-2xl border border-white/25 bg-[#0B2E1D]/75 px-5 py-4 backdrop-blur-md max-w-sm">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                  <span className="h-2 w-2 rounded-full bg-brand-orange animate-pulse" /> Next on the calendar
                </span>
                <p className="disp mt-1 text-lg font-semibold leading-snug text-white">{nextEvent.title}</p>
                <div className="mt-2 flex items-center justify-between gap-3 text-xs text-emerald-100">
                  <span className="flex items-center gap-1.5"><Calendar size={13} className="text-brand-gold" /> {shortDate(nextEvent.s)}</span>
                  <button
                    type="button"
                    onClick={() => downloadIcs(nextEvent, site.address, site.fullName)}
                    className="inline-flex items-center gap-1 font-bold text-brand-gold hover:text-white transition-colors"
                  >
                    <CalendarPlus size={14} /> Save date
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 2. STICKY FILTER TABS + SEARCH */}
        <div className="sticky top-[var(--nav-h,80px)] z-40 border-b border-brand-green/15 bg-[#E7F3EB]/95 backdrop-blur-md shadow-xs">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div role="tablist" aria-label="Filter updates" className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {navTabs.map(([k, lbl]) => {
                const active = tab === k;
                return (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={active}
                    onClick={() => { setTab(k); setStoryLimit(6); }}
                    className={`relative shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors focus:outline-none ${
                      active ? 'text-white' : 'text-brand-ink bg-[#F8FAF8] border border-brand-green/20 hover:border-brand-green'
                    }`}
                  >
                    {active && <motion.span layoutId="newstab" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} className="absolute inset-0 rounded-full bg-brand-green" />}
                    <span className="relative z-10">{lbl}</span>
                  </button>
                );
              })}
            </div>

            <label className="relative block w-full md:w-64 shrink-0">
              <span className="sr-only">Search news and events</span>
              <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search stories, dates..."
                className="w-full rounded-full border border-brand-green/25 bg-[#F8FAF8] py-2 pl-9 pr-4 text-sm outline-none focus:border-brand-orange"
              />
            </label>
          </div>
        </div>

        {usingSample && (
          <p className="bg-[#D6E7DC] border-b border-brand-green/15 px-4 py-2 text-center text-xs font-semibold text-brand-green">
            Showing sample updates until live notices, events, and stories are published in Admin Studio.
          </p>
        )}

        {/* 3. WIDE ZERO-GAP WORKSPACE */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">

          {/* A. NOTICES */}
          {showNotices && notices.length > 0 && (
            <section aria-label="Office notices">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="disp text-xl sm:text-2xl font-semibold text-brand-green flex items-center gap-2">
                  <Bell size={19} className="text-brand-orange" /> Pinned Office Notices
                </h2>
                {tab === 'all' && notices.length > 2 && (
                  <button onClick={() => setTab('notices')} className="text-xs sm:text-sm font-bold text-brand-orange hover:underline">
                    See all {notices.length} notices →
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {(tab === 'all' ? notices.slice(0, 2) : notices).map((n, idx) => (
                  <article
                    key={n.id || idx}
                    className={`rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs ${
                      n.urgent
                        ? 'bg-brand-orange text-white'
                        : 'bg-[#F8FAF8] border border-brand-green/20 border-l-4 border-l-brand-green'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${n.urgent ? 'bg-white/20 text-brand-gold' : 'bg-[#D6E7DC] text-brand-green'}`}>
                        {n.urgent ? <Bell size={14} /> : <Pin size={14} />}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          {n.urgent && <span className="rounded-full bg-brand-gold text-brand-ink px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">Important</span>}
                          <span className={`text-xs font-semibold ${n.urgent ? 'text-white/85' : 'text-brand-muted'}`}>{longDate(toDate(n.date))}</span>
                        </div>
                        <p className={`text-sm sm:text-base leading-relaxed [overflow-wrap:anywhere] ${n.urgent ? 'font-medium text-white' : 'text-brand-ink'}`}>
                          {n.text}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* B. STORIES (Zero Empty Gaps + Beautifully Structured Lead Card) */}
          {showNews && (
            <section aria-label="School news stories">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-orange block">Latest from St. Lucia</span>
                  <h2 className="disp text-2xl sm:text-3xl font-semibold text-brand-green">Stories & Highlights</h2>
                </div>
                {tab === 'all' && restNews.length > 2 && (
                  <button onClick={() => setTab('news')} className="text-xs sm:text-sm font-bold text-brand-orange hover:underline shrink-0">
                    All {allNews.length} stories →
                  </button>
                )}
              </div>

              {allNews.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-brand-green/25 bg-[#F8FAF8] py-14 text-center px-6">
                  <Newspaper className="mx-auto h-9 w-9 text-brand-green/60" />
                  <p className="mt-3 text-base text-brand-muted">No stories match your search right now.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Lead Story: Clean horizontal card with NO empty white void */}
                  {leadNews && (
                    <article className="group grid lg:grid-cols-12 rounded-3xl overflow-hidden bg-[#F8FAF8] border border-brand-green/20 shadow-md hover:shadow-xl transition-shadow">
                      <button
                        type="button"
                        onClick={() => setStory(leadNews)}
                        aria-label={`Read: ${leadNews.title}`}
                        className="lg:col-span-6 relative h-64 sm:h-80 lg:h-full lg:min-h-[320px] overflow-hidden bg-brand-darkGreen text-left focus:outline-none"
                      >
                        <Photo src={cdn(leadNews.image, 960)} alt={leadNews.imageAlt || leadNews.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      </button>
                      <div className="lg:col-span-6 p-6 sm:p-8 lg:p-9 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold uppercase tracking-wider mb-2">
                            <span className="rounded-full bg-brand-gold text-brand-ink px-3 py-0.5">{leadNews.featured ? 'Featured' : 'Latest'}</span>
                            {leadNews.category && <span className="text-brand-orange">{leadNews.category}</span>}
                            <span className="text-brand-muted font-medium">{longDate(leadNews.d)}</span>
                          </div>
                          <h3 className="disp sl-c3 mt-2 text-2xl sm:text-3xl font-semibold text-brand-green leading-snug">
                            <button type="button" onClick={() => setStory(leadNews)} className="text-left hover:text-brand-orange transition-colors focus:outline-none">
                              {leadNews.title}
                            </button>
                          </h3>
                          <p className="sl-c3 mt-3 text-sm sm:text-base text-brand-muted leading-relaxed">
                            {summaryOf(leadNews)}
                          </p>
                        </div>
                        <div className="mt-6 pt-4 border-t border-brand-green/10 flex items-center justify-between">
                          <button onClick={() => setStory(leadNews)} className="inline-flex items-center gap-2 rounded-full bg-brand-green hover:bg-brand-darkGreen px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors">
                            Read story <ArrowRight size={15} />
                          </button>
                          <span className="text-xs text-brand-muted font-semibold">St. Lucia News</span>
                        </div>
                      </div>
                    </article>
                  )}

                  {/* Rest of Stories: Responsive Zero-Gap Auto-Packing */}
                  {displayedRest.length > 0 && (
                    <div className={restGridClass}>
                      {displayedRest.map((n, i) => (
                        <article key={n.id || n.title + i} className="group flex flex-col overflow-hidden rounded-3xl bg-[#F8FAF8] border border-brand-green/20 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all">
                          <button
                            type="button"
                            onClick={() => setStory(n)}
                            aria-label={`Read: ${n.title}`}
                            className="relative aspect-[16/10] overflow-hidden bg-brand-darkGreen text-left focus:outline-none"
                          >
                            <Photo src={cdn(n.image, 750)} alt={n.imageAlt || n.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          </button>
                          <div className="flex flex-1 flex-col justify-between p-6">
                            <div>
                              <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                                {n.category && <span className="text-brand-orange">{n.category}</span>}
                                {n.category && <span className="text-stone-300">·</span>}
                                <span className="text-brand-muted font-medium">{shortDate(n.d)}</span>
                              </p>
                              <h3 className="disp sl-c2 mt-2 text-lg sm:text-xl font-semibold text-brand-green leading-snug">
                                <button type="button" onClick={() => setStory(n)} className="text-left hover:text-brand-orange transition-colors focus:outline-none">
                                  {n.title}
                                </button>
                              </h3>
                              <p className="sl-c3 mt-2 text-sm text-brand-muted leading-relaxed">{summaryOf(n)}</p>
                            </div>
                            <button onClick={() => setStory(n)} className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-bold text-brand-orange hover:gap-2.5 transition-all">
                              Read story <ArrowRight size={14} />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {tab === 'news' && restNews.length > storyLimit && (
                    <div className="pt-2 text-center">
                      <button onClick={() => setStoryLimit((l) => l + 6)} className="rounded-full border border-brand-green/25 bg-[#F8FAF8] px-7 py-3 text-sm font-bold text-brand-green hover:bg-brand-green hover:text-white transition-colors">
                        Load more stories
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* C. UPCOMING EVENTS (Self-Contained Full-Width Grid: Zero Gap) */}
          {showEvents && (
            <section aria-label="Upcoming events">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-orange block">Parents’ Schedule</span>
                  <h2 className="disp text-2xl sm:text-3xl font-semibold text-brand-green">Upcoming Events</h2>
                </div>
                {pastEvents.length > 0 && (
                  <button
                    role="switch"
                    aria-checked={showPast}
                    onClick={() => setShowPast((v) => !v)}
                    className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-brand-muted hover:text-brand-ink"
                  >
                    <span className={`relative h-5 w-9 rounded-full transition-colors ${showPast ? 'bg-brand-green' : 'bg-stone-300'}`}>
                      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${showPast ? 'left-[18px]' : 'left-0.5'}`} />
                    </span>
                    Show past events
                  </button>
                )}
              </div>

              {shownEvents.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-brand-green/25 bg-[#F8FAF8] py-12 text-center px-6 text-sm text-brand-muted">
                  No upcoming events scheduled right now. Check back soon.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {shownEvents.map((e, i) => {
                    const isOld = (e.e || e.s).getTime() < now;
                    return (
                      <article
                        key={e.id || e.title + i}
                        className={`rounded-2xl bg-[#F8FAF8] border border-brand-green/20 p-4 sm:p-5 flex items-start sm:items-center gap-4 shadow-xs hover:border-brand-orange transition-colors ${isOld ? 'opacity-60' : ''}`}
                      >
                        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#D6E7DC] text-brand-green">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-orange">{fmt(e.s, { month: 'short' })}</span>
                          <span className="disp text-2xl font-bold leading-none tabular-nums">{fmt(e.s, { day: 'numeric' })}</span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="disp text-base sm:text-lg font-semibold text-brand-ink leading-snug">{e.title}</h3>
                            {e.category && <span className="rounded-full bg-brand-peach px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-orange">{e.category}</span>}
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-muted">
                            <span className="flex items-center gap-1"><Clock size={12} className="text-brand-orange" /> {fmt(e.s, { weekday: 'short' })}, {timeRange(e.s, e.e)}</span>
                            {e.location && <span className="flex items-center gap-1"><MapPin size={12} className="text-brand-orange shrink-0" /> {e.location}</span>}
                          </p>
                          {e.description && <p className="mt-1.5 text-xs sm:text-sm text-brand-muted line-clamp-2">{e.description}</p>}
                        </div>

                        {!isOld && (
                          <button
                            onClick={() => downloadIcs(e, site.address, site.fullName)}
                            aria-label={`Add ${e.title} to calendar`}
                            title="Save to calendar"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white border border-brand-green/20 hover:bg-brand-orange text-brand-green hover:text-white transition-colors"
                          >
                            <CalendarPlus size={17} />
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* D. ACADEMIC YEAR & TERM CALENDAR (Full-Width Clean Container: Zero Column Mismatch) */}
          {showCalendar && (
            <section aria-label="Term calendar dates">
              <div className="mb-5">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-orange block">Academic Year Timeline</span>
                <h2 className="disp text-2xl sm:text-3xl font-semibold text-brand-green">Official Term Dates</h2>
              </div>

              <div className="rounded-3xl bg-[#F8FAF8] border border-brand-green/20 p-6 sm:p-8 shadow-sm">
                {calendar.length > 1 && (
                  <div className="pb-6 mb-6 border-b border-brand-green/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">Current Term Status</span>
                      <p className="disp text-xl sm:text-2xl font-bold text-brand-green">{termPct}% of term completed</p>
                    </div>
                    <div className="w-full sm:w-72">
                      <div className="h-3 w-full rounded-full bg-[#D6E7DC] overflow-hidden">
                        <div style={{ width: `${termPct}%` }} className="h-full rounded-full bg-brand-orange transition-all duration-700" />
                      </div>
                    </div>
                  </div>
                )}

                {calendar.length === 0 ? (
                  <p className="py-8 text-center text-sm text-brand-muted">No term dates added yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {calendar.map((c, idx) => {
                      const done = c.d.getTime() < now;
                      return (
                        <div
                          key={c.id || idx}
                          className={`rounded-2xl p-4 border transition-colors ${
                            done
                              ? 'bg-white/60 border-black/10 opacity-60'
                              : 'bg-white border-brand-green/20 hover:border-brand-orange shadow-xs'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs font-semibold text-brand-muted tabular-nums">
                              {fmt(c.d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${calStyle[c.type] || calStyle.holiday}`}>
                              {calLabel[c.type] || 'Date'}
                            </span>
                          </div>
                          <p className="disp text-base font-semibold text-brand-green leading-snug">{c.label}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

        </div>

        {/* 4. CLEAN CLOSING CTA WITH BOTH PHONE NUMBERS */}
        <section className="relative overflow-hidden bg-brand-green text-white mt-8">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <h2 className="disp text-2xl sm:text-4xl font-semibold leading-tight">Never miss an update from {site.fullName}</h2>
              <p className="mt-2 max-w-md text-sm sm:text-base text-emerald-50/90">Receive visitation reminders, term circulars, and school news directly on WhatsApp.</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a href={`https://wa.me/${site.waNumber}?text=${encodeURIComponent(`Hello, please add me to the ${site.fullName} updates.`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg transition-colors">
                <MessageCircle size={16} /> Join WhatsApp updates
              </a>
              <a href={`tel:${site.phoneTel}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-3.5 text-sm sm:text-base font-semibold transition-colors hover:bg-white/10">
                <Phone size={16} /> {site.phone}
              </a>
              {site.secondaryPhone && (
                <a href={`tel:${site.secondaryPhoneTel}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-3.5 text-sm sm:text-base font-semibold transition-colors hover:bg-white/10">
                  <Phone size={16} /> {site.secondaryPhone}
                </a>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* STORY READER MODAL */}
      <AnimatePresence>
        {story && (
          <motion.div role="dialog" aria-modal="true" aria-label={story.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStory(null)} className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:p-8">
            <motion.article initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.3, ease }} onClick={(e) => e.stopPropagation()} className="relative my-auto w-full max-w-3xl overflow-hidden rounded-3xl bg-[#F8FAF8] shadow-2xl">
              {story.image && <Photo src={cdn(story.image, 1200)} alt={story.imageAlt || story.title} className="h-56 w-full object-cover sm:h-80" />}
              <div className="p-6 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">{[story.category, longDate(story.d)].filter(Boolean).join('  ·  ')}</p>
                <h2 className="disp mt-3 text-2xl sm:text-4xl font-semibold leading-tight text-brand-green [overflow-wrap:anywhere]">{story.title}</h2>
                <div className="mt-5 space-y-4 text-base leading-relaxed text-[#3E5046]">
                  {(paras(story.body).length ? paras(story.body) : [summaryOf(story)]).map((p, i) => <p key={i} className="[overflow-wrap:anywhere]">{p}</p>)}
                </div>
                <a href={shareUrl(story)} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange px-6 py-3 text-sm font-bold text-white transition-colors">
                  <Share2 size={16} /> Share on WhatsApp
                </a>
              </div>
              <button aria-label="Close story" onClick={() => setStory(null)} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-green hover:bg-brand-orange hover:text-white shadow-xl transition-colors"><X size={20} /></button>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}