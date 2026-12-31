// src/admin/PhotoUploader.jsx
import { useRef, useState } from 'react';
import { ImagePlus, Trash2, RefreshCw, Clipboard } from 'lucide-react';
import { uploadPhoto, cdn } from '../lib/cloudinary';

function extractClipboardImage(clipboardData) {
  if (!clipboardData) return null;
  if (clipboardData.files?.length) {
    const file = Array.from(clipboardData.files).find((f) => f && f.type.startsWith('image/'));
    if (file) return file;
  }
  if (clipboardData.items?.length) {
    for (const item of Array.from(clipboardData.items)) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) return file;
      }
    }
  }
  return null;
}

export default function PhotoUploader({ value, alt = '', onChange, onAltChange, label = 'Photo', aspect = '16/10', compact = false }) {
  const input = useRef(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [broken, setBroken] = useState(false);
  const busy = progress !== null;

  const pick = async (file) => {
    if (!file || busy) return;
    setError(''); setBroken(false); setProgress(0);
    try {
      const r = await uploadPhoto(file, setProgress);
      onChange(r.url);
    } catch (e) {
      setError(e.message || 'The upload failed. Please try again.');
    } finally {
      setProgress(null);
      if (input.current) input.current.value = '';
    }
  };

  const handlePasteEvent = (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const file = extractClipboardImage(e.clipboardData);
    if (file) {
      e.preventDefault();
      pick(file);
    }
  };

  const handlePasteClick = async () => {
    if (busy) return;
    setError('');
    if (!navigator.clipboard?.read) {
      setError('Click this photo box and press ⌘V (or Ctrl+V) to paste your copied image.');
      return;
    }
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          const ext = imgType.split('/')[1] || 'png';
          await pick(new File([blob], `pasted-photo.${ext}`, { type: imgType }));
          return;
        }
      }
      setError('No copied photo found in your clipboard. Copy an image first, then press Paste or ⌘V.');
    } catch {
      setError('Browser blocked the Paste button—click this box and press ⌘V (or Ctrl+V) directly.');
    }
  };

  const dropBox = (
    <div
      style={{ aspectRatio: aspect }}
      className={`relative overflow-hidden rounded-xl border-2 border-dashed transition-colors ${compact ? 'w-full sm:w-44 shrink-0' : 'w-full max-w-md'} ${drag ? 'border-brand-orange bg-orange-50' : 'border-black/25 bg-[#F8FAF8]'}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
    >
      {value && !broken ? (
        <img src={cdn(value, compact ? 500 : 900)} alt={alt} onError={() => setBroken(true)} className="h-full w-full object-cover" />
      ) : (
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-center text-[#4A5D52] focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-emerald-300">
          <span className={`flex items-center justify-center rounded-full border border-brand-green/20 bg-[#D6E7DC] text-brand-green ${compact ? 'h-9 w-9' : 'h-12 w-12'}`}><ImagePlus size={compact ? 18 : 22} /></span>
          <span className={`${compact ? 'text-xs' : 'text-sm'} font-semibold text-[#142119]`}>{broken ? 'Photo broken. Pick another.' : compact ? 'Choose or paste (⌘V)' : 'Choose, drag, or paste (⌘V) a photo'}</span>
          {!compact && <span className="text-xs">JPG, PNG or WebP. Big phone photos are shrunk automatically.</span>}
        </button>
      )}
      {busy && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F8FAF8]/90 backdrop-blur-xs" role="status" aria-live="polite">
          <span className="text-xs font-semibold">Uploading {progress}%</span>
          <span className="h-1.5 w-3/4 max-w-xs overflow-hidden rounded-full bg-black/15"><span style={{ width: `${progress}%` }} className="block h-full rounded-full bg-brand-orange transition-all" /></span>
        </div>
      )}
    </div>
  );

  const pasteBtn = (
    <button type="button" onClick={handlePasteClick} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-brand-green/30 bg-[#F8FAF8] px-3.5 py-1.5 text-xs font-semibold text-brand-green shadow-xs transition-colors hover:bg-brand-green hover:text-white disabled:opacity-50">
      <Clipboard size={13} /> Paste
    </button>
  );

  const actions = value ? (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-brand-green/30 bg-[#F8FAF8] px-3.5 py-1.5 text-xs font-semibold text-brand-green shadow-xs transition-colors hover:bg-brand-green hover:text-white disabled:opacity-50"><RefreshCw size={13} /> Replace</button>
      {pasteBtn}
      <button type="button" onClick={() => { onChange(''); setBroken(false); }} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#F8FAF8] px-3.5 py-1.5 text-xs font-semibold text-[#4A5D52] shadow-xs transition-colors hover:border-brand-orange hover:text-brand-orange disabled:opacity-50"><Trash2 size={13} /> Remove</button>
    </div>
  ) : (
    <div className="flex flex-wrap gap-2">{pasteBtn}</div>
  );

  return (
    <div className="min-w-0 w-full outline-none" tabIndex={-1} onPaste={handlePasteEvent}>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A5D52]">{label}</span>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files?.[0])} />

      {compact ? (
        <div className="flex flex-col gap-3 rounded-xl border border-black/15 bg-[#E6ECE7] p-3 sm:flex-row sm:items-center min-w-0">
          {dropBox}
          <div className="space-y-2 min-w-0">
            {actions}
            <p className="text-xs text-[#4A5D52]">
              {value
                ? 'Tap Replace, Paste, or drag a new photo onto the preview to swap it.'
                : 'Drag & drop, tap the box, or copy an image and press Paste (⌘V).'}
            </p>
          </div>
        </div>
      ) : (
        <>
          {dropBox}
          <div className="mt-3">{actions}</div>
        </>
      )}

      {error && <p role="alert" className="mt-3 rounded-xl border border-brand-orange/30 bg-orange-50 px-4 py-3 text-sm font-semibold text-brand-orange">{error}</p>}

      {onAltChange && (
        <label className="mt-4 block min-w-0">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A5D52]">Describe the photo</span>
          <input value={alt} onChange={(e) => onAltChange(e.target.value)} maxLength={140} placeholder="For example: Pupils running a relay race on sports day" className="w-full min-w-0 box-border rounded-xl border border-black/15 bg-[#E6ECE7] px-3.5 py-3 text-base text-[#142119] outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100" />
          <span className="mt-1 block text-xs text-[#4A5D52]">Helps visitors who cannot see the photo, and helps Google understand it.</span>
        </label>
      )}
    </div>
  );
}