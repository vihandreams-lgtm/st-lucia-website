// src/admin/CollectionManager.jsx
// Studio manager for all lists + starter importer + P.L.E.->Pioneers auto-sync + Gallery multi-photo & paste uploader.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, onSnapshot, addDoc, setDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, Pencil, Trash2, X, Check, ExternalLink, Star, EyeOff, AlertCircle, Search, Sparkles, RefreshCw, Images, Clipboard } from 'lucide-react';
import { db } from '../firebase';
import { collections } from './schemas';
import { sampleContent } from '../lib/sampleContent';
import { cdn, uploadPhoto } from '../lib/cloudinary';
import PhotoUploader from './PhotoUploader';

const label = 'mb-1.5 flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A5D52]';
const input = 'w-full rounded-xl border border-black/15 bg-[#FAF8F6] px-4 py-3 text-[15px] outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100';

const asDate = (v) => { const d = v?.toDate ? v.toDate() : v ? new Date(v) : null; return d && !isNaN(d) ? d : null; };
const fmtMeta = (schema, v) => {
  if (!v) return '';
  if (v?.toDate) {
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Kampala' }).format(v.toDate());
  }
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

const inferDivision = (agg) => {
  const n = Number(agg);
  if (isNaN(n)) return 'Div 1';
  if (n <= 12) return 'Div 1';
  if (n <= 23) return 'Div 2';
  if (n <= 29) return 'Div 3';
  return 'Div 4';
};

function parsePleCandidates(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s*[|,-]\s*/).map((s) => s.trim()).filter(Boolean);
      const name = parts[0] || line;
      const aggNum = parts[1] ? parseInt(parts[1].replace(/\D/g, ''), 10) : null;
      const agg = aggNum !== null && !isNaN(aggNum) ? String(aggNum) : '';
      const div = parts[2] || (aggNum !== null && !isNaN(aggNum) ? inferDivision(aggNum) : 'Div 1');
      return { name, agg, div };
    })
    .filter((r) => r.name);
}

function extractClipboardImages(clipboardData) {
  if (!clipboardData) return [];
  const files = [];
  if (clipboardData.files?.length) {
    Array.from(clipboardData.files).forEach((f) => {
      if (f && f.type.startsWith('image/')) files.push(f);
    });
  }
  if (!files.length && clipboardData.items?.length) {
    Array.from(clipboardData.items).forEach((item) => {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    });
  }
  return files;
}

const normName = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const slugOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'pupil';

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
        {f.type === 'number' && <input id={id} type="number" min={1} value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />}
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
  const [pleDocs, setPleDocs] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [cohortFilter, setCohortFilter] = useState('all');

  const bulkInputRef = useRef(null);
  const bulkHandlerRef = useRef(null);
  const [bulkCategory, setBulkCategory] = useState('');
  const [bulkStatus, setBulkStatus] = useState(null);

  useEffect(() => {
    if (!schema) return undefined;
    setItems(null); setEditing(null); setLoadError(''); setSearch(''); setFilter('all'); setCohortFilter('all'); setBulkCategory(''); setBulkStatus(null);
    return onSnapshot(collection(db, name), (s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setLoadError('Could not load this list. Please check your internet and sign in again.'));
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (name !== 'pioneers') { setPleDocs([]); return undefined; }
    return onSnapshot(collection(db, 'pleResults'), (s) => {
      setPleDocs(s.docs.map((d) => ({ id: d.id, ...d.data() })));
    }, () => {});
  }, [name]);

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 3600); return () => clearTimeout(t); }, [toast]);

  const sorted = useMemo(() => {
    if (!items || !schema) return [];
    if (name === 'pioneers') {
      return [...items].sort((a, b) => {
        const cohortCmp = String(b.cohort || '').localeCompare(String(a.cohort || ''));
        if (cohortCmp !== 0) return cohortCmp;
        const ordA = Number(a.displayOrder) || 999;
        const ordB = Number(b.displayOrder) || 999;
        if (ordA !== ordB) return ordA - ordB;
        const featA = a.featured ? 1 : 0;
        const featB = b.featured ? 1 : 0;
        if (featA !== featB) return featB - featA;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });
    }
    const k = schema.dateKey;
    return [...items].sort((a, b) => {
      let cmp = 0;
      if (a[k]?.toDate || b[k]?.toDate) {
        const ta = asDate(a[k])?.getTime() || 0;
        const tb = asDate(b[k])?.getTime() || 0;
        cmp = (schema.newestFirst ? -1 : 1) * (ta - tb);
      } else {
        cmp = (schema.newestFirst ? -1 : 1) * String(a[k] || '').localeCompare(String(b[k] || ''));
      }
      if (cmp !== 0) return cmp;
      return String(a[schema.titleKey] || a.title || '').localeCompare(String(b[schema.titleKey] || b.title || ''));
    });
  }, [items, schema, name]);

  const liveCount = sorted.filter((i) => i.published !== false).length;
  const hiddenCount = sorted.filter((i) => i.published === false).length;

  const missingSamplesCount = useMemo(() => {
    if (!items || !samples.length) return 0;
    const existingIds = new Set(items.map((i) => i.id));
    return samples.filter((s) => !existingIds.has(s.id)).length;
  }, [items, samples]);

  const pleSyncCohorts = useMemo(() => {
    if (name !== 'pioneers' || !items) return [];
    const existingKeys = new Set(
      items.map((it) => {
        const yr = String(it.cohort || '').match(/20\d\d/)?.[0] || '';
        return `${yr}:${normName(it.name)}`;
      })
    );
    return [...pleDocs]
      .filter((d) => d.year && String(d.resultsText || '').trim())
      .sort((a, b) => String(b.year).localeCompare(String(a.year)))
      .map((d) => {
        const year = String(d.year).trim();
        const cohortName = year === '2020' ? '2020 Pioneer Class' : `${year} P.L.E. Class`;
        const candidates = parsePleCandidates(d.resultsText);
        const missing = candidates
          .map((c, idx) => ({ ...c, idx }))
          .filter((c) => !existingKeys.has(`${year}:${normName(c.name)}`));
        return { year, cohortName, total: candidates.length, missing };
      });
  }, [name, pleDocs, items]);

  const totalMissingFromPle = pleSyncCohorts.reduce((acc, c) => acc + c.missing.length, 0);

  const pioneerCohorts = useMemo(() => {
    if (name !== 'pioneers' || !items) return [];
    return Array.from(new Set(items.map((i) => i.cohort).filter(Boolean))).sort().reverse();
  }, [name, items]);

  const syncFromPle = async (targetYear = null) => {
    if (syncing || !pleSyncCohorts.length) return;
    const cohortsToSync = targetYear
      ? pleSyncCohorts.filter((c) => c.year === targetYear)
      : pleSyncCohorts;
    const ops = [];
    cohortsToSync.forEach((cCohort) => {
      cCohort.missing.forEach((c) => {
        const docId = `ple-${cCohort.year}-${String(c.idx + 1).padStart(2, '0')}-${slugOf(c.name)}`;
        ops.push(
          setDoc(doc(db, 'pioneers', docId), {
            name: c.name,
            cohort: cCohort.cohortName,
            aggregate: c.agg ? `${c.agg} Agg. (${c.div})` : c.div,
            secondarySchool: '',
            olevelPerformance: '',
            story: c.agg
              ? `Achieved ${c.agg} aggregates (${c.div}) in the ${cCohort.year} Primary Leaving Examinations at St. Lucia Learning Centre.`
              : `Completed Primary Seven (${c.div}) in ${cCohort.year} at St. Lucia Learning Centre.`,
            photo: '',
            displayOrder: c.idx + 1,
            featured: c.idx < 3,
            published: true,
            updatedAt: serverTimestamp(),
          })
        );
      });
    });
    if (!ops.length) {
      setToast('All P.L.E. candidates are already in Pioneers & Alumni.');
      return;
    }
    setSyncing(true);
    try {
      await Promise.all(ops);
      setToast(`Imported ${ops.length} pupil${ops.length === 1 ? '' : 's'} from P.L.E. Results! Top 3 are featured, and you can edit their schools anytime.`);
    } catch {
      setToast('Could not sync from P.L.E. Results. Please check your internet and try again.');
    }
    setSyncing(false);
  };

  const handleBulkUpload = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f && f.type.startsWith('image/'));
    if (!files.length || bulkStatus) return;
    let uploaded = 0;
    const cat = bulkCategory.trim();
    for (let i = 0; i < files.length; i++) {
      setBulkStatus({ current: i + 1, total: files.length, pct: 0 });
      try {
        const res = await uploadPhoto(files[i], (pct) => setBulkStatus({ current: i + 1, total: files.length, pct }));
        await addDoc(collection(db, 'gallery'), {
          image: res.url,
          caption: '',
          category: cat,
          featured: false,
          published: true,
          updatedAt: serverTimestamp(),
        });
        uploaded += 1;
      } catch {
        // continue
      }
    }
    setBulkStatus(null);
    if (bulkInputRef.current) bulkInputRef.current.value = '';
    setToast(
      uploaded > 0
        ? `Uploaded ${uploaded} of ${files.length} photo${files.length === 1 ? '' : 's'} straight to your Gallery!`
        : 'Could not upload those photos. Please check your internet and try again.'
    );
  };

  bulkHandlerRef.current = handleBulkUpload;

  useEffect(() => {
    if (name !== 'gallery' || editing || removing) return undefined;
    const onPaste = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const files = extractClipboardImages(e.clipboardData);
      if (files.length) {
        e.preventDefault();
        bulkHandlerRef.current?.(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [name, editing, removing]);

  const handleBulkPasteClick = async () => {
    if (bulkStatus) return;
    if (!navigator.clipboard?.read) {
      setToast('Click anywhere on this page and press ⌘V (or Ctrl+V) to paste your copied photo!');
      return;
    }
    try {
      const clipItems = await navigator.clipboard.read();
      const files = [];
      for (const item of clipItems) {
        const imgType = item.types.find((t) => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          const ext = imgType.split('/')[1] || 'png';
          files.push(new File([blob], `pasted-photo.${ext}`, { type: imgType }));
        }
      }
      if (files.length) {
        await handleBulkUpload(files);
      } else {
        setToast('No copied photo found in clipboard. Copy an image first, then press ⌘V.');
      }
    } catch {
      setToast('Click anywhere outside the text box and press ⌘V (or Ctrl+V) to paste your copied photo!');
    }
  };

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
      if (name === 'pioneers' && cohortFilter !== 'all' && it.cohort !== cohortFilter) return false;
      if (!q) return true;
      return `${it[schema.titleKey] || ''} ${it.title || ''} ${it.caption || ''} ${it.category || ''} ${it.location || ''} ${it.summary || ''} ${it.cohort || ''} ${it.secondarySchool || ''} ${it.olevelPerformance || ''}`.toLowerCase().includes(q);
    });
  }, [sorted, filter, cohortFilter, search, schema, name]);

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

  const titleOf = (it) =>
    it[schema.titleKey] || it.title || it.category || (name === 'gallery' ? 'School photo' : 'Untitled');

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

      {/* MULTI-PHOTO & PASTE QUICK UPLOAD FOR GALLERY */}
      {name === 'gallery' && (
        <section className="rounded-2xl border border-brand-green/25 bg-[#EAF4ED] p-5 shadow-xs">
          <input
            ref={bulkInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => handleBulkUpload(e.target.files)}
          />
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-green">
                <Images size={14} /> Fast Multi-Photo & Paste Upload
              </p>
              <h2 className="disp mt-1 text-lg font-semibold text-[#142119]">
                Choose multiple photos or press ⌘V to paste
              </h2>
              <p className="mt-1 max-w-xl text-xs sm:text-sm text-[#4A5D52]">
                Copy any photo/screenshot (⌘C) and press <b>⌘V</b> anywhere here, click <b>Paste photo</b>, or choose multiple files at once—no title or date needed.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <input
                list="gallery-bulk-cats"
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value)}
                maxLength={30}
                placeholder="Category (optional)"
                disabled={Boolean(bulkStatus)}
                className="w-44 sm:w-48 rounded-full border border-black/15 bg-white px-4 py-2 text-sm text-[#142119] outline-none focus:border-brand-green"
              />
              <datalist id="gallery-bulk-cats">
                {['Campus & Facilities', 'Study Tours', 'Sports & Swimming', 'Events & Trophies', 'Hospital Outreach'].map((c) => <option key={c} value={c} />)}
              </datalist>
              <button
                type="button"
                disabled={Boolean(bulkStatus)}
                onClick={handleBulkPasteClick}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-green/35 bg-white px-4 py-2.5 text-sm font-bold text-brand-green shadow-xs hover:bg-brand-green hover:text-white disabled:opacity-60"
              >
                <Clipboard size={15} /> Paste photo
              </button>
              <button
                type="button"
                disabled={Boolean(bulkStatus)}
                onClick={() => bulkInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-brand-darkGreen disabled:opacity-60"
              >
                <Images size={15} />
                {bulkStatus ? `Uploading ${bulkStatus.current}/${bulkStatus.total} (${bulkStatus.pct}%)` : 'Choose photos'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* AUTO-SYNC PANEL FOR PIONEERS & ALUMNI */}
      {name === 'pioneers' && items !== null && (
        <section className="rounded-2xl border border-brand-green/25 bg-[#EAF4ED] p-5 shadow-xs">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-green">
                <RefreshCw size={13} /> Auto-import from P.L.E. Results
              </p>
              <h2 className="disp mt-1 text-lg font-semibold text-[#142119]">
                {pleSyncCohorts.length === 0
                  ? 'No P.L.E. candidate lists found yet'
                  : totalMissingFromPle > 0
                    ? `${totalMissingFromPle} pupil${totalMissingFromPle === 1 ? '' : 's'} ready to copy from P.L.E. Results`
                    : 'All P.L.E. candidates are synced!'}
              </h2>
              <p className="mt-1 max-w-2xl text-xs sm:text-sm text-[#4A5D52]">
                {pleSyncCohorts.length === 0
                  ? 'First save your exam year and candidate list under “P.L.E. Results” in the sidebar, then come back here to copy all pupils with one click.'
                  : 'Imports Full Name, Cohort, Position & P.L.E. Score automatically without touching any pupils you have already edited.'}
              </p>
            </div>

            {pleSyncCohorts.length > 0 && (
              <div className="flex flex-wrap gap-2 shrink-0">
                {pleSyncCohorts.map((c) => (
                  <button
                    key={c.year}
                    type="button"
                    disabled={syncing || c.missing.length === 0}
                    onClick={() => syncFromPle(c.year)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                      c.missing.length > 0
                        ? 'bg-white border border-brand-green/30 text-brand-green hover:bg-brand-green hover:text-white shadow-xs'
                        : 'bg-white/60 border border-black/10 text-[#4A5D52] opacity-70 cursor-default'
                    }`}
                  >
                    {c.missing.length > 0 ? `Import ${c.year} (${c.missing.length} new)` : `✓ ${c.year} synced (${c.total})`}
                  </button>
                ))}
                {totalMissingFromPle > 0 && (
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={() => syncFromPle(null)}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-brand-darkGreen disabled:opacity-50"
                  >
                    <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} /> {syncing ? 'Importing...' : `Sync All (${totalMissingFromPle})`}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {items && items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-2.5 shadow-xs">
          <div role="tablist" aria-label="Filter items" className="inline-flex rounded-xl bg-[#EEF3EF] p-1">
            {[['all', `All (${sorted.length})`], ['live', `Published (${liveCount})`], ['hidden', `Hidden (${hiddenCount})`]].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${filter === k ? 'bg-brand-green text-white shadow-xs' : 'text-[#4A5D52] hover:text-[#142119]'}`}>{l}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {name === 'pioneers' && pioneerCohorts.length > 1 && (
              <select
                aria-label="Filter by cohort"
                value={cohortFilter}
                onChange={(e) => setCohortFilter(e.target.value)}
                className="rounded-xl border border-black/10 bg-[#FAF8F6] px-3 py-2 text-sm font-medium text-[#142119] outline-none transition focus:border-brand-green focus:bg-white"
              >
                <option value="all">All cohorts ({sorted.length})</option>
                {pioneerCohorts.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
            <label className="relative block flex-1 sm:w-64">
              <span className="sr-only">Search {schema.label}</span>
              <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5D52]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${schema.label.toLowerCase()}...`} className="w-full rounded-xl border border-black/10 bg-[#FAF8F6] py-2 pl-9 pr-3 text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100" />
            </label>
          </div>
        </div>
      )}

      {loadError && <p role="alert" className="rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-brand-orange">{loadError}</p>}
      {items === null && !loadError && <div className="mt-10 flex justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-green/20 border-t-brand-green" /></div>}

      {items && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-brand-green/30 bg-white px-6 py-12 text-center shadow-xs">
          <p className="disp text-xl font-semibold text-[#142119]">No saved {schema.label.toLowerCase()} in database yet</p>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#4A5D52]">
            {name === 'pioneers' && totalMissingFromPle > 0
              ? `We found ${totalMissingFromPle} pupils in your P.L.E. Results! Click “Sync All” above to import them automatically, or load the starter examples.`
              : name === 'gallery'
                ? 'Press ⌘V to paste a copied photo, click “Choose photos” above to upload multiple files at once, or click “Add photo”.'
                : 'The public website is currently showing preview examples. Load those starter examples right into Admin so they stay visible alongside your real posts until you edit or delete them!'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {name === 'pioneers' && totalMissingFromPle > 0 && (
              <button onClick={() => syncFromPle(null)} disabled={syncing} className="inline-flex items-center gap-2 rounded-full bg-brand-green px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-brand-darkGreen disabled:opacity-50">
                <RefreshCw size={15} /> Import {totalMissingFromPle} from P.L.E. Results
              </button>
            )}
            {samples.length > 0 && (
              <button onClick={importSamples} disabled={seeding} className="inline-flex items-center gap-2 rounded-full border border-brand-green/30 bg-[#EEF5F0] px-6 py-2.5 text-sm font-bold text-brand-green shadow-xs hover:bg-brand-green hover:text-white disabled:opacity-50">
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
            const needsPlacement = name === 'pioneers' && !String(it.secondarySchool || '').trim() && !String(it.olevelPerformance || '').trim();
            const orderNum = name === 'pioneers' && (it.displayOrder || it.displayOrder === 0) ? `#${it.displayOrder}` : null;
            return (
              <li key={it.id} className="group flex items-center gap-4 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_2px_10px_rgba(20,33,25,0.03)] transition-all hover:border-brand-green/35 hover:shadow-md">
                {thumb && <img src={cdn(thumb, 240)} alt="" className="hidden h-14 w-20 shrink-0 rounded-xl object-cover sm:block" />}
                <div className="min-w-0 flex-1">
                  <p className="disp truncate text-[17px] font-semibold text-[#142119]">{titleOf(it)}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#4A5D52]">
                    {metaText && <span className="font-medium">{metaText}</span>}
                    {orderNum && <span className="rounded-md bg-stone-100 px-2 py-0.5 font-bold text-brand-ink">{orderNum}</span>}
                    {it.category && <span className="rounded-full bg-[#FFF2E6] px-2.5 py-0.5 font-semibold text-brand-orange">{it.category}</span>}
                    {it.aggregate && <span className="rounded-full bg-[#FFF2E6] px-2.5 py-0.5 font-semibold text-brand-orange">{it.aggregate}</span>}
                    {it.secondarySchool && <span className="font-medium text-brand-green">→ {it.secondarySchool}</span>}
                    {it.olevelPerformance && <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">{it.olevelPerformance}</span>}
                    {needsPlacement && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-900">Needs school & O-Level</span>}
                    {it.featured && <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 font-bold text-[#142119]"><Star size={11} /> Top 3 Card</span>}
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
            <p className="mt-2 text-sm text-[#4A5D52]">“{String(titleOf(removing)).slice(0, 80)}” will be removed permanently. To hide it instead, edit it and switch off “Show on the website”.</p>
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