import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MapPin, Award, Users, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSiteInfo } from '../lib/site';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About Us', path: '/about' },
  { name: 'PLE & Pioneers', path: '/academics' },
  { name: 'Admissions', path: '/admissions' },
  { name: 'Student Life', path: '/student-life' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'News', path: '/news' },
  { name: 'Contact', path: '/contact' },
];

const css = `
.sl-nav{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.sl-nav .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
`;

export default function Navbar() {
  const site = useSiteInfo();
  const headerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const set = () => document.documentElement.style.setProperty('--nav-h', `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [isOpen]);

  return (
    <header ref={headerRef} className="sl-nav w-full z-50 fixed top-0">
      <style>{css}</style>

      {/* TOP BAR: Deep Forest Green */}
      <div className={`bg-brand-darkGreen text-white text-[11px] md:text-xs font-medium overflow-hidden transition-all duration-300 ${scrolled ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex justify-between items-center gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <span className="flex items-center gap-1.5 truncate"><MapPin size={12} className="text-brand-gold shrink-0" /> <span className="truncate">{site.address}</span></span>
            {site.unebCentre && <span className="hidden md:flex items-center gap-1.5 shrink-0"><Award size={12} className="text-brand-gold" /> UNEB Centre No. {site.unebCentre}</span>}
          </div>
          <div className="flex items-center gap-5 shrink-0">
            {site.sectionsBadge && <span className="hidden sm:flex items-center gap-1.5"><Users size={12} className="text-brand-gold" /> {site.sectionsBadge}</span>}
            <a href={`tel:${site.phoneTel}`} className="flex items-center gap-1.5 hover:text-brand-gold transition-colors">
              <Phone size={12} className="text-brand-gold" /> <span className="hidden sm:inline">Admissions:</span> {site.phone}
            </a>
          </div>
        </div>
      </div>

      {/* MAIN BAR */}
      <div className={`bg-white/95 backdrop-blur-md border-b border-brand-green/10 transition-all duration-300 ${scrolled ? 'shadow-lg shadow-brand-green/5 py-2' : 'py-3'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-3">

          <Link to="/" className="flex shrink-0 items-center gap-2.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/30 rounded-lg">
            <img src={site.logoUrl} alt={`${site.fullName} logo`} className={`object-contain rounded-lg transition-all duration-300 ${scrolled ? 'h-10 w-10' : 'h-11 w-11 md:h-12 md:w-12'}`} />
            <span className="flex flex-col">
              <span className="disp font-bold text-base sm:text-xl text-brand-green leading-tight">
                {site.schoolName} {site.schoolType}
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-brand-orange leading-none mt-0.5">
                Wabigalo, Mityana
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Main">
            {navLinks.map((link) => (
              <NavLink key={link.name} to={link.path} end={link.path === '/'} className={({ isActive }) => `relative group whitespace-nowrap text-[13.5px] font-semibold transition-colors focus:outline-none focus-visible:text-brand-orange ${isActive ? 'text-brand-orange' : 'text-brand-ink hover:text-brand-green'}`}>
                {({ isActive }) => (
                  <>
                    {link.name}
                    <span className={`absolute -bottom-1.5 left-0 h-[2.5px] rounded-full bg-brand-orange transition-all duration-300 ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center shrink-0">
            <Link to="/admissions" className="inline-flex items-center gap-2 whitespace-nowrap bg-brand-orange hover:bg-brand-darkOrange text-white px-5 xl:px-6 py-2.5 rounded-full font-bold text-sm shadow-md shadow-brand-orange/25 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/40">
              Apply now <ArrowRight size={15} />
            </Link>
          </div>

          {/* Mobile button */}
          <button onClick={() => setIsOpen((o) => !o)} aria-label={isOpen ? 'Close menu' : 'Open menu'} aria-expanded={isOpen} className="lg:hidden p-2 rounded-lg text-brand-green hover:bg-brand-mint focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-green/30 shrink-0">
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="lg:hidden fixed inset-x-0 bottom-0 top-[var(--nav-h,88px)] bg-brand-green text-white overflow-y-auto">
            <nav className="px-6 pt-6 pb-10 flex flex-col" aria-label="Mobile">
              <div className="mb-4 pb-4 border-b border-white/15">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-gold block">St. Lucia Learning Centre</span>
                <span className="text-sm text-emerald-100 font-medium">Wabigalo, Mityana</span>
              </div>
              {navLinks.map((link, i) => (
                <motion.div key={link.name} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i + 0.05 }}>
                  <NavLink to={link.path} end={link.path === '/'} className={({ isActive }) => `disp block py-3 text-2xl font-semibold border-b border-white/10 ${isActive ? 'text-brand-gold' : 'text-white'}`}>
                    {link.name}
                  </NavLink>
                </motion.div>
              ))}
              <div className="mt-8 flex flex-col gap-3">
                <Link to="/admissions" className="text-center bg-brand-orange hover:bg-brand-darkOrange text-white px-6 py-4 rounded-full font-bold shadow-lg">Apply now</Link>
                <a href={`tel:${site.phoneTel}`} className="flex items-center justify-center gap-2 border border-white/40 px-6 py-4 rounded-full font-semibold">
                  <Phone size={18} /> Call {site.phone}
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}