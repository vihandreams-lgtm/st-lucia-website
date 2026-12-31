import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Lazy-load every page and AdminApp so visitors only download the exact page they open
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Academics = lazy(() => import('./pages/Academics'));
const Admissions = lazy(() => import('./pages/Admissions'));
const StudentLife = lazy(() => import('./pages/StudentLife'));
const Gallery = lazy(() => import('./pages/Gallery'));
const News = lazy(() => import('./pages/News'));
const Contact = lazy(() => import('./pages/Contact'));
const AdminApp = lazy(() => import('./admin/AdminApp'));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const id = hash.slice(1);
    let tries = 0;
    const tick = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (tries < 25) {
        tries += 1;
        setTimeout(tick, 60);
      }
    };
    const timer = setTimeout(tick, 80);
    return () => clearTimeout(timer);
  }, [pathname, hash]);
  return null;
}

function BackToTopButton() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      title="Back to top"
      className={`fixed right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-brand-green hover:bg-brand-orange text-white border-2 border-white/90 shadow-xl transition-all duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold ${
        pathname === '/' ? 'bottom-24' : 'bottom-6'
      }`}
    >
      <ArrowUp size={20} strokeWidth={2.5} />
    </button>
  );
}

function NotFound() {
  return (
    <section className="bg-brand-green text-white pt-44 pb-32 px-4 text-center min-h-[70vh]">
      <h1 className="font-serif text-4xl md:text-6xl font-bold">Page not found</h1>
      <p className="mt-4 text-lg text-emerald-50">We could not find that page.</p>
      <Link to="/" className="mt-8 inline-block bg-brand-orange text-white font-bold px-8 py-3 rounded-full hover:bg-brand-darkOrange transition-colors">Back to home</Link>
    </section>
  );
}

const pageLoader = (
  <div className="flex min-h-[70vh] items-center justify-center bg-brand-cream pt-24" role="status" aria-label="Loading page">
    <span className="h-9 w-9 animate-spin rounded-full border-4 border-brand-green/20 border-t-brand-orange" />
  </div>
);

const adminLoader = (
  <div className="flex min-h-screen items-center justify-center bg-[#0B1E15]" role="status" aria-label="Loading Admin Studio">
    <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/25 border-t-amber-300" />
  </div>
);

export default function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <Suspense fallback={adminLoader}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollManager />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={pageLoader}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/academics" element={<Academics />} />
            <Route path="/admissions" element={<Admissions />} />
            <Route path="/student-life" element={<StudentLife />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/news" element={<News />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <BackToTopButton />
    </div>
  );
}