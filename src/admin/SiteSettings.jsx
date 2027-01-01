// src/admin/SiteSettings.jsx
import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Check, AlertCircle, RotateCcw } from 'lucide-react';
import { db } from '../firebase';
import { deepMerge } from '../lib/content';
import { siteDefaults, digits, intl } from '../lib/site';
import PhotoUploader from './PhotoUploader';

const lab = 'mb-1.5 flex items-baseline justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5D52]';
const inp = 'w-full min-w-0 max-w-full box-border rounded-xl border border-black/15 bg-[#E6ECE7] px-3.5 py-3 text-base text-[#142119] outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100';
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const order = [1, 2, 3, 4, 5, 6, 0];

function Field({ id, label, max, value, error, help, children }) {
  return (
    <div className="min-w-0 w-full">
      <label htmlFor={id} className={lab}><span className="truncate">{label}</span>{max && <span className="shrink-0 font-medium normal-case tracking-normal">{String(value || '').length}/{max}</span>}</label>
      {children}
      {help && <p className="mt-1 text-xs text-[#4A5D52]">{help}</p>}
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-brand-orange">{error}</p>}
    </div>
  );
}

const Card = ({ num, title, text, children }) => (
  <section className="min-w-0 overflow-hidden rounded-2xl border border-black/15 bg-[#F3F6F3] shadow-[0_2px_12px_rgba(11,30,21,0.07)]">
    <div className="flex items-start gap-3.5 border-b border-black/10 bg-[#E2EAE4] px-4 py-4 sm:px-6">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-green text-xs font-bold tabular-nums text-white shadow-xs">{num}</span>
      <div className="min-w-0">
        <h2 className="disp text-lg font-semibold text-[#142119]">{title}</h2>
        {text && <p className="mt-0.5 text-xs text-[#4A5D52]">{text}</p>}
      </div>
    </div>
    <div className="grid gap-4 p-4 sm:gap-5 sm:p-6 min-w-0">{children}</div>
  </section>
);

export default function SiteSettings() {
  const [saved, setSaved] = useState(null);
  const [f, setF] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    getDoc(doc(db, 'settings', 'site'))
      .then((snap) => { const d = deepMerge(siteDefaults, snap.exists() ? snap.data() : undefined); setSaved(d); setF(d); })
      .catch(() => setLoadError('Could not load the school details. Please check your internet and sign in again.'));
  }, []);

  if (loadError) return <p role="alert" className="rounded-xl border border-brand-orange/30 bg-orange-50 px-4 py-3 text-sm font-semibold text-brand-orange">{loadError}</p>;
  if (!f) return <div className="mt-10 flex justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-green/20 border-t-brand-green" /></div>;

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const setHours = (k, v) => setF((s) => ({ ...s, hours: { ...s.hours, [k]: v } }));
  const toggleDay = (d) => setHours('days', f.hours.days.includes(d) ? f.hours.days.filter((x) => x !== d) : [...f.hours.days, d].sort());
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);

  const validate = () => {
    const e = {};
    if (!String(f.schoolName || '').trim()) e.schoolName = 'Please enter the school name.';
    if (!String(f.motto || '').trim()) e.motto = 'Please enter the school motto.';
    if (digits(f.phone).length < 9) e.phone = 'Please enter a full phone number.';
    if (digits(f.whatsapp).length < 9) e.whatsapp = 'Please enter a full WhatsApp number.';
    if (!/^\S+@\S+\.\S+$/.test(String(f.email || '').trim())) e.email = 'Please enter a valid email address.';
    if (!String(f.address || '').trim()) e.address = 'Please enter the address.';
    if (!String(f.directorName || '').trim()) e.directorName = 'Please enter the director’s name.';
    if (f.hours.days.length && f.hours.open >= f.hours.close) e.hours = 'Closing time must be after opening time.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const save = async (ev) => {
    ev.preventDefault();
    setMsg(null);
    if (!validate()) { setMsg({ ok: false, text: 'Please fix the highlighted fields.' }); return; }
    const clean = { ...f };
    ['schoolName', 'schoolType', 'motto', 'curriculum', 'sectionsBadge', 'phone', 'secondaryPhone', 'whatsapp', 'email', 'tiktok', 'address', 'poBox', 'mapQuery', 'directorName', 'headteacherName', 'unebCentre', 'nurseryReg', 'primaryReg', 'foundedYear'].forEach((k) => { clean[k] = String(clean[k] || '').trim(); });
    setBusy(true);
    try {
      await setDoc(doc(db, 'settings', 'site'), { ...clean, updatedAt: serverTimestamp() });
      setSaved(clean); setF(clean);
      setMsg({ ok: true, text: 'Saved. The website will use these details.' });
    } catch (err) {
      setMsg({ ok: false, text: err.code === 'permission-denied' ? 'The database refused this. Please sign out, sign in again, and use the admin account.' : 'Could not save. Please check your internet and try again.' });
    }
    setBusy(false);
  };

  return (
    <form onSubmit={save} noValidate className="space-y-6 min-w-0">
      <div>
        <h1 className="disp text-3xl font-semibold text-[#142119]">School details</h1>
        <p className="mt-1 max-w-xl text-sm text-[#4A5D52]">Your school’s identity, UNEB & MoES numbers, motto, logo, contacts, social media, and office hours.</p>
      </div>

      <div className="grid gap-6 min-w-0">
        <Card num="01" title="School identity & motto" text="Used in the header, footer, and across the website.">
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 min-w-0">
            <Field id="schoolName" label="School name" max={40} value={f.schoolName} error={errors.schoolName}><input id="schoolName" className={inp} maxLength={40} value={f.schoolName || ''} onChange={(e) => set('schoolName', e.target.value)} /></Field>
            <Field id="schoolType" label="School type" max={40} value={f.schoolType}><input id="schoolType" className={inp} maxLength={40} value={f.schoolType || ''} onChange={(e) => set('schoolType', e.target.value)} /></Field>
          </div>
          <Field id="motto" label="School motto" max={80} value={f.motto} error={errors.motto}><input id="motto" className={inp} maxLength={80} value={f.motto || ''} onChange={(e) => set('motto', e.target.value)} /></Field>
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 min-w-0">
            <Field id="curriculum" label="Curriculum" max={60} value={f.curriculum}><input id="curriculum" className={inp} maxLength={60} value={f.curriculum || ''} onChange={(e) => set('curriculum', e.target.value)} /></Field>
            <Field id="sectionsBadge" label="Sections label" max={40} value={f.sectionsBadge}><input id="sectionsBadge" className={inp} maxLength={40} value={f.sectionsBadge || ''} onChange={(e) => set('sectionsBadge', e.target.value)} /></Field>
          </div>
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4 min-w-0">
            <Field id="foundedYear" label="Founded year" max={10} value={f.foundedYear}><input id="foundedYear" className={inp} maxLength={10} value={f.foundedYear || ''} onChange={(e) => set('foundedYear', e.target.value)} /></Field>
            <Field id="unebCentre" label="UNEB Centre No." max={20} value={f.unebCentre}><input id="unebCentre" className={inp} maxLength={20} value={f.unebCentre || ''} onChange={(e) => set('unebCentre', e.target.value)} /></Field>
            <Field id="nurseryReg" label="Nursery Reg. No." max={40} value={f.nurseryReg}><input id="nurseryReg" className={inp} maxLength={40} value={f.nurseryReg || ''} onChange={(e) => set('nurseryReg', e.target.value)} /></Field>
            <Field id="primaryReg" label="Primary Reg. No." max={40} value={f.primaryReg}><input id="primaryReg" className={inp} maxLength={40} value={f.primaryReg || ''} onChange={(e) => set('primaryReg', e.target.value)} /></Field>
          </div>
          <PhotoUploader compact label="School logo (optional — leave empty to use built-in logo)" value={f.logo || ''} onChange={(x) => set('logo', x)} aspect="1/1" />
        </Card>

        <Card num="02" title="Leadership, phone, email & social">
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 min-w-0">
            <Field id="directorName" label="Director’s name" error={errors.directorName}><input id="directorName" className={inp} value={f.directorName || ''} maxLength={60} onChange={(e) => set('directorName', e.target.value)} /></Field>
            <Field id="headteacherName" label="Headteacher’s name"><input id="headteacherName" className={inp} value={f.headteacherName || ''} maxLength={60} onChange={(e) => set('headteacherName', e.target.value)} /></Field>
          </div>
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-3 min-w-0">
            <Field id="phone" label="Primary phone" error={errors.phone}><input id="phone" className={inp} value={f.phone || ''} onChange={(e) => set('phone', e.target.value)} inputMode="tel" /></Field>
            <Field id="secondaryPhone" label="Second phone"><input id="secondaryPhone" className={inp} value={f.secondaryPhone || ''} onChange={(e) => set('secondaryPhone', e.target.value)} inputMode="tel" /></Field>
            <Field id="whatsapp" label="WhatsApp number" error={errors.whatsapp} help={intl(f.whatsapp) ? `+${intl(f.whatsapp)}` : ''}><input id="whatsapp" className={inp} value={f.whatsapp || ''} onChange={(e) => set('whatsapp', e.target.value)} inputMode="tel" /></Field>
          </div>
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 min-w-0">
            <Field id="email" label="Email address" error={errors.email}><input id="email" type="email" className={inp} value={f.email || ''} onChange={(e) => set('email', e.target.value)} /></Field>
            <Field id="tiktok" label="TikTok link or @handle (optional)" help="e.g. https://www.tiktok.com/@st.lucialearningcentre"><input id="tiktok" className={inp} value={f.tiktok || ''} maxLength={140} onChange={(e) => set('tiktok', e.target.value)} /></Field>
          </div>
        </Card>

        <Card num="03" title="Where to find the school">
          <Field id="address" label="Address" max={90} value={f.address} error={errors.address}><input id="address" className={inp} maxLength={90} value={f.address || ''} onChange={(e) => set('address', e.target.value)} /></Field>
          <Field id="poBox" label="Postal address (P.O. Box)" max={60} value={f.poBox}><input id="poBox" className={inp} maxLength={60} value={f.poBox || ''} onChange={(e) => set('poBox', e.target.value)} /></Field>
          <Field id="mapQuery" label="What the map should search for" max={120} value={f.mapQuery} help="Include the school name and Wabigalo, Mityana."><input id="mapQuery" className={inp} maxLength={120} value={f.mapQuery || ''} onChange={(e) => set('mapQuery', e.target.value)} /></Field>
        </Card>

        <Card num="04" title="Office hours" text="Used for the “Open now” message on Contact and Admissions.">
          <div className="min-w-0">
            <span className={lab}>Open on</span>
            <div className="flex flex-wrap gap-2">
              {order.map((d) => (
                <button key={d} type="button" aria-pressed={f.hours.days.includes(d)} onClick={() => toggleDay(d)} className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${f.hours.days.includes(d) ? 'border-brand-green bg-brand-green text-white shadow-sm' : 'border-black/15 bg-[#E6ECE7] text-[#142119] hover:border-brand-green'}`}>{dayNames[d].slice(0, 3)}</button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 min-w-0">
            <Field id="open" label="Opens at"><input id="open" type="time" className={inp} value={f.hours.open} onChange={(e) => setHours('open', e.target.value)} /></Field>
            <Field id="close" label="Closes at" error={errors.hours}><input id="close" type="time" className={inp} value={f.hours.close} onChange={(e) => setHours('close', e.target.value)} /></Field>
          </div>
        </Card>
      </div>

      <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/15 bg-[#E2EAE4]/95 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xl backdrop-blur-md">
        <p role="status" className={`flex items-center gap-2 text-sm font-semibold ${msg ? (msg.ok ? 'text-emerald-800' : 'text-brand-orange') : 'text-[#4A5D52]'}`}>
          {msg ? (msg.ok ? <Check size={16} /> : <AlertCircle size={16} />) : null}{msg ? msg.text : dirty ? 'You have unsaved changes.' : 'Everything is saved.'}
        </p>
        <div className="flex gap-2.5">
          <button type="button" disabled={!dirty || busy} onClick={() => { setF(saved); setErrors({}); setMsg(null); }} className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#F8FAF8] px-4 py-2 text-sm font-semibold text-[#142119] hover:bg-white disabled:opacity-40"><RotateCcw size={15} /> Undo</button>
          <button type="submit" disabled={!dirty || busy} className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-2 text-sm font-bold text-white shadow-lg transition-colors hover:bg-brand-darkOrange disabled:opacity-50">{busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Check size={16} />} Save</button>
        </div>
      </div>
    </form>
  );
}