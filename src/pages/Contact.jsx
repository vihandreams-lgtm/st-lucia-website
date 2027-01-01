import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig, useScroll, useSpring, useReducedMotion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { Phone, MessageCircle, Mail, MapPin, Inbox, Clock, Copy, Check, Plus, ArrowRight, ChevronRight, Send, RotateCcw, Navigation, User } from 'lucide-react';
import { useSiteInfo, daysLabel } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { cdn } from '../lib/cloudinary';
import { Eyebrow, Reveal, Tilt, Wave, usePageMeta } from '../components/ui';

const ease = [0.22, 1, 0.36, 1];
const inView = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.8, delay: 0.08 * (i % 6), ease } });
const inputCls = 'w-full rounded-xl border border-brand-green/15 bg-white px-4 py-3 text-base outline-none transition focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/15';
const css = `
.sl{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes sl-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.sl-in{animation:sl-in .45s cubic-bezier(.22,1,.36,1) both}
@keyframes sl-ring{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.9);opacity:0}}
.sl-ring{animation:sl-ring 2.2s ease-out infinite}
@keyframes sl-dots{from{background-position:0 0}to{background-position:52px 52px}}
.sl-dots{background-image:radial-gradient(rgba(255,255,255,.95) 1.3px,transparent 1.3px);background-size:26px 26px;animation:sl-dots 5.5s linear infinite}
.sl-sheen{position:relative;overflow:hidden}
.sl-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.sl-sheen:hover::after{transform:translateX(120%)}
@media (prefers-reduced-motion:reduce){.sl-in,.sl-ring,.sl-dots{animation:none}}
html{scroll-behavior:smooth}
`;

function TikTokIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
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

async function saveMessage(data) {
  try {
    const [mod, fs] = await Promise.all([import('../firebase'), import('firebase/firestore')]);
    if (mod.db) await fs.addDoc(fs.collection(mod.db, 'messages'), { ...data, createdAt: fs.serverTimestamp(), read: false });
  } catch (err) { console.info('[contact] message not saved to Firebase:', err.message); }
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
function Faq({ i, q, a, open, onToggle }) {
  return (
    <div className="border-b border-brand-green/15">
      <h3>
        <button id={`faq-${i}`} aria-expanded={open} aria-controls={`faq-panel-${i}`} onClick={onToggle} className="group flex w-full items-center justify-between gap-4 py-5 text-left focus:outline-none">
          <span className="disp text-lg font-semibold transition-colors text-brand-ink group-hover:text-brand-green md:text-xl">{q}</span>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${open ? 'rotate-45 border-brand-orange bg-brand-orange text-white' : 'border-brand-green/20 bg-white text-brand-green'}`}><Plus size={18} /></span>
        </button>
      </h3>
      <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-${i}`} className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden"><p className="max-w-2xl pb-5 pr-12 text-base leading-relaxed text-[#4A5D52]">{a}</p></div>
      </div>
    </div>
  );
}

export default function Contact() {
  const site = useSiteInfo();
  const p = usePage('contact', pageDefaults.contact);
  usePageMeta(`Contact Us | ${site.fullName}`, `Call, WhatsApp, email or visit ${site.fullName} in Wabigalo, Mityana. ${site.poBox}.`);

  const PHONE = site.phoneTel, PHONE_LABEL = site.phone, WHATSAPP = site.waNumber, EMAIL = site.email;
  const ADDRESS = site.address, POBOX = site.poBox, MAP_QUERY = site.mapQuery;
  const schedule = site.hours;

  const parsedTopics = String(p.topics || '').split(',').map((s) => s.trim()).filter(Boolean);
  const topics = parsedTopics.length ? parsedTopics : ['General question'];
  const faqs = (Array.isArray(p.faqs) ? p.faqs : []).filter((x) => x && x.q && x.a);

  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const mx = useMotionValue(380), my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(251,191,36,0.18), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  const [now, setNow] = useState(kampalaNow());
  useEffect(() => { const t = setInterval(() => setNow(kampalaNow()), 30000); return () => clearInterval(t); }, []);
  const st = statusOf(now, schedule);

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  const [toast, setToast] = useState('');
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t); }, [toast]);
  const copy = async (text, label) => { try { await navigator.clipboard.writeText(text); setToast(`${label} copied`); } catch { setToast('Press and hold to copy'); } };

  const [f, setF] = useState({ name: '', phone: '', email: '', topic: topics[0], message: '' });
  const [errs, setErrs] = useState({});
  const [sent, setSent] = useState(false);
  const activeTopic = topics.includes(f.topic) ? f.topic : topics[0];
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const text = `Hello ${site.fullName} (Wabigalo, Mityana),\n\nTopic: ${activeTopic}\nName: ${f.name}\nPhone: ${f.phone || '-'}\nEmail: ${f.email || '-'}\n\n${f.message}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const mailLink = `mailto:${EMAIL}?subject=${encodeURIComponent(`${activeTopic}: message from ${f.name}`)}&body=${encodeURIComponent(text)}`;
  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Please tell us your name';
    if (f.phone.replace(/\D/g, '').length < 9 && !/.+@.+\..+/.test(f.email)) e.phone = 'Please add a phone number or an email so we can reply';
    if (f.message.trim().length < 5) e.message = 'Please write your message';
    setErrs(e); return !Object.keys(e).length;
  };
  const onSend = (ev) => { if (!validate()) { ev.preventDefault(); return; } saveMessage({ name: f.name, phone: f.phone, email: f.email, topic: activeTopic, message: f.message }); setSent(true); };
  const reset = () => { setF({ name: '', phone: '', email: '', topic: topics[0], message: '' }); setErrs({}); setSent(false); };

  const [open, setOpen] = useState(0);

  const tiles = [
    { id: 'call', icon: Phone, label: 'Call us', value: PHONE_LABEL, action: 'Call now', href: `tel:${PHONE}`, copy: [PHONE_LABEL, 'Phone number'], style: 'bg-gradient-to-br from-brand-green to-brand-darkGreen', sub: site.secondaryPhone ? `Also: ${site.secondaryPhone}` : `Director ${site.directorName}` },
    { id: 'wa', icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', action: 'Open WhatsApp', href: `https://wa.me/${WHATSAPP}`, ext: true, style: 'bg-gradient-to-br from-[#1FAF5B] to-[#0E7C3F]', sub: 'Quick questions & tours' },
    { id: 'mail', icon: Mail, label: 'Email', small: true, value: <><span className="block">{site.email.split('@')[0]}</span><span className="block">@{site.email.split('@').slice(1).join('@')}</span></>, action: 'Write an email', href: `mailto:${EMAIL}`, copy: [EMAIL, 'Email address'], style: 'bg-gradient-to-br from-brand-orange to-brand-darkOrange', sub: 'For official inquiries' },
    { id: 'visit', icon: MapPin, label: 'Visit', value: 'Wabigalo, Mityana', action: 'Get directions', href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`, ext: true, copy: [ADDRESS, 'Address'], style: 'bg-gradient-to-br from-[#0F766E] to-[#115E59]', sub: 'Magala ‘A’ Cell, Ttamu Div.' },
  ];

  const heroBg = p.heroPhoto || pageDefaults.contact.heroPhoto;

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-brand-orange z-[60]" aria-hidden="true" />
      <div className="sl bg-brand-cream text-brand-ink overflow-x-clip">

        {/* HERO (Desktop full-bleed background photo + Mobile uncropped 16:9 wide banner) */}
        <section onMouseMove={onMove} className="relative overflow-hidden bg-brand-darkGreen pb-16 md:pb-24 pt-[var(--nav-h,88px)] md:pt-44 lg:pt-48 text-white">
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
            style={{ background: 'linear-gradient(105deg, rgba(11, 46, 29, 0.90) 0%, rgba(16, 79, 49, 0.78) 55%, rgba(16, 79, 49, 0.48) 100%)' }}
            className="hidden md:block absolute inset-0"
            aria-hidden="true"
          />
          <motion.div style={{ background: spot }} className="hidden md:block pointer-events-none absolute inset-0" aria-hidden="true" />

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

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8 pt-6 md:pt-0">
            <div className="lg:col-span-7">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-emerald-100">
                <Link to="/" className="transition-colors hover:text-brand-gold">Home</Link><ChevronRight size={14} /><span className="text-brand-gold font-semibold">Contact</span>
              </nav>
              <h1 className="disp mt-5 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-[3.4rem]">
                <Reveal>Get in touch with</Reveal>
                <Reveal delay={0.1}><span className="italic text-brand-gold">{site.schoolName}</span></Reveal>
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease }} className="mt-5 max-w-lg text-base leading-relaxed text-emerald-50/95 lg:text-lg">
                {p.heroText}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease }} className="mt-8 flex flex-wrap gap-3">
                <a href={`tel:${PHONE}`} className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-7 py-3.5 text-sm sm:text-base font-bold shadow-lg transition-colors"><Phone size={16} /> Call {PHONE_LABEL}</a>
                <button onClick={() => go('message')} className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/10 hover:bg-white/20 backdrop-blur-xs px-6 py-3.5 text-sm sm:text-base font-semibold transition-colors">Send a message <ArrowRight size={16} /></button>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease }} className="lg:col-span-5 rounded-3xl border border-white/25 bg-[#0B2E1D]/70 p-6 backdrop-blur-md shadow-xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-brand-ink">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-orange opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-orange" /></span>
                School office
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
        <div className="bg-brand-peach leading-none"><Wave flip /></div>

        {/* 01 REACH US + TIKTOK SOCIAL SPOTLIGHT */}
        <section id="reach" className="scroll-mt-28 bg-brand-peach pb-16 pt-10 lg:pb-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Eyebrow n="01">Reach us</Eyebrow>
            <h2 className="disp mt-4 max-w-xl text-3xl font-semibold leading-tight text-brand-green md:text-4xl">Choose the way that suits you</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {tiles.map((t, i) => {
                const Icon = t.icon;
                return (
                  <motion.div key={t.id} {...inView(i)}>
                    <Tilt className="h-full">
                      <div className={`group relative flex h-full min-h-[230px] flex-col overflow-hidden rounded-3xl p-6 text-white shadow-xl ${t.style}`}>
                        <a href={t.href} {...(t.ext ? { target: '_blank', rel: 'noreferrer' } : {})} aria-label={`${t.label}: ${t.action}`} className="absolute inset-0 z-10 rounded-3xl focus:outline-none" />
                        <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                          {t.id === 'call' && <span className="sl-ring absolute inset-0 rounded-full border-2 border-white/70" />}
                          <Icon size={22} className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                        </span>
                        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.2em] opacity-80">{t.label}</p>
                        <p className={`disp mt-1 font-semibold leading-snug ${t.small ? 'text-lg' : 'text-xl'}`}>{t.value}</p>
                        <p className="mt-1 text-sm opacity-85">{t.sub}</p>
                        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold transition-all group-hover:gap-3">{t.action} <ArrowRight size={16} /></span>
                        {t.copy && <button type="button" onClick={() => copy(...t.copy)} aria-label={`Copy ${t.copy[1].toLowerCase()}`} title="Copy" className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/35"><Copy size={15} /></button>}
                      </div>
                    </Tilt>
                  </motion.div>
                );
              })}
            </div>

            {site.tiktokUrl && (
              <motion.div {...inView(2)} className="mt-6 rounded-3xl bg-[#142119] text-white p-6 sm:p-7 shadow-xl border border-brand-green/30 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-orange text-white shadow-md">
                    <TikTokIcon className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold block">Official TikTok</span>
                    <h3 className="disp text-xl sm:text-2xl font-semibold text-white truncate">{site.tiktokHandle}</h3>
                    <p className="text-sm text-emerald-100/85">Watch classroom life, MDD, sports & campus moments on TikTok.</p>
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
        <div className="bg-brand-peach leading-none"><Wave /></div>

        {/* 02 MESSAGE */}
        <section id="message" className="relative scroll-mt-28 overflow-hidden bg-brand-green pb-16 pt-6 text-white lg:pb-24">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
            <div className="lg:col-span-5">
              <Eyebrow n="02" light>Send a message</Eyebrow>
              <h2 className="disp mt-4 text-3xl font-semibold leading-tight md:text-4xl">Tell us how we can help</h2>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-emerald-50">Pick a topic, write your message, and send. It saves straight to our office inbox and opens WhatsApp or email for quick reply.</p>
              <div className="mt-8 rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="disp text-lg font-semibold">Office hours</h3>
                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold ${st.open ? 'bg-green-100 text-green-800' : 'bg-white/20 text-white'}`}><span className={`h-2 w-2 rounded-full ${st.open ? 'animate-pulse bg-green-600' : 'bg-brand-gold'}`} />{st.open ? 'Open now' : 'Closed now'}</span>
                </div>
                <ul className="mt-3 divide-y divide-white/15 text-sm">
                  {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                    const on = schedule.days.includes(d), today = now.day === d;
                    return (
                      <li key={d} className={`flex items-center justify-between rounded-lg px-2.5 py-2 ${today ? 'bg-white font-bold text-brand-green' : ''}`}>
                        <span>{dayNames[d]}{today && <span className="ml-2 rounded-full bg-brand-orange px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Today</span>}</span>
                        <span className={on || today ? '' : 'text-emerald-100/70'}>{on ? `${fmt12(schedule.open)} to ${fmt12(schedule.close)}` : 'Closed'}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <motion.div {...inView(1)} className="lg:col-span-7 rounded-3xl bg-brand-cream p-6 text-brand-ink shadow-2xl sm:p-9">
              {sent ? (
                <div className="sl-in py-8 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-green text-white"><Check size={30} strokeWidth={3} /></span>
                  <h3 className="disp mt-5 text-2xl font-semibold text-brand-green">Thank you, {f.name.split(' ')[0]}</h3>
                  <p className="mx-auto mt-2 max-w-sm text-base text-[#4A5D52]">Your message has been sent. You can also call us directly on {PHONE_LABEL} or {site.secondaryPhone}.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white hover:bg-[#1EBE5D] transition-colors"><MessageCircle size={16} /> Send again on WhatsApp</a>
                    <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-brand-green/25 bg-white px-5 py-3 text-sm font-semibold hover:bg-brand-mint transition-colors"><RotateCcw size={15} /> New message</button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="disp text-xl font-semibold text-brand-green">What is it about?</h3>
                  <div role="radiogroup" aria-label="Topic" className="mt-3 flex flex-wrap gap-2">
                    {topics.map((t) => (
                      <button key={t} role="radio" aria-checked={activeTopic === t} onClick={() => setF((s) => ({ ...s, topic: t }))} className={`rounded-full border px-4 py-2 text-sm font-bold transition-all ${activeTopic === t ? 'border-brand-orange bg-brand-orange text-white shadow-md' : 'border-brand-green/20 bg-white hover:border-brand-green text-brand-ink'}`}>{t}</button>
                    ))}
                  </div>
                  <div className="mt-6 space-y-4">
                    <Field label="Your name" error={errs.name}><input className={inputCls} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Phone number" error={errs.phone}><input className={inputCls} type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" /></Field>
                      <Field label="Email (optional)"><input className={inputCls} type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
                    </div>
                    <Field label="Your message" error={errs.message}><textarea rows={4} className={inputCls} value={f.message} onChange={set('message')} /></Field>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                    <a href={mailLink} onClick={onSend} className="inline-flex items-center gap-2 rounded-full border border-brand-green/25 bg-white px-5 py-3 text-sm font-semibold hover:bg-brand-mint transition-colors"><Mail size={16} /> Send by email</a>
                    <a href={waLink} target="_blank" rel="noreferrer" onClick={onSend} className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange px-6 py-3 text-sm sm:text-base font-bold text-white shadow-lg transition-colors"><Send size={16} /> Send on WhatsApp</a>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </section>
        <div className="bg-[#D8EDE0] leading-none"><Wave flip /></div>

        {/* 03 FIND US */}
        <section id="find" className="scroll-mt-28 bg-[#D8EDE0] pb-16 pt-4 lg:pb-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
            <motion.div {...inView()} className="lg:col-span-5">
              <Eyebrow n="03">Find us</Eyebrow>
              <h2 className="disp mt-4 text-3xl font-semibold leading-tight text-brand-green md:text-4xl">Visit {site.fullName}</h2>
              <ul className="mt-6 space-y-4 text-base">
                <li className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-orange shadow-sm"><MapPin size={18} /></span><span><b className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">Location</b>{ADDRESS}</span></li>
                {POBOX && <li className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-orange shadow-sm"><Inbox size={18} /></span><span><b className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">Postal address</b>{POBOX}</span></li>}
                <li className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-orange shadow-sm"><User size={18} /></span><span><b className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">Leadership & Lines</b>Director {site.directorName} · Headteacher {site.headteacherName}<br />Tel: {PHONE_LABEL}{site.secondaryPhone ? ` / ${site.secondaryPhone}` : ''}</span></li>
              </ul>
              {p.landmarks && (
                <p className="mt-5 rounded-2xl border border-brand-green/15 bg-white/85 px-4 py-3 text-sm text-[#4A5D52]">
                  <b className="font-bold text-brand-green">Directions tip:</b> {p.landmarks}
                </p>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`} target="_blank" rel="noreferrer" className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors"><Navigation size={16} /> Get directions</a>
                <button onClick={() => copy(ADDRESS, 'Address')} className="inline-flex items-center gap-2 rounded-full border border-brand-green/25 bg-white px-5 py-3 text-sm font-semibold text-brand-green hover:bg-brand-green hover:text-white transition-colors"><Copy size={15} /> Copy address</button>
              </div>
            </motion.div>
            <motion.div {...inView(1)} className="relative lg:col-span-7">
              <div className="absolute -bottom-3 -right-3 h-3/4 w-3/4 rounded-3xl bg-brand-green" aria-hidden="true" />
              <div className="relative h-[340px] overflow-hidden rounded-3xl bg-white shadow-2xl sm:h-[420px]">
                <iframe title={`Map showing ${site.fullName} in Wabigalo, Mityana`} src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" />
              </div>
            </motion.div>
          </div>
        </section>

        {/* 04 QUICK ANSWERS */}
        {faqs.length > 0 && (
          <section id="faq" className="scroll-mt-28 bg-brand-peach py-16 lg:py-24">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
              <div className="lg:col-span-4">
                <Eyebrow n="04">Quick answers</Eyebrow>
                <h2 className="disp mt-4 text-3xl font-semibold leading-tight text-brand-green md:text-4xl">Questions parents often ask</h2>
                <p className="mt-4 max-w-xs text-base leading-relaxed text-[#4A5D52]">Cannot find your answer? Call or WhatsApp us anytime.</p>
              </div>
              <motion.div {...inView()} className="lg:col-span-8 border-t border-brand-green/15">
                {faqs.map((x, i) => <Faq key={`${x.q}-${i}`} i={i} q={x.q} a={x.a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />)}
              </motion.div>
            </div>
          </section>
        )}
        <div className="bg-brand-peach leading-none"><Wave /></div>

        {/* CLOSING WITH BOTH PHONE NUMBERS */}
        <section className="relative overflow-hidden bg-brand-green text-white">
          <div className="sl-dots pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <motion.div {...inView()} className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-16">
            <div>
              <h2 className="disp text-3xl font-semibold leading-tight md:text-4xl">{p.ctaTitle}</h2>
              <p className="mt-3 max-w-md text-emerald-50">{p.ctaText}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link to="/admissions" className="sl-sheen inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg transition-colors">Apply now <ArrowRight size={16} /></Link>
              <a href={`tel:${PHONE}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm sm:text-base font-semibold transition-colors hover:bg-white/10"><Phone size={16} /> {PHONE_LABEL}</a>
              {site.secondaryPhone && (
                <a href={`tel:${site.secondaryPhoneTel}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm sm:text-base font-semibold transition-colors hover:bg-white/10"><Phone size={16} /> {site.secondaryPhone}</a>
              )}
            </div>
          </motion.div>
        </section>
      </div>

      {/* COPY CONFIRMATION */}
      {toast && <div key={toast} role="status" className="sl-in fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-brand-darkGreen px-5 py-3 text-sm font-semibold text-white shadow-2xl"><span className="mr-2 text-brand-gold">✓</span>{toast}</div>}
    </MotionConfig>
  );
}