import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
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
      <ScrollToTop />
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
    </div>
  );
}