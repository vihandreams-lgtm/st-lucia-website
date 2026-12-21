// src/admin/AdminApp.jsx
import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import AdminHome from './AdminHome';
import CollectionManager from './CollectionManager';
import MessagesInbox from './MessagesInbox';
import SiteSettings from './SiteSettings';
import PageEditor from './PageEditor';

export default function AdminApp() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    document.title = 'Admin | St. Lucia Learning Centre';
    const m = document.createElement('meta');
    m.name = 'robots'; m.content = 'noindex,nofollow';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u || null)), []);

  if (user === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-green" role="status" aria-label="Loading">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
      </div>
    );
  }
  if (!user) return <AdminLogin />;
  return (
    <Routes>
      <Route element={<AdminLayout user={user} />}>
        <Route index element={<AdminHome />} />
        <Route path="c/:name" element={<CollectionManager />} />
        <Route path="messages" element={<MessagesInbox />} />
        <Route path="details" element={<SiteSettings />} />
        <Route path="pages" element={<PageEditor />} />
        <Route path="*" element={<AdminHome />} />
      </Route>
    </Routes>
  );
}