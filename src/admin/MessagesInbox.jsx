// src/admin/MessagesInbox.jsx
import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { MessageCircle, Phone, Mail, MailOpen, Trash2, X, Inbox, Search } from 'lucide-react';
import { db } from '../firebase';
import { useSiteInfo } from '../lib/site';

const when = (v) => {
  const d = v?.toDate ? v.toDate() : v ? new Date(v) : null;
  return d && !isNaN(d) ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Kampala' }).format(d) : '';
};
const stamp = (m) => { const d = m.createdAt?.toDate ? m.createdAt.toDate() : null; return d ? d.getTime() : 0; };
const waNumber = (p) => {
  const d = String(p || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('256')) return d;
  if (d.startsWith('0')) return `256${d.slice(1)}`;
  return d.length === 9 ? `256${d}` : d;
};
const initialsOf = (name) =>
  String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';

export default function MessagesInbox() {
  const site = useSiteInfo();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(null);
  const [removing, setRemoving] = useState(null);

  useEffect(() => onSnapshot(collection(db, 'messages'),
    (s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    () => setError('Could not load messages. Please check your internet and sign in again.')), []);

  const sorted = useMemo(() => (items ? [...items].sort((a, b) => stamp(b) - stamp(a)) : []), [items]);
  const unread = sorted.filter((m) => m.read === false).length;
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sorted.filter((m) => {
      if (filter === 'unread' && m.read !== false) return false;
      if (!q) return true;
      return `${m.name || ''} ${m.topic || ''} ${m.message || ''} ${m.phone || ''} ${m.email || ''}`.toLowerCase().includes(q);
    });
  }, [sorted, filter, search]);
  const current = open ? sorted.find((m) => m.id === open) : null;

  const view = (m) => { setOpen(m.id); if (m.read === false) updateDoc(doc(db, 'messages', m.id), { read: true }).catch(() => {}); };
  const toggleRead = (m) => updateDoc(doc(db, 'messages', m.id), { read: m.read === false }).catch(() => {});
  const remove = async () => { try { await deleteDoc(doc(db, 'messages', removing.id)); if (open === removing.id) setOpen(null); } catch { /* ignore */ } setRemoving(null); };

  const first = (m) => String(m.name || '').trim().split(' ')[0] || 'there';
  const reply = (m) => `Hello ${first(m)}, thank you for contacting ${site.fullName} (Wabigalo, Mityana) about "${m.topic || 'your question'}". `;

  return (
    <div className="space-y-6 min-w-0">
      <div>
        <h1 className="disp text-3xl font-semibold text-[#142119]">Messages</h1>
        <p className="mt-1 max-w-xl text-sm text-[#4A5D52]">Messages sent by parents from the Contact page. Tap any message to read and reply.</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-[#F3F6F3] p-2.5 shadow-xs">
        <div role="tablist" aria-label="Filter messages" className="inline-flex rounded-xl bg-[#E2EAE4] p-1">
          {[['all', `All (${sorted.length})`], ['unread', `Unread (${unread})`]].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${filter === k ? 'bg-brand-green text-white shadow-xs' : 'text-[#4A5D52] hover:text-[#142119]'}`}>{l}</button>
          ))}
        </div>
        <label className="relative block w-full sm:w-64 min-w-0">
          <span className="sr-only">Search messages</span>
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5D52]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search messages..." className="w-full min-w-0 box-border rounded-xl border border-black/10 bg-white py-2 pl-9 pr-3 text-base sm:text-sm outline-none transition focus:border-brand-green focus:ring-4 focus:ring-emerald-100" />
        </label>
      </div>

      {error && <p role="alert" className="rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-brand-orange">{error}</p>}
      {items === null && !error && <div className="mt-10 flex justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-green/20 border-t-brand-green" /></div>}
      {items && shown.length === 0 && (
        <div className="rounded-2xl border border-dashed border-black/20 bg-[#F3F6F3] px-6 py-12 text-center shadow-xs">
          <Inbox className="mx-auto h-8 w-8 text-brand-green/70" />
          <p className="disp mt-3 text-xl font-semibold">{filter === 'unread' ? 'All caught up!' : search ? 'No matching messages' : 'No messages yet'}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[#4A5D52]">{search ? 'Try clearing your search box.' : 'Messages from the Contact page will appear here.'}</p>
        </div>
      )}

      {shown.length > 0 && (
        <ul className="space-y-2.5 min-w-0">
          {shown.map((m) => {
            const isNew = m.read === false;
            return (
              <li key={m.id} className="min-w-0">
                <button onClick={() => view(m)} className={`flex w-full min-w-0 items-center gap-3.5 sm:gap-4 rounded-2xl border p-4 text-left transition-all hover:border-brand-green/40 hover:shadow-md focus:outline-none ${isNew ? 'border-brand-orange/40 bg-white shadow-sm' : 'border-black/[0.08] bg-[#F3F6F3]'}`}>
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${isNew ? 'bg-brand-orange text-white shadow-md' : 'bg-[#DCE5DF] text-[#4A5D52]'}`}>
                    {initialsOf(m.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <b className={`disp text-[17px] ${isNew ? 'font-semibold text-[#142119]' : 'font-medium text-[#4A5D52]'}`}>{m.name || 'No name'}</b>
                      {isNew && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#142119]">New</span>}
                      {m.topic && <span className="rounded-full bg-[#FFF2E6] px-2.5 py-0.5 text-[11px] font-semibold text-brand-orange">{m.topic}</span>}
                      <span className="ml-auto text-xs text-[#4A5D52]">{when(m.createdAt)}</span>
                    </span>
                    <span className={`mt-1 block truncate text-sm ${isNew ? 'font-medium text-[#142119]' : 'text-[#4A5D52]'}`}>{m.message}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {current && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" onClick={() => setOpen(null)}>
          <div onClick={(e) => e.stopPropagation()} className="adm-slide flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/[0.08] bg-[#F3F6F3] px-5 sm:px-6 py-4">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-orange">Parent message</p>
                <h2 className="disp truncate text-xl font-semibold text-[#142119]">{current.name || 'Message'}</h2>
              </div>
              <button onClick={() => setOpen(null)} aria-label="Close" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-[#4A5D52] hover:border-brand-green hover:text-brand-green"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6">
              <div className="flex flex-wrap items-center gap-2.5">
                {current.topic && <span className="rounded-full bg-[#FFF2E6] px-3 py-1 text-xs font-semibold text-brand-orange">{current.topic}</span>}
                <span className="text-xs font-medium text-[#4A5D52]">{when(current.createdAt)}</span>
              </div>
              <dl className="mt-5 grid gap-3 rounded-2xl border border-black/[0.06] bg-[#F3F6F3] p-4 text-sm sm:grid-cols-2">
                {current.phone && <div><dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">Phone</dt><dd className="mt-0.5 font-semibold text-[#142119]">{current.phone}</dd></div>}
                {current.email && <div><dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A5D52]">Email</dt><dd className="mt-0.5 break-all font-semibold text-[#142119]">{current.email}</dd></div>}
              </dl>
              <div className="mt-5 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-xs">
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[#142119] [overflow-wrap:anywhere]">{current.message}</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {waNumber(current.phone) && <a href={`https://wa.me/${waNumber(current.phone)}?text=${encodeURIComponent(reply(current))}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#1FAF5B] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#178a47]"><MessageCircle size={16} /> Reply on WhatsApp</a>}
                {current.phone && <a href={`tel:${current.phone}`} className="inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-brand-darkGreen"><Phone size={16} /> Call</a>}
                {current.email && <a href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.topic || 'Your message'}`)}&body=${encodeURIComponent(reply(current))}`} className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#F3F6F3] px-5 py-2.5 text-sm font-semibold hover:border-brand-green hover:text-brand-green"><Mail size={16} /> Email</a>}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-black/[0.08] bg-[#F3F6F3] px-5 sm:px-6 py-4">
              <button onClick={() => setRemoving(current)} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-brand-orange hover:bg-orange-50"><Trash2 size={15} /> Delete</button>
              <button onClick={() => { toggleRead(current); setOpen(null); }} className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-green hover:text-brand-green"><MailOpen size={15} /> Mark as unread</button>
            </div>
          </div>
        </div>
      )}

      {removing && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={() => setRemoving(null)}>
          <div role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="disp text-xl font-semibold">Delete this message?</h2>
            <p className="mt-2 text-sm text-[#4A5D52]">The message from {removing.name || 'this person'} will be removed permanently. This cannot be undone.</p>
            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => setRemoving(null)} className="rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-black/5">Keep it</button>
              <button onClick={remove} className="rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-darkOrange">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}