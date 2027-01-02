import { useEffect, useState } from 'react';

// While you are still setting up, an EMPTY collection shows the sample content. Set to false when you launch.
const SHOW_SAMPLES_WHEN_EMPTY = true;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v) && typeof v.toDate !== 'function';
export function deepMerge(base, over) {
  if (over === undefined || over === null || over === '') return base;
  if (isObj(base) && isObj(over)) {
    const out = { ...base };
    Object.keys(over).forEach((k) => { out[k] = deepMerge(base[k], over[k]); });
    return out;
  }
  return over;
}
const readCache = (k) => { try { return JSON.parse(localStorage.getItem(`sl:${k}`)); } catch { return null; } };
const writeCache = (k, v) => { try { localStorage.setItem(`sl:${k}`, JSON.stringify(v)); } catch { /* storage full or blocked */ } };
const clearCache = (k) => { try { localStorage.removeItem(`sl:${k}`); } catch { /* ignore */ } };

const serialize = (val) => {
  if (val && typeof val.toDate === 'function') return val.toDate().toISOString();
  if (Array.isArray(val)) return val.map(serialize);
  if (val && typeof val === 'object') {
    const out = {};
    Object.keys(val).forEach((k) => { out[k] = serialize(val[k]); });
    return out;
  }
  return val;
};

async function firestore() {
  const [mod, fs] = await Promise.all([import('../firebase'), import('firebase/firestore')]);
  if (!mod.db) throw new Error('src/firebase.js does not export "db"');
  return { db: mod.db, fs };
}

// ---- a list of items ----
export function useContent(name, fallback = []) {
  const [state, setState] = useState(() => {
    const cached = readCache(`list:${name}`);
    if (Array.isArray(cached) && cached.length > 0) {
      return { items: cached, loading: false, fromSample: false };
    }
    return { items: fallback, loading: true, fromSample: true };
  });

  useEffect(() => {
    let dead = false, off = () => {};
    (async () => {
      try {
        const { db, fs } = await firestore();
        off = fs.onSnapshot(fs.collection(db, name), (snap) => {
          if (dead) return;
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (items.length === 0 && SHOW_SAMPLES_WHEN_EMPTY) {
            clearCache(`list:${name}`);
            setState({ items: fallback, loading: false, fromSample: true });
          } else {
            writeCache(`list:${name}`, serialize(items));
            setState({ items, loading: false, fromSample: false });
          }
        }, () => !dead && setState((s) => ({ ...s, loading: false })));
      } catch (err) {
        console.info(`[content] showing sample "${name}" content:`, err.message);
        if (!dead) setState((s) => ({ ...s, loading: false }));
      }
    })();
    return () => { dead = true; off(); };
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}

// ---- one document (the school's details, or one page's content) ----
function useDocument(path, defaults) {
  const [data, setData] = useState(() => deepMerge(defaults, readCache(path)));
  useEffect(() => {
    let dead = false, off = () => {};
    (async () => {
      try {
        const { db, fs } = await firestore();
        off = fs.onSnapshot(fs.doc(db, ...path.split('/')), (snap) => {
          if (dead || !snap.exists()) return;
          writeCache(path, snap.data());
          setData(deepMerge(defaults, snap.data()));
        }, () => {});
      } catch (err) { console.info(`[content] using built-in "${path}" content:`, err.message); }
    })();
    return () => { dead = true; off(); };
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
}
export const useSite = (defaults) => useDocument('settings/site', defaults);
export const usePage = (name, defaults) => useDocument(`pages/${name}`, defaults);