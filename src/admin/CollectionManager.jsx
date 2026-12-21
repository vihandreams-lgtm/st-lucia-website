// src/admin/CollectionManager.jsx
// Studio manager for all lists + 1-click starter example importer so demonstration items stay editable/deletable.
import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, onSnapshot, addDoc, setDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, Pencil, Trash2, X, Check, ExternalLink, Star, EyeOff, AlertCircle, Search, Sparkles } from 'lucide-react';
import { db } from '../firebase';
import { collections } from './schemas';
import { sampleContent } from '../lib/sampleContent';
import { cdn } from '../lib/cloudinary';
import PhotoUploader from './PhotoUploader';

const label = 'mb-1.5 flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A5D52]';
const input = 'w-full rounded-xl border border-black/15 bg-[#FAF8F6] px-4 py-3 text-[15px] outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100';

const asDate = (v) => { const d = v?.toDate ? v.toDate() : v ? new Date(v) : null; return d && !isNaN(d) ? d : null; };
const fmtMeta = (schema, v) => {
  if (!v) return '';
  const f = schema.fields.find((x) => x.key === schema.dateKey);
  if (f && (f.type === 'date' || f.type === 'datetime')) {
    const d = asDate(v);
    return d ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Kampala' }).format(d) : String(v);
  }
  return String(v);
};
const defaultOf = (f) => (typeof f.default === 'function' ? f.default() : f.default !== undefined ? f.default : f.type === 'toggle' ? false : '');
const toInput = (f, v) => (f.type === 'datetime' ? String(v || '').slice(0, 16) : f.type === 'date' ? String(v || '').slice(0, 10) : v);
const fromInput = (f, v) => (f.type === 'datetime' ? (v ? `${v}:00+03:00` : '') : v);

function Toggle({ checked, onChange, children }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center gap-3 rounded-xl border border-black/10 bg-[#FAF8F6] px-4 py-3 text-left text-sm font-semibold transition-colors hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200">
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-brand-green' : 'bg-black/20'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} /></span>
      {children}
    </button>
  );
}

function ItemForm({ schema, initial, onClose, onSave }) {
  const [data, setData] = useState(() => {
    const d = {};
    schema.fields.forEach((f) => {
      const v = initial ? initial[f.key] : undefined;
      d[f.key] = v === undefined || v === null ? defaultOf(f) : toInput(f, v);
      if (f.altKey) d[f.altKey] = initial?.[f.altKey] || '';
    });
    return d;
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [fail, setFail] = useState('');
  const set = (k, v) => setData((s) => ({ ...s, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    schema.fields.forEach((f) => { if (f.required && !String(data[f.key] ?? '').trim()) er[f.key] = 'Please fill this in.'; });
    setErrors(er);
    if (Object.keys(er).length) { document.getElementById(`f-${Object.keys(er)[0]}`)?.focus(); return; }
    const payload = {};
    schema.fields.forEach((f) => {
      let v = data[f.key];
      if (typeof v === 'string') v = v.trim();
      payload[f.key] = fromInput(f, v);
      if (f.altKey) payload[f.altKey] = (data[f.altKey] || '').trim();
    });
    setSaving(true); setFail('');
    try { await onSave(payload); }
    catch (err) { setFail(err.code === 'permission-denied' ? 'The database refused this. Please sign out, sign in again, and make sure you use the admin account.' : 'Could not save. Please check your internet and try again.'); setSaving(false); }
  };

  const field = (f) => {
    const v = data[f.key] ?? '';
    const id = `f-${f.key}`;
    if (f.type === 'photo') return <PhotoUploader key={f.key} compact label={f.label} value={v} alt={data[f.altKey] || ''} onChange={(x) => set(f.key, x)} onAltChange={f.altKey ? (x) => set(f.altKey, x) : undefined} aspect={f.aspect} />;
    if (f.type === 'toggle') return <Toggle key={f.key} checked={!!v} onChange={(x) => set(f.key, x)}>{f.label}</Toggle>;
    return (
      <div key={f.key}>
        <label htmlFor={id} className={label}><span>{f.label}{f.required && <span className="text-brand-orange"> *</span>}</span>{f.max && <span className="font-medium normal-case tracking-normal">{String(v).length}/{f.max}</span>}</label>
        {f.type === 'textarea' && <textarea id={id} rows={f.rows || 3} maxLength={f.max} value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />}
        {f.type === 'text' && <><input id={id} list={f.suggestions ? `dl-${f.key}` : undefined} maxLength={f.max} value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />{f.suggestions && <datalist id={`dl-${f.key}`}>{f.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}</>}
        {f.type === 'date' && <input id={id} type="date" value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />}
        {f.type === 'datetime' && <input id={id} type="datetime-local" value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />}
        {f.type === 'select' && <select id={id} value={v} onChange={(e) => set(f.key, e.target.value)} className={input}>{f.options.map(([val, text]) => <option key={val} value={val}>{text}</option>)}</select>}
        {f.help && <p className="mt-1 text-xs text-[#4A5D52]">{f.help}</p>}
        {errors[f.key] && <p role="alert" className="mt-1 text-xs font-semibold text-brand-orange">{errors[f.key]}</p>}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" onClick={onClose}>
      <form onSubmit={submit} noValidate onClick={(e) => e.stopPropagation()} className="adm-slide flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/[0.08] bg-[#F5F7F5] px-6 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-orange">{schema.label}</p>
            <h2 className="disp text-xl font-semibold text-[#142119]">{initial ? `Edit ${schema.singular}` : `New ${schema.singular}`}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white text-[#4A5D52] hover:border-brand-green hover:text-brand-green"><X size={18} /></button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">{schema.fields.map(field)}</div>
        <div className="border-t border-black/[0.08] bg-[#F5F7F5] px-6 py-4">
          {fail && <p role="alert" className="mb-3 flex items-start gap-2 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-brand-orange"><AlertCircle size={16} className="mt-0.5 shrink-0" />{fail}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#4A5D52] hover:bg-black/5">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-brand-green px-6 py-2.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-brand-darkGreen disabled:opacity-60">{saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Check size={16} />} Save</button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CollectionManager() {
  const { name } = useParams();
  const schema = collections[name];
  const samples = sampleContent[name] || [];
  const [items, setItems] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!schema) return undefined;
    setItems(null); setEditing(null); setLoadError(''); setSearch(''); setFilter('all');
    return onSnapshot(collection(db, name), (s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setLoadError('Could not load this list. Please check your internet and sign in again.'));
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);

  const sorted = useMemo(() => {
    if (!items || !schema) return [];
    const k = schema.dateKey;
    return [...items].sort((a, b) => (schema.newestFirst ? -1 : 1) * String(a[k] || '').localeCompare(String(b[k] || '')));
  }, [items, schema]);

  const liveCount = sorted.filter((i) => i.published !== false).length;
  const hiddenCount = sorted.filter((i) => i.published === false).length;

  const missingSamplesCount = useMemo(() => {
    if (!items || !samples.length) return 0;
    const existingIds = new Set(items.map((i) => i.id));
    return samples.filter((s) => !existingIds.has(s.id)).length;
  }, [items, samples]);

  const importSamples = async () => {
    if (!items || !samples.length || seeding) return;
    setSeeding(true);
    try {
      const existingIds = new Set(items.map((i) => i.id));
      const toAdd = samples.filter((s) => !existingIds.has(s.id));
      await Promise.all(toAdd.map((s) => setDoc(doc(db, name, s.id), { ...s, updatedAt: serverTimestamp() })));
      setToast(`Added ${toAdd.length} starter example${toAdd.length === 1 ? '' : 's'}. You can edit or delete each one anytime!`);
    } catch {
      setToast('Could not import examples. Please try again.');
    }
    setSeeding(false);
  };

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sorted.filter((it) => {
      if (filter === 'live' && it.published === false) return false;
      if (filter === 'hidden' && it.published !== false) return false;
      if (!q) return true;
      return `${it[schema.titleKey] || ''} ${it.category || ''} ${it.location || ''} ${it.summary || ''} ${it.cohort || ''} ${it.secondarySchool || ''}`.toLowerCase().includes(q);
    });
  }, [sorted, filter, search, schema]);

  if (!schema) return <p className="text-[#4A5D52]">That section does not exist. <Link to="/admin" className="font-semibold text-brand-orange underline">Back to the dashboard</Link></p>;

  const save = async (payload) => {
    const body = { ...payload, updatedAt: serverTimestamp() };
    if (editing.item) await setDoc(doc(db, name, editing.item.id), body);
    else await addDoc(collection(db, name), body);
    setEditing(null);
    setToast(payload.published === false ? 'Saved as hidden. Visitors cannot see it yet.' : 'Saved. It is now on the website.');
  };
  const remove = async () => {
    try { await deleteDoc(doc(db, name, removing.id)); setToast('Deleted.'); } catch { setToast('Could not delete. Please try again.'); }
    setRemoving(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="disp text-3xl font-semibold text-[#142119]">{schema.label}</h1>
          <p className="mt-1 max-w-xl text-sm text-[#4A5D52]">{schema.intro}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {missingSamplesCount > 0 && items && items.length > 0 && (
            <button onClick={importSamples} disabled={seeding} className="inline-flex items-center gap-2 rounded-full border border-brand-orange/40 bg-[#FFF5EB] px-4 py-2.5 text-sm font-semibold text-brand-orange shadow-xs transition-colors hover:bg-brand-orange hover:text-white disabled:opacity-50">
              <Sparkles size={15} /> {seeding ? 'Loading...' : `Load ${missingSamplesCount} starter examples`}
            </button>
          )}
          <Link to={schema.page} target="_blank" className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#142119] shadow-xs transition-colors hover:border-brand-green hover:text-brand-green"><ExternalLink size={15} /> View page</Link>
          <button onClick={() => setEditing({})} className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-brand-darkOrange"><Plus size={17} /> Add {schema.singular}</button>
        </div>
      </div>

      {items && items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-2.5 shadow-xs">
          <div role="tablist" aria-label="Filter items" className="inline-flex rounded-xl bg-[#EEF3EF] p-1">
            {[['all', `All (${sorted.length})`], ['live', `Published (${liveCount})`], ['hidden', `Hidden (${hiddenCount})`]].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${filter === k ? 'bg-brand-green text-white shadow-xs' : 'text-[#4A5D52] hover:text-[#142119]'}`}>{l}</button>
            ))}
          </div>
          <label className="relative block w-full sm:w-64">
            <span className="sr-only">Search {schema.label}</span>
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5D52]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${schema.label.toLowerCase()}...`} className="w-full rounded-xl border border-black/10 bg-[#FAF8F6] py-2 pl-9 pr-3 text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100" />
          </label>
        </div>
      )}

      {loadError && <p role="alert" className="rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-brand-orange">{loadError}</p>}
      {items === null && !loadError && <div className="mt-10 flex justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-green/20 border-t-brand-green" /></div>}

      {items && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-brand-green/30 bg-white px-6 py-12 text-center shadow-xs">
          <p className="disp text-xl font-semibold text-[#142119]">No saved {schema.label.toLowerCase()} in database yet</p>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#4A5D52]">
            The public website is currently showing preview examples. Load those starter examples right into Admin so they stay visible alongside your real posts until you edit or delete them!
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {samples.length > 0 && (
              <button onClick={importSamples} disabled={seeding} className="inline-flex items-center gap-2 rounded-full bg-brand-green px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-brand-darkGreen disabled:opacity-50">
                <Sparkles size={16} /> {seeding ? 'Loading examples...' : `Load ${samples.length} starter examples`}
              </button>
            )}
            <button onClick={() => setEditing({})} className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-brand-darkOrange">
              <Plus size={16} /> Add your own {schema.singular}
            </button>
          </div>
        </div>
      )}

      {items && items.length > 0 && shown.length === 0 && (
        <div className="rounded-2xl border border-black/[0.06] bg-white px-6 py-10 text-center text-sm text-[#4A5D52]">
          No {schema.label.toLowerCase()} match your filter or search.
        </div>
      )}

      {shown.length > 0 && (
        <ul className="space-y-3">
          {shown.map((it) => {
            const thumb = it.image || it.photo;
            const metaText = fmtMeta(schema, it[schema.dateKey]);
            return (
              <li key={it.id} className="group flex items-center gap-4 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_2px_10px_rgba(20,33,25,0.03)] transition-all hover:border-brand-green/35 hover:shadow-md">
                {thumb && <img src={cdn(thumb, 240)} alt="" className="hidden h-14 w-20 shrink-0 rounded-xl object-cover sm:block" />}
                <div className="min-w-0 flex-1">
                  <p className="disp truncate text-[17px] font-semibold text-[#142119]">{it[schema.titleKey] || 'Untitled'}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#4A5D52]">
                    {metaText && <span className="font-medium">{metaText}</span>}
                    {it.category && <span className="rounded-full bg-[#FFF2E6] px-2.5 py-0.5 font-semibold text-brand-orange">{it.category}</span>}
                    {it.aggregate && <span className="rounded-full bg-[#FFF2E6] px-2.5 py-0.5 font-semibold text-brand-orange">{it.aggregate}</span>}
                    {it.secondarySchool && <span className="font-medium text-brand-green">→ {it.secondarySchool}</span>}
                    {it.featured && <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 font-bold text-[#142119]"><Star size={11} /> Featured</span>}
                    {it.urgent && <span className="rounded-full bg-brand-orange px-2.5 py-0.5 font-bold text-white">Important</span>}
                    {it.published === false
                      ? <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-0.5 font-semibold text-[#4A5D52]"><EyeOff size={11} /> Hidden</span>
                      : <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live</span>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button onClick={() => setEditing({ item: it })} className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FAF8F6] px-4 py-2 text-xs font-semibold text-[#142119] transition-colors hover:border-brand-green hover:bg-brand-green hover:text-white"><Pencil size={13} /> <span className="hidden sm:inline">Edit</span></button>
                  <button onClick={() => setRemoving(it)} aria-label="Delete" className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-[#FAF8F6] text-[#4A5D52] transition-colors hover:border-brand-orange hover:bg-orange-50 hover:text-brand-orange"><Trash2 size={14} /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && <ItemForm schema={schema} initial={editing.item} onClose={() => setEditing(null)} onSave={save} />}

      {removing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={() => setRemoving(null)}>
          <div role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="disp text-xl font-semibold">Delete this {schema.singular}?</h2>
            <p className="mt-2 text-sm text-[#4A5D52]">“{String(removing[schema.titleKey] || 'Untitled').slice(0, 80)}” will be removed permanently. To hide it instead, edit it and switch off “Show on the website”.</p>
            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => setRemoving(null)} className="rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-black/5">Keep it</button>
              <button onClick={remove} className="rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-darkOrange">Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div role="status" className="adm-slide fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#0B2318] px-5 py-3 text-sm font-semibold text-white shadow-2xl"><span className="mr-2 text-amber-300">✓</span>{toast}</div>}
    </div>
  );
}