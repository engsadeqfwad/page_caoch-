import { Link } from 'react-router-dom';
import { useLang } from '../context/language';

export default function FinalCTA() {
  const { t } = useLang();
  return (
    <section className="py-20 px-4 text-center bg-burgundy-gradient">
      <h2 className="section-heading mb-8">{t('جاهزة نرتّب خطتكِ معًا؟', 'Ready to plan your routine together?')}</h2>
      <Link to="/subscribe" className="btn-primary">{t('ابدئي تقييمكِ الشخصي', 'Start my assessment')}</Link>
    </section>
  );
}
