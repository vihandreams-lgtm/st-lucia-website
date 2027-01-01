import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone } from 'lucide-react';
import { useSiteInfo } from '../lib/site';

const css = `
.sl-foot{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl-foot .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
`;

function TikTokIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

export default function Footer() {
  const site = useSiteInfo();
  return (
    <footer className="sl-foot bg-white text-brand-ink border-t-4 border-brand-orange">
      <style>{css}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row lg:items-start gap-8 lg:gap-12">

        <div className="shrink-0 max-w-sm">
          <div className="flex items-center gap-3">
            <img src={site.logoUrl} alt={`${site.fullName} logo`} className="h-12 w-12 object-contain rounded-lg" />
            <div>
              <span className="disp text-lg font-semibold text-brand-green leading-tight block">
                {site.schoolName} {site.schoolType}
              </span>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-orange block mt-0.5">
                Wabigalo, Mityana
              </span>
            </div>
          </div>
          <p className="mt-3 text-xs font-semibold text-brand-muted">
            Motto: <span className="italic text-brand-green">“{site.motto}”</span> · Est. {site.foundedYear || '2013'}
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-brand-muted">
            UNEB Centre: <b className="text-brand-ink">{site.unebCentre}</b> · Nursery Reg: {site.nurseryReg} · Primary Reg: {site.primaryReg}
          </p>
          {site.tiktokUrl && (
            <a
              href={site.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3.5 inline-flex items-center gap-2 rounded-full bg-[#142119] hover:bg-brand-orange text-white px-4 py-2 text-xs font-bold shadow-xs transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/30"
            >
              <TikTokIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Follow {site.tiktokHandle} on TikTok</span>
            </a>
          )}
        </div>

        <ul className="flex-1 grid sm:grid-cols-3 gap-6 lg:gap-8 lg:border-l lg:border-brand-green/10 lg:pl-12">
          <li>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`} target="_blank" rel="noreferrer" className="group flex items-start gap-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/30 rounded-lg">
              <span className="shrink-0 w-9 h-9 rounded-full bg-brand-mint group-hover:bg-brand-green flex items-center justify-center transition-colors">
                <MapPin className="w-4 h-4 text-brand-green group-hover:text-white transition-colors" />
              </span>
              <span className="text-sm leading-snug min-w-0">
                <b className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">Location</b>
                <span className="block break-words transition-colors group-hover:text-brand-green">{site.address}</span>
                {site.poBox && <span className="mt-0.5 block break-words text-brand-muted">{site.poBox}</span>}
              </span>
            </a>
          </li>

          <li>
            <a href={`mailto:${site.email}`} className="group flex items-start gap-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/30 rounded-lg">
              <span className="shrink-0 w-9 h-9 rounded-full bg-brand-mint group-hover:bg-brand-green flex items-center justify-center transition-colors">
                <Mail className="w-4 h-4 text-brand-green group-hover:text-white transition-colors" />
              </span>
              <span className="text-sm leading-snug min-w-0">
                <b className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">Email</b>
                <span className="block break-words transition-colors group-hover:text-brand-green">{site.email}</span>
              </span>
            </a>
          </li>

          <li className="flex items-start gap-3">
            <span className="shrink-0 w-9 h-9 rounded-full bg-brand-peach flex items-center justify-center">
              <Phone className="w-4 h-4 text-brand-orange" />
            </span>
            <span className="text-sm leading-snug min-w-0">
              <b className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">Phone</b>
              <a href={`tel:${site.phoneTel}`} className="block font-medium hover:text-brand-green transition-colors">{site.phone}</a>
              {site.secondaryPhone && (
                <a href={`tel:${site.secondaryPhoneTel}`} className="mt-0.5 block text-brand-muted hover:text-brand-green transition-colors">{site.secondaryPhone}</a>
              )}
            </span>
          </li>
        </ul>
      </div>

      <div className="border-t border-brand-green/10 bg-brand-cream/60 py-3.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-brand-muted">
          <p>© {new Date().getFullYear()} St. Lucia Learning Centre (Wabigalo, Mityana). All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <Link to="/about" className="hover:text-brand-green font-medium">About Us</Link>
            <Link to="/academics" className="hover:text-brand-green font-medium">PLE & Pioneers</Link>
            <Link to="/admissions" className="hover:text-brand-green font-medium">Admissions</Link>
            <Link to="/gallery" className="hover:text-brand-green font-medium">Photo Gallery</Link>
            <Link to="/contact" className="hover:text-brand-green font-medium">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}