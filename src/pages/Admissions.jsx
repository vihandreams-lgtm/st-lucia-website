import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion, MotionConfig, useScroll, useTransform, useSpring, useReducedMotion, useMotionValue, useMotionTemplate
} from 'framer-motion';
import {
  Phone, MessageCircle, Mail, Check, ArrowRight, ChevronRight, Clock, FileText, Send, RotateCcw, ClipboardList, Landmark, CreditCard, Sparkles
} from 'lucide-react';
import { useSiteInfo, daysLabel } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { Eyebrow, Reveal, usePageMeta } from '../components/ui';

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ease = [0.22, 1, 0.36, 1];
const inView = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.8, delay: 0.1 * i, ease } });

const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.025em}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.95) 1.3px,transparent 1.3px);background-size:26px 26px;animation:sl-dots 5.5s linear infinite}
.sl-sheen{position:relative;overflow:hidden}
.sl-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.sl-sheen:hover::after{transform:translateX(120%)}
html{scroll-behavior:smooth}
@keyframes sl-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.sl-in{animation:sl-in .45s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){.sl-in,.sl-dots{animation:none}}
`;

const toMins = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
const fmt12 = (t) => { const h = +t.slice(0, 2); return `${h % 12 || 12}:${t.slice(3)} ${h < 12 ? 'am' : 'pm'}`; };
function kampalaNow() {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const g = (t) => p.find((x) => x.type === t).value;
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), mins: +g('hour') * 60 + +g('minute') };
}
function statusOf({ day, mins }, schedule) {
  const o = toMins(schedule.open), c = toMins(schedule.close);
  if (schedule.days.includes(day) && mins >= o && mins < c) return { open: true, text: `Open now, until ${fmt12(schedule.close)}` };
  if (schedule.days.includes(day) && mins < o) return { open: false, text: `Closed now, opens today at ${fmt12(schedule.open)}` };
  for (let i = 1; i <= 7; i++) { const d = (day + i) % 7; if (schedule.days.includes(d)) return { open: false, text: `Closed now, opens ${dayNames[d]} at ${fmt12(schedule.open)}` }; }
  return { open: false, text: 'Closed now' };
}

const parseLines = (t) => String(t || '').split('\n').map((s) => s.trim()).filter(Boolean);
const parseCsv = (t) => String(t || '').split(',').map((s) => s.trim()).filter(Boolean);
const normFees = (arr) => (Array.isArray(arr) ? arr : [])
  .filter((r) => r && String(r.label || '').trim())
  .map((r) => {
    const raw = r.amount === '' || r.amount === null || r.amount === undefined ? null : Number(String(r.amount).replace(/,/g, ''));
    return { label: String(r.label).trim(), amount: raw !== null && !isNaN(raw) && raw > 0 ? raw : null };
  });

function LiveEyebrow({ n, children }) {
  return (
    <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-brand-orange">
      <span className="tabular-nums flex h-6 w-6 items-center justify-center rounded-full bg-brand-peach text-brand-orange">{n}</span>
      <span className="h-px w-10 origin-left bg-brand-orange/50" />
      <span className="inline-flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75 animate-ping" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-orange" />
        </span>
        {children}
      </span>
    </div>
  );
}

function Seg({ options, value, onChange, id, dark }) {
  return (
    <div role="tablist" className={`inline-flex rounded-full p-1 ${dark ? 'bg-white/15' : 'bg-brand-green/10'}`}>
      {options.map(([key, label]) => (
        <button key={key} role="tab" aria-selected={value === key} onClick={() => onChange(key)} className="relative rounded-full px-5 py-2 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange">
          {value === key && <motion.span layoutId={id} transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className={`absolute inset-0 rounded-full ${dark ? 'bg-white text-brand-green' : 'bg-brand-green text-white'}`} />}
          <span className={`relative z-10 transition-colors ${value === key ? (dark ? 'text-brand-green' : 'text-white') : dark ? 'text-white' : 'text-brand-ink'}`}>{label}</span>
        </button>
      ))}
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-semibold text-brand-orange">{error}</span>}
    </label>
  );
}

export default function Admissions() {
  const site = useSiteInfo();
  const p = usePage('admissions', pageDefaults.admissions);
  usePageMeta(`Admissions | ${site.fullName}`, `How to apply, 2025 school fees structure, Centenary Bank info, and online application at ${site.fullName}.`);

  const PHONE = site.phoneTel, PHONE_LABEL = site.phone, WHATSAPP = site.waNumber, EMAIL = site.email;
  const schedule = site.hours;

  const steps = Array.isArray(p.steps) ? p.steps.filter((s) => s && s.title) : [];
  const reqTabs = [
    { key: 'nursery', title: p.nurseryTitle || 'Nursery & Lower Primary', items: parseLines(p.nurseryRequirements) },
    { key: 'primary', title: p.primaryTitle || 'Upper Primary', items: parseLines(p.primaryRequirements) },
  ].filter((t) => t.items.length > 0);

  const feeGroups = {
    day: normFees(p.dayFees),
    boarding: normFees(p.boardingFees),
  };
  const feeTabs = [
    feeGroups.day.length ? ['day', 'Day Section'] : null,
    feeGroups.boarding.length ? ['boarding', 'Boarding Section'] : null,
  ].filter(Boolean);

  const nurseryClasses = parseCsv(p.nurseryClasses);
  const primaryClasses = parseCsv(p.primaryClasses);
  const levels = [
    nurseryClasses.length ? ['Nursery & Lower Primary', nurseryClasses] : null,
    primaryClasses.length ? ['Upper Primary', primaryClasses] : null,
  ].filter(Boolean);

  const navItems = [
    steps.length ? ['steps', 'How to apply'] : null,
    reqTabs.length ? ['requirements', 'Requirements'] : null,
    feeTabs.length ? ['fees', '2025 Fees & Bank'] : null,
    ['contact', 'Contact & hours'],
    ['apply', 'Apply online'],
  ].filter(Boolean);

  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const mx = useMotionValue(380), my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(440px circle at ${mx}px ${my}px, rgba(251,191,36,0.18), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  const [now, setNow] = useState(kampalaNow());
  useEffect(() => { const t = setInterval(() => setNow(kampalaNow()), 30000); return () => clearInterval(t); }, []);
  const st = statusOf(now, schedule);

  const [spy, setSpy] = useState('steps');
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSpy(e.target.id)), { rootMargin: '-35% 0px -60% 0px' });
    navItems.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [steps.length, reqTabs.length, feeTabs.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  const [reqTab, setReqTab] = useState('nursery');
  const activeReq = reqTabs.find((t) => t.key === reqTab) || reqTabs[0];

  const [feeTab, setFeeTab] = useState('day');
  const activeFeeKey = feeGroups[feeTab]?.length ? feeTab : (feeTabs[0]?.[0] || 'day');
  const activeFees = feeGroups[activeFeeKey] || [];

  // Application form state
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [errs, setErrs] = useState({});
  const [f, setF] = useState({ parent: '', phone: '', email: '', child: '', dob: '', level: '', section: 'Day', prev: '', note: '' });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const validate = (s) => {
    const e = {};
    if (s === 0) { if (!f.parent.trim()) e.parent = 'Please enter your name'; if (f.phone.replace(/\D/g, '').length < 9) e.phone = 'Please enter a valid phone number'; }
    if (s === 1) { if (!f.child.trim()) e.child = 'Please enter the child’s name'; if (!f.level) e.level = 'Please choose a class'; }
    setErrs(e); return !Object.keys(e).length;
  };
  const nextStep = () => validate(step) && setStep((s) => s + 1);
  const message = `Hello ${site.fullName}, I would like to apply for admission.\n\nParent or guardian: ${f.parent}\nPhone: ${f.phone}\nEmail: ${f.email || '-'}\n\nChild: ${f.child}\nDate of birth: ${f.dob || '-'}\nClass applying for: ${f.level}\nSection: ${f.section}\nPrevious school: ${f.prev || '-'}\nMessage: ${f.note || '-'}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  const mailLink = `mailto:${EMAIL}?subject=${encodeURIComponent('Admission application: ' + f.child)}&body=${encodeURIComponent(message)}`;
  const markSent = () => setSent(true);
  const formRef = useRef(null);
  const firstRun = useRef(true);
  useEffect(() => { if (firstRun.current) { firstRun.current = false; return; } formRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); }, [step]);
  const reset = () => { setF({ parent: '', phone: '', email: '', child: '', dob: '', level: '', section: 'Day', prev: '', note: '' }); setStep(0); setSent(false); };

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />
      <div className="sl bg-brand-cream text-brand-ink overflow-x-clip">

        {/* HERO */}
        <section onMouseMove={onMove} className="relative bg-brand-green text-white pt-32 lg:pt-36 pb-16 lg:pb-24 overflow-hidden">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <motion.div style={{ background: spot }} className="pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="absolute -right-24 top-10 w-80 h-80 rounded-full bg-brand-orange/20 blur-3xl" aria-hidden="true" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-end">
            <div className="lg:col-span-7">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-emerald-100">
                <Link to="/" className="hover:text-brand-gold transition-colors">Home</Link>
                <ChevronRight size={14} />
                <span className="text-brand-gold font-semibold">Admissions</span>
              </nav>
              <h1 className="disp mt-6 text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.06]">
                <Reveal>Admissions & Fees at</Reveal>
                <Reveal delay={0.1}><span className="text-brand-gold italic">{site.schoolName}</span></Reveal>
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease }} className="mt-6 text-lg text-emerald-50/95 leading-relaxed max-w-xl">
                {p.heroText}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease }} className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => go('apply')} className="sl-sheen inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 text-base font-bold shadow-lg transition-all hover:-translate-y-0.5">
                  Apply online <ArrowRight size={17} />
                </button>
                <a href={`tel:${PHONE}`} className="inline-flex items-center gap-2 border border-white/40 hover:bg-white/10 text-white px-6 py-3.5 text-base font-semibold transition-colors">
                  <Phone size={17} /> Call {PHONE_LABEL}
                </a>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.45, ease }} className="lg:col-span-5 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-md p-6">
              <p className="inline-flex items-center gap-2 rounded-full bg-brand-gold text-brand-ink px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em]">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75 animate-ping" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-orange" /></span>
                Registration is open
              </p>
              <p className="disp mt-4 text-2xl font-semibold leading-snug">{st.open ? 'We are open right now.' : 'We are closed right now.'}</p>
              <p className="mt-1 text-sm text-emerald-100">{st.text}</p>
              <div className="mt-5 flex items-start gap-3 border-t border-white/20 pt-4 text-sm">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                <span><b className="block text-[11px] font-bold uppercase tracking-widest text-emerald-100">Office hours</b>{daysLabel(schedule.days)}, {fmt12(schedule.open)} to {fmt12(schedule.close)}</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* STICKY QUICK GUIDE */}
        <div className="sticky top-[var(--nav-h,84px)] z-40 border-b border-brand-green/10 bg-brand-cream/95 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navItems.map(([id, label]) => (
              <button key={id} onClick={() => go(id)} aria-current={spy === id ? 'true' : undefined} className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors focus:outline-none ${spy === id ? 'text-white' : 'text-brand-ink hover:text-brand-green'}`}>
                {spy === id && <motion.span layoutId="adspy" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className="absolute inset-0 rounded-full bg-brand-green" />}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 01 STEPS WITH ANIMATED ARROWS */}
        {steps.length > 0 && (
          <section id="steps" className="scroll-mt-36 py-16 lg:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <LiveEyebrow n="01">How to apply</LiveEyebrow>
              <h2 className="disp mt-3 text-3xl md:text-5xl font-semibold text-brand-green leading-tight">Simple steps to join {site.schoolName}</h2>
              <div className="mt-12 grid md:grid-cols-5 gap-6">
                {steps.map((s, i) => (
                  <motion.div key={`${s.title}-${i}`} {...inView(i)} className="relative rounded-3xl bg-white border border-brand-green/15 p-6 shadow-sm flex flex-col justify-between group hover:border-brand-orange transition-all">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="disp flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-orange text-white text-lg font-bold shadow-md">
                          0{i + 1}
                        </span>
                        {i < steps.length - 1 && (
                          <motion.span animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }} className="text-brand-orange hidden md:block">
                            <ArrowRight size={20} />
                          </motion.span>
                        )}
                      </div>
                      <h3 className="disp mt-5 text-xl font-semibold text-brand-green">{s.title}</h3>
                      <p className="mt-2 text-sm text-[#4A5D52] leading-relaxed">{s.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 02 REQUIREMENTS (Warm Apricot Cream - Zero Whiteness!) */}
        {activeReq && (
          <section id="requirements" className="scroll-mt-36 bg-brand-peach py-16 lg:py-24 border-y border-brand-green/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-5">
                <LiveEyebrow n="02">What to bring</LiveEyebrow>
                <h2 className="disp mt-3 text-3xl md:text-4xl font-semibold text-brand-green leading-tight">Application & material requirements</h2>
                <p className="mt-4 text-base text-[#4A5D52] leading-relaxed">Admission / interview fee is **UGX 22,000**. Choose your section to review exercise books, uniforms, and items.</p>
                {reqTabs.length > 1 && (
                  <div className="mt-7"><Seg id="req" value={activeReq.key} onChange={setReqTab} options={reqTabs.map((t) => [t.key, t.title])} /></div>
                )}
              </div>
              <div className="lg:col-span-7">
                <ul key={activeReq.key} className="sl-in divide-y divide-brand-green/10 rounded-3xl bg-brand-cream border border-brand-green/15 p-6 sm:p-8 shadow-md">
                  {activeReq.items.map((r, i) => (
                    <li key={r} className="flex items-start gap-4 py-3.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white mt-0.5"><Check size={14} strokeWidth={3} /></span>
                      <span className="text-base text-brand-ink leading-relaxed">{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* 03 2025 FEES & BANK DETAILS */}
        {feeTabs.length > 0 && (
          <section id="fees" className="scroll-mt-36 bg-white py-16 lg:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <LiveEyebrow n="03">2025 Fees Structure</LiveEyebrow>
              <div className="mt-3 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <h2 className="disp text-3xl md:text-5xl font-semibold text-brand-green leading-tight max-w-xl">School fees & banking details</h2>
                {feeTabs.length > 1 && <Seg id="fee" value={activeFeeKey} onChange={setFeeTab} options={feeTabs} />}
              </div>

              <div className="mt-10 overflow-hidden rounded-3xl bg-brand-cream border border-brand-green/15 shadow-xl">
                <ul key={activeFeeKey} className="sl-in divide-y divide-brand-green/10">
                  {activeFees.map((r, i) => (
                    <li key={`${r.label}-${i}`} className="flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:justify-between md:px-8 hover:bg-brand-mint/40 transition-colors">
                      <span className="disp text-lg sm:text-xl font-semibold text-brand-ink">{r.label}</span>
                      {r.amount == null
                        ? <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello, please share the ' + activeFeeKey + ' fees for ' + r.label)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-bold text-brand-orange hover:underline">Ask admissions <ArrowRight size={15} /></a>
                        : <span className="disp text-xl sm:text-2xl font-bold text-brand-orange">UGX {r.amount.toLocaleString()}</span>}
                    </li>
                  ))}
                </ul>
              </div>

              {p.feeNote && <p className="mt-4 text-sm text-[#4A5D52] leading-relaxed">{p.feeNote}</p>}

              {/* Bank Deposit Cards */}
              <div className="mt-12 grid md:grid-cols-2 gap-6">
                <div className="rounded-3xl bg-brand-green text-white p-7 sm:p-8 shadow-lg relative overflow-hidden flex flex-col justify-between">
                  <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />
                  <div className="relative">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold text-brand-ink px-3 py-1 text-xs font-bold uppercase tracking-wider">
                      <Landmark size={14} /> Tuition Deposits
                    </span>
                    <h3 className="disp mt-4 text-2xl font-semibold text-white">Centenary Bank – Mityana Branch</h3>
                    <ul className="mt-5 space-y-2 text-sm sm:text-base text-emerald-50">
                      <li><b>Account Name:</b> ST. LUCIA LEARNING CENTRE</li>
                      <li><b>Account Number:</b> <span className="text-brand-gold font-mono font-bold text-lg">9020392019</span></li>
                      <li><b>Branch:</b> Mityana Branch</li>
                    </ul>
                  </div>
                </div>

                <div className="rounded-3xl bg-brand-cream border border-brand-green/20 p-7 sm:p-8 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-peach text-brand-orange px-3 py-1 text-xs font-bold uppercase tracking-wider">
                      <CreditCard size={14} /> Policy & Requirements Package
                    </span>
                    <h3 className="disp mt-4 text-2xl font-semibold text-brand-green">Opportunity Bank & School Pay</h3>
                    <ul className="mt-5 space-y-2 text-sm sm:text-base text-brand-ink">
                      <li><b>Opportunity Bank A/C:</b> <span className="text-brand-orange font-mono font-bold text-lg">1203320081116</span></li>
                      <li><b>Policy Package Fee:</b> UGX 50,000 (Day) / UGX 105,000 (Boarders)</li>
                      <li><b>School Pay Code:</b> Available at school office / bank slip.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 04 CONTACT AND HOURS */}
        <section id="contact" className="scroll-mt-36 py-16 lg:py-24 bg-brand-peach border-y border-brand-green/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <LiveEyebrow n="04">Contact and hours</LiveEyebrow>
            <h2 className="disp mt-3 text-3xl md:text-5xl font-semibold text-brand-green leading-tight">Talk to our admissions team</h2>
            <div className="mt-12 grid gap-6 lg:grid-cols-12">
              <div className="grid gap-6 lg:col-span-5">
                <motion.a {...inView()} href={`tel:${PHONE}`} className="group relative overflow-hidden rounded-3xl bg-brand-green p-7 text-white shadow-xl">
                  <Phone className="h-6 w-6 text-brand-gold" />
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-100">Admissions hotline</p>
                  <p className="disp mt-1 text-3xl font-semibold text-white">{PHONE_LABEL}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold group-hover:gap-3 transition-all text-brand-gold">Call now <ArrowRight size={16} /></span>
                </motion.a>
                <motion.a {...inView(1)} href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="group rounded-3xl border border-brand-green/20 bg-brand-cream p-7 hover:shadow-xl transition-shadow">
                  <MessageCircle className="h-6 w-6 text-[#25D366]" />
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#4A5D52]">WhatsApp admissions</p>
                  <p className="disp mt-1 text-3xl font-semibold text-brand-green">Chat instantly</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-orange group-hover:gap-3 transition-all">Open WhatsApp <ArrowRight size={16} /></span>
                </motion.a>
              </div>
              <motion.div {...inView(1)} className="rounded-3xl border border-brand-green/15 bg-white p-7 lg:col-span-7 flex flex-col justify-between shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="disp text-2xl font-semibold text-brand-green">Registration hours</h3>
                  <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold ${st.open ? 'bg-green-100 text-green-800' : 'bg-brand-peach text-brand-orange'}`}>
                    <span className={`h-2 w-2 rounded-full ${st.open ? 'bg-green-600 animate-pulse' : 'bg-brand-orange'}`} />{st.open ? 'Open now' : 'Closed now'}
                  </span>
                </div>
                <ul className="mt-5 divide-y divide-brand-green/10">
                  {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                    const on = schedule.days.includes(d); const today = now.day === d;
                    return (
                      <li key={d} className={`flex items-center justify-between px-3.5 py-3 text-sm sm:text-base rounded-xl ${today ? 'bg-brand-cream font-bold text-brand-green shadow-xs' : 'text-[#4A5D52]'}`}>
                        <span>{dayNames[d]}{today && <span className="ml-2 rounded-full bg-brand-orange px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Today</span>}</span>
                        <span className={on ? '' : 'text-stone-400'}>{on ? `${fmt12(schedule.open)} to ${fmt12(schedule.close)}` : 'Closed'}</span>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 05 APPLY ONLINE */}
        <section id="apply" className="scroll-mt-36 relative bg-brand-green text-white py-16 lg:py-28 overflow-hidden">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              <LiveEyebrow n="05">Apply online</LiveEyebrow>
              <h2 className="disp mt-3 text-3xl md:text-5xl font-semibold leading-tight">Start your application in three minutes</h2>
              <p className="mt-4 text-base leading-relaxed text-emerald-50/90">Tell us about your child. When you press send, your details open instantly in WhatsApp or email, ready for our admissions desk.</p>
              <ul className="mt-8 space-y-4 text-sm sm:text-base">
                {[[ClipboardList, 'Three simple steps'], [Send, 'Sent straight to admissions'], [FileText, 'We reply with interview details']].map(([Icon, t]) => (
                  <li key={t} className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15"><Icon size={18} className="text-brand-gold" /></span>{t}</li>
                ))}
              </ul>
            </div>

            <motion.div ref={formRef} {...inView(1)} className="scroll-mt-40 lg:col-span-7 rounded-3xl bg-white p-7 text-brand-ink shadow-2xl sm:p-9">
              {sent ? (
                <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-green text-white"><Check size={30} strokeWidth={3} /></span>
                  <h3 className="disp mt-5 text-2xl font-semibold text-brand-green">Thank you, {f.parent.split(' ')[0]}</h3>
                  <p className="mx-auto mt-2 max-w-sm text-base text-[#4A5D52]">Your application for {f.child} is ready to send. If WhatsApp or email did not open automatically, use the buttons below or call {PHONE_LABEL}.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white hover:bg-[#1EBE5D] transition-colors"><MessageCircle size={16} /> Open WhatsApp</a>
                    <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold hover:bg-stone-50 transition-colors"><RotateCcw size={15} /> New application</button>
                  </div>
                </motion.div>
              ) : (
                <>
                  <ol className="mb-8 flex items-center gap-3" aria-label="Form progress">
                    {['Parent', 'Child', 'Review'].map((t, i) => (
                      <li key={t} className="flex flex-1 items-center gap-3 last:flex-none">
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors ${i <= step ? 'bg-brand-orange text-white' : 'bg-stone-100 text-stone-400'}`}>{i < step ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
                        <span className={`hidden text-sm font-semibold sm:block ${i === step ? 'text-brand-green' : 'text-stone-400'}`}>{t}</span>
                        {i < 2 && <span className="h-px flex-1 bg-stone-200"><motion.span initial={false} animate={{ scaleX: i < step ? 1 : 0 }} transition={{ duration: 0.4 }} className="block h-full origin-left bg-brand-orange" /></span>}
                      </li>
                    ))}
                  </ol>

                  <div key={step} className="sl-in min-h-[340px] space-y-4">
                    {step === 0 && (<>
                      <h3 className="disp text-2xl font-semibold text-brand-green">1. Parent or Guardian Details</h3>
                      <Field label="Full name" error={errs.parent}><input className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base outline-none focus:border-brand-orange focus:bg-white" value={f.parent} onChange={set('parent')} autoComplete="name" /></Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Phone number" error={errs.phone}><input className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base outline-none focus:border-brand-orange focus:bg-white" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" /></Field>
                        <Field label="Email address (optional)"><input className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base outline-none focus:border-brand-orange focus:bg-white" type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
                      </div>
                    </>)}

                    {step === 1 && (<>
                      <h3 className="disp text-2xl font-semibold text-brand-green">2. Pupil Details</h3>
                      <Field label="Child’s full name" error={errs.child}><input className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base outline-none focus:border-brand-orange focus:bg-white" value={f.child} onChange={set('child')} /></Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Date of birth"><input className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base outline-none focus:border-brand-orange focus:bg-white" type="date" value={f.dob} onChange={set('dob')} /></Field>
                        <Field label="Class applying for" error={errs.level}>
                          <select className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base outline-none focus:border-brand-orange focus:bg-white" value={f.level} onChange={set('level')}>
                            <option value="">Choose a class</option>
                            {levels.map(([g, items]) => <optgroup key={g} label={g}>{items.map((x) => <option key={x}>{x}</option>)}</optgroup>)}
                          </select>
                        </Field>
                      </div>
                      <div>
                        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">Section</span>
                        <Seg id="sec" value={f.section} onChange={(v) => setF((s) => ({ ...s, section: v }))} options={[['Day', 'Day Scholar'], ['Boarding', 'Boarding Section']]} />
                      </div>
                      <Field label="Previous school (optional)"><input className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base outline-none focus:border-brand-orange focus:bg-white" value={f.prev} onChange={set('prev')} /></Field>
                    </>)}

                    {step === 2 && (<>
                      <h3 className="disp text-2xl font-semibold text-brand-green">3. Review & Send</h3>
                      <dl className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-stone-50 text-sm sm:text-base">
                        {[['Parent or guardian', f.parent], ['Phone', f.phone], ['Email', f.email || '-'], ['Child', f.child], ['Date of birth', f.dob || '-'], ['Class', f.level], ['Section', f.section], ['Previous school', f.prev || '-']].map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-4 px-5 py-3"><dt className="text-[#4A5D52]">{k}</dt><dd className="text-right font-semibold text-brand-ink">{v}</dd></div>
                        ))}
                      </dl>
                      <Field label="Additional notes / questions (optional)"><textarea rows={3} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base outline-none focus:border-brand-orange focus:bg-white" value={f.note} onChange={set('note')} /></Field>
                    </>)}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    {step > 0 ? <button onClick={() => setStep((s) => s - 1)} className="rounded-full px-6 py-3 text-sm font-semibold hover:bg-stone-100 transition-colors">Back</button> : <span />}
                    {step < 2 ? (
                      <button onClick={nextStep} className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange px-8 py-3.5 text-base font-bold text-white shadow-lg transition-all hover:-translate-y-0.5">Continue <ArrowRight size={17} /></button>
                    ) : (
                      <div className="flex flex-wrap gap-3">
                        <a href={mailLink} onClick={markSent} className="inline-flex items-center gap-2 rounded-full border border-stone-300 px-6 py-3.5 text-sm font-semibold hover:bg-stone-50 transition-colors"><Mail size={16} /> Email</a>
                        <a href={waLink} target="_blank" rel="noreferrer" onClick={markSent} className="sl-sheen inline-flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 text-base font-bold text-white shadow-lg transition-all hover:-translate-y-0.5"><MessageCircle size={17} /> Send on WhatsApp</a>
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </section>

      </div>
    </MotionConfig>
  );
}