// src/admin/AdminHome.jsx
// Matches the exact Mother Mary anti-glare parchment dashboard design, recolored to St. Lucia's Forest Green & Orange.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot, doc, setDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import {
  Newspaper, CalendarDays, Bell, CalendarRange, Inbox, Settings,
  FileText, ArrowRight, ExternalLink, Sparkles, Trophy, GraduationCap, Camera, Check
} from 'lucide-react';
import { db } from '../firebase';
import { useSiteInfo } from '../lib/site';
import { sampleContent } from '../lib/sampleContent';
import PhotoUploader from './PhotoUploader';

const shortcuts = [
  { to: '/admin/c/pleResults', icon: Trophy, title: 'P.L.E. Results', text: 'Add 2025, 2026 & future P.L.E. exam cohorts and candidate scores.', tag: 'Academics' },
  { to: '/admin/c/pioneers', icon: GraduationCap, title: 'Pioneers & Alumni', text: 'Update former pupils, secondary schools, and O-Level results.', tag: 'Alumni' },
  { to: '/admin/c/gallery', icon: Camera, title: 'Photo Gallery', text: 'Upload campus, study tour, hospital outreach & sports photos.', tag: 'Albums' },
  { to: '/admin/c/news', icon: Newspaper, title: 'News stories', text: 'Publish school stories with photos and categories.', tag: 'Updates' },
  { to: '/admin/c/events', icon: CalendarDays, title: 'Events', text: 'Add visitation days, sports galas & dates for parents.', tag: 'Schedule' },
  { to: '/admin/c/notices', icon: Bell, title: 'Notices', text: 'Pin announcements or urgent orange alerts.', tag: 'Notice board' },
  { to: '/admin/c/calendar', icon: CalendarRange, title: 'Term calendar', text: 'Opening, mid-term breaks, exams and closing.', tag: 'Timeline' },
  { to: '/admin/pages', icon: FileText, title: 'Page text', text: 'Edit fees, requirements, leadership messages & page photos.', tag: 'Website CMS' },
  { to: '/admin/details', icon: Settings, title: 'School details', text: 'Logo, motto, UNEB number, phones, WhatsApp & address.', tag: 'Identity' },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function AdminHome() {
  const site = useSiteInfo();
  const [counts, setCounts] = useState({ news: null, events: null, notices: null, unread: null });
  const [seedingAll, setSeedingAll] = useState(false);
  const [seedDoneMsg, setSeedDoneMsg] = useState('');
  const [testUrl, setTestUrl] = useState('');
  const [testAlt, setTestAlt] = useState('');

  useEffect(() => {
    const u1 = onSnapshot(collection(db, 'news'), (s) => setCounts((c) => ({ ...c, news: s.size })), () => {});
    const u2 = onSnapshot(collection(db, 'events'), (s) => setCounts((c) => ({ ...c, events: s.size })), () => {});
    const u3 = onSnapshot(collection(db, 'notices'), (s) => setCounts((c) => ({ ...c, notices: s.size })), () => {});
    const u4 = onSnapshot(collection(db, 'messages'), (s) => {
      const unread = s.docs.filter((d) => d.data()?.read === false).length;
      setCounts((c) => ({ ...c, unread }));
    }, () => {});
    return () => { u1(); u2(); u3(); u4(); };
  }, []);

  const seedAllStarterExamples = async () => {
    if (seedingAll) return;
    setSeedingAll(true);
    setSeedDoneMsg('');
    let added = 0;
    try {
      const colNames = Object.keys(sampleContent);
      for (const colName of colNames) {
        const snap = await getDocs(collection(db, colName));
        const existingIds = new Set(snap.docs.map((d) => d.id));
        const toAdd = sampleContent[colName].filter((it) => !existingIds.has(it.id));
        await Promise.all(
          toAdd.map((it) => setDoc(doc(db, colName, it.id), { ...it, updatedAt: serverTimestamp() }))
        );
        added += toAdd.length;
      }
      setSeedDoneMsg(
        added > 0
          ? `Loaded ${added} starter examples into your database. They will stay visible until you edit or delete them.`
          : 'All starter examples are already saved in your database!'
      );
    } catch {
      setSeedDoneMsg('Could not load starter examples. Please check your internet connection.');
    }
    setSeedingAll(false);
  };

  const stats = [
    { label: 'News stories', value: counts.news, to: '/admin/c/news', icon: Newspaper, accent: 'bg-[#D6E7DC] text-brand-green border border-brand-green/25' },
    { label: 'Events', value: counts.events, to: '/admin/c/events', icon: CalendarDays, accent: 'bg-amber-200/70 text-amber-900 border border-amber-400/60' },
    { label: 'Notices', value: counts.notices, to: '/admin/c/notices', icon: Bell, accent: 'bg-[#F8DFC8] text-brand-orange border border-brand-orange/35' },
    { label: 'Unread messages', value: counts.unread, to: '/admin/messages', icon: Inbox, accent: counts.unread > 0 ? 'bg-brand-orange text-white border border-brand-orange' : 'bg-[#D6DDD8] text-[#2F4538] border border-black/15' },
  ];

  return (
    <div className="space-y-8 min-w-0">
      {/* Hero banner */}
      <section className="relative overflow-hidden rounded-3xl border border-black/25 bg-gradient-to-br from-[#0B1E15] via-[#104F31] to-brand-green p-6 text-white shadow-xl shadow-black/25 sm:p-9">
        <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-orange/30 blur-3xl" aria-hidden="true" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
              <Sparkles size={12} /> {site.fullName} · Wabigalo, Mityana
            </p>
            <h1 className="disp mt-4 text-3xl font-semibold sm:text-4xl">{greeting()}, welcome back</h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-emerald-50/90 sm:text-[15px]">
              Everything you publish or save here updates the live website automatically within a few seconds.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/admin/messages" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black/40">
              <Inbox size={15} /> Open inbox {counts.unread > 0 ? `(${counts.unread})` : ''}
            </Link>
            <Link to="/" target="_blank" className="inline-flex items-center gap-2 rounded-full bg-[#F3F6F3] px-5 py-2.5 text-sm font-bold text-brand-green shadow-lg transition-colors hover:bg-white">
              <ExternalLink size={15} /> View website
            </Link>
          </div>
        </div>
      </section>

      {/* Live KPI strip */}
      <section aria-label="Site overview">
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
          {stats.map(({ label, value, to, icon: Icon, accent }) => (
            <Link
              key={label}
              to={to}
              className="group min-w-0 rounded-2xl border border-black/20 bg-[#F3F6F3] p-4 sm:p-5 shadow-[0_4px_14px_rgba(11,30,21,0.10)] transition-all hover:-translate-y-0.5 hover:border-brand-green hover:bg-[#F8FAF8] hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>
                  <Icon size={18} />
                </span>
                <ArrowRight size={15} className="text-[#4A5D52]/70 transition-all group-hover:translate-x-1 group-hover:text-brand-orange" />
              </div>
              <p className="disp mt-4 text-3xl font-semibold tabular-nums text-[#142119]">
                {value === null ? '—' : value}
              </p>
              <p className="mt-0.5 truncate text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#4A5D52]">{label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 1-Click Starter Examples Importer */}
      <section className="rounded-2xl border border-black/20 bg-[#F3F6F3] p-5 sm:p-6 shadow-[0_4px_14px_rgba(11,30,21,0.08)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="disp text-lg font-semibold text-[#142119]">Load starter examples into your database</h2>
          <p className="mt-1 text-sm text-[#4A5D52] max-w-2xl">
            Click once to copy all demonstration examples (News, Events, Notices, Calendar, P.L.E. Results, Pioneers & Gallery) into Admin so they stay visible alongside your real posts until you delete them.
          </p>
          {seedDoneMsg && (
            <p role="status" className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green">
              <Check size={15} /> {seedDoneMsg}
            </p>
          )}
        </div>
        <button
          onClick={seedAllStarterExamples}
          disabled={seedingAll}
          className="shrink-0 self-start md:self-auto inline-flex items-center gap-2 rounded-full bg-brand-orange hover:bg-brand-darkOrange text-white px-6 py-2.5 text-sm font-bold shadow-md transition-colors disabled:opacity-60"
        >
          <Sparkles size={15} /> {seedingAll ? 'Loading...' : 'Load Starter Examples'}
        </button>
      </section>

      {/* Studio sections */}
      <section>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="disp text-xl font-semibold text-[#142119]">Manage your website</h2>
          <span className="shrink-0 rounded-full border border-black/20 bg-[#DCE5DF] px-3 py-1 text-xs font-semibold text-[#2F4538]">{shortcuts.length} modules</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map(({ to, icon: Icon, title, text, tag }) => (
            <Link
              key={to}
              to={to}
              className="group min-w-0 flex flex-col justify-between rounded-2xl border border-black/20 bg-[#F3F6F3] p-5 sm:p-6 shadow-[0_4px_14px_rgba(11,30,21,0.10)] transition-all hover:-translate-y-1 hover:border-brand-green hover:bg-[#F8FAF8] hover:shadow-xl focus:outline-none"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-green/25 bg-[#D6E7DC] text-brand-green transition-colors group-hover:bg-brand-green group-hover:text-white">
                    <Icon size={19} />
                  </span>
                  <span className="rounded-full border border-black/15 bg-[#DCE5DF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#2F4538]">
                    {tag}
                  </span>
                </div>
                <h3 className="disp mt-4 text-lg font-semibold text-[#142119]">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A5D52]">{text}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-orange transition-all group-hover:gap-3">
                Open <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Compact photo upload sandbox */}
      <section className="overflow-hidden rounded-2xl border border-black/20 bg-[#F3F6F3] shadow-[0_4px_14px_rgba(11,30,21,0.10)]">
        <div className="border-b border-black/15 bg-[#E2EAE4] px-5 sm:px-6 py-4">
          <h2 className="disp text-lg font-semibold text-[#142119]">Quick photo tool</h2>
          <p className="text-xs text-[#4A5D52]">Test an upload or grab a fast Cloudinary image link (nothing here changes the live site).</p>
        </div>
        <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2 md:items-center">
          <div className="min-w-0">
            <PhotoUploader compact value={testUrl} alt={testAlt} onChange={setTestUrl} onAltChange={setTestAlt} label="Test photo" />
          </div>
          <div className="min-w-0 rounded-xl border border-black/15 bg-[#DCE5DF] p-4 text-sm">
            <b className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">Generated image URL</b>
            {testUrl
              ? <p className="mt-2 break-all text-xs leading-relaxed text-[#142119]">{testUrl}</p>
              : <p className="mt-2 text-xs text-[#4A5D52]">Upload a photo on the left and its fast web address will appear here.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}