import { lazy, Suspense, useEffect } from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import { useLang } from './context/language';
import SubscribePage from './pages/SubscribePage';
import Privacy from './pages/Privacy';
import './coaching.css';

const HomePage = lazy(() => import('./pages/HomePage'));

export default function App() {
  const { t } = useLang();
  const { pathname } = useLocation();
  useEffect(() => {
    const title = pathname === '/home' ? t('البرامج والباقات', 'Programs and plans')
      : pathname === '/privacy' ? t('خصوصية البيانات', 'Privacy')
      : t('تقييمكِ الشخصي', 'Personal assessment');
    document.title = title + t(' | د. كوتش حنان خالد', ' | Dr. Hanan Khalid');
  }, [pathname, t]);

  return (
    <Suspense fallback={<div role="status" className="coach-screen text-center">{t('جارٍ التحميل…', 'Loading…')}</div>}>
      <Routes>
        <Route path="/" element={<SubscribePage />} />
        <Route path="/subscribe" element={<SubscribePage />} />
        <Route path="/subscribe/:planId" element={<SubscribePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<main className="coach-screen text-center">
          <h1>{t('تعذّر العثور على الصفحة', 'Page not found')}</h1>
          <Link to="/" className="coach-link">{t('العودة للتقييم', 'Back to assessment')}</Link>
        </main>} />
      </Routes>
    </Suspense>
  );
}
