// src/admin/AdminLogin.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-react';
import { auth } from '../firebase';
import { useSiteInfo } from '../lib/site';

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
.adm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.adm .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
`;
const inputCls = 'w-full rounded-xl border border-black/15 bg-[#FAF8F6] px-4 py-3 text-[15px] outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100';

const friendly = (code) => ({
  'auth/invalid-credential': 'That email or password is not correct.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This account has been switched off.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'No internet connection. Please check it and try again.',
}[code] || 'Something went wrong. Please try again.');

export default function AdminLogin() {
  const site = useSiteInfo();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setNote('');
    if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
    setBusy(true);
    try { await signInWithEmailAndPassword(auth, email.trim(), password); }
    catch (err) { setError(friendly(err.code)); setBusy(false); }
  };

  const forgot = async () => {
    setError(''); setNote('');
    if (!email.trim()) { setError('Type your email above first, then press "Forgot password?".'); return; }
    try { await sendPasswordResetEmail(auth, email.trim()); } catch { /* never reveal whether an account exists */ }
    setNote('If that email belongs to the admin account, a reset link is on its way. Check your inbox and spam folder.');
  };

  return (
    <main className="adm relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B2318] px-4 py-10">
      <style>{css}</style>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(25,115,72,0.5),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(234,88,12,0.22),transparent_50%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" aria-hidden="true" />

      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-amber-300">
          <ArrowLeft size={16} /> Back to {site.fullName}
        </Link>

        <form onSubmit={submit} noValidate className="overflow-hidden rounded-3xl bg-white shadow-[0_28px_80px_rgba(0,0,0,0.55)]">
          <div className="border-b border-black/[0.06] bg-gradient-to-r from-[#EEF5F0] to-white px-7 py-6 sm:px-9">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-md ring-1 ring-black/5">
                <img src={site.logoUrl} alt="" className="h-full w-full object-contain rounded-lg" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-[#FFF2E6] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-orange">Admin Studio</span>
                <h1 className="disp mt-1 text-2xl font-semibold leading-tight text-[#142119]">Sign in</h1>
                <p className="text-xs text-[#4A5D52]">{site.fullName} · Wabigalo, Mityana</p>
              </div>
            </div>
          </div>

          <div className="p-7 sm:p-9">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A5D52]">Email</span>
              <input className={inputCls} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
            </label>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A5D52]">Password</span>
              <span className="relative block">
                <input className={`${inputCls} pr-12`} type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#4A5D52] hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </span>
            </label>

            {error && <p role="alert" className="mt-4 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-brand-orange">{error}</p>}
            {note && <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-[#4A5D52]">{note}</p>}

            <button type="submit" disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-green px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-brand-darkGreen focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 disabled:opacity-60">
              {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <LogIn size={17} />} {busy ? 'Signing in' : 'Sign in to Studio'}
            </button>
            <button type="button" onClick={forgot} className="mt-4 w-full text-center text-sm font-semibold text-brand-orange underline-offset-4 hover:underline">Forgot password?</button>
          </div>
        </form>
      </div>
    </main>
  );
}