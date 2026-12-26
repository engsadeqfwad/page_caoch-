import { ArrowLeft, CalendarCheck, Clock3, MessageCircleHeart, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/language';
import LanguageToggle from '../LanguageToggle';
import FloatingWhatsAppButton from '../FloatingWhatsAppButton';

export default function Welcome({ start }: { start: () => void }) {
  const { t } = useLang();
  return (
    <main className="coach-welcome">
      <header className="coach-mast">
        <span>{t('د. حنان خالد', 'Dr. Hanan Khalid')}</span>
        <LanguageToggle />
      </header>
      <div className="coach-intro reveal">
        <figure className="coach-portrait">
          <img src="/hanan.webp" srcSet="/hanan-small.webp 480w, /hanan.webp 960w"
            sizes="(max-width: 760px) 100vw, 480px" fetchPriority="high" alt={t('الدكتورة كوتش حنان خالد', 'Dr. Hanan Khalid, your coach')} />
        </figure>
        <div className="coach-copy">
          <p className="eyebrow">{t('تدريب وتغذية  ·  متابعة فردية أونلاين', 'Personal training & nutrition · Online coaching')}</p>
          <h1>{t('أهلًا بكِ، أنا حنان خالد', 'Welcome, I’m Hanan Khalid')}</h1>
          <p className="intro-text">{t(
            'خلّيني أتعرّف عليكِ، وعلى هدفكِ وكيف يمرّ يومكِ، حتى أرتّب لكِ خطة تناسبكِ وأتابعكِ بنفسي خطوة بخطوة.',
            'Tell me about your goals and daily routine. I’ll build a plan around your life and personally guide you along the way.'
          )}</p>
          <ul className="intro-benefits">
            <li><CalendarCheck />{t('تقييم شخصي لأهدافكِ واحتياجاتكِ', 'A personal assessment of your goals')}</li>
            <li><Utensils />{t('تغذية مرنة وتمارين في بيتكِ أو ناديكِ', 'Flexible meals and workouts at home or your gym')}</li>
            <li><MessageCircleHeart />{t('متابعة يومية معي عن بُعد', 'Daily online check-ins with me')}</li>
          </ul>
          <button className="coach-button" onClick={start}>{t('ابدئي تقييمكِ الشخصي', 'Start my assessment')}<ArrowLeft className="ltr:rotate-180" /></button>
          <p className="intro-time"><Clock3 size={15} />{t('حوالي دقيقتين · راجعي إجاباتكِ والباقات قبل الإرسال', 'About 2 minutes · Review answers and plans before sending')}</p>
          <Link to="/home" className="coach-link">{t('تعرّفي على المدربة وتفاصيل الاشتراك', 'Meet your coach and explore plans')}</Link>
        </div>
      </div>
      <FloatingWhatsAppButton />
    </main>
  );
}
