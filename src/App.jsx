import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Academics from './pages/Academics';
import Admissions from './pages/Admissions';
import StudentLife from './pages/StudentLife';
import Gallery from './pages/Gallery';
import News from './pages/News';
import Contact from './pages/Contact';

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

const adminLoader = (
  <div className="flex min-h-screen items-center justify-center bg-[#0B2318]" role="status" aria-label="Loading">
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
      </main>
      <Footer />
    </div>
  );
}