import { Link } from 'react-router-dom';
import { useLang } from '../context/language';

export default function Hero() {
  const { t } = useLang();
  return (
    <section className="bg-dark-radial px-5 pt-28 pb-16 md:pt-36">
      <div className="reveal max-w-6xl mx-auto grid gap-8 md:gap-14 md:grid-cols-2 items-center">
        <div className="coach-stack text-center md:text-start">
          <p className="eyebrow">{t('الدكتورة كوتش حنان خالد', 'Dr. Hanan Khalid · Fitness coach')}</p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold !leading-snug text-balance">
            {t('تتمرّنين في بيتكِ أو ناديكِ، وأنا أتابعكِ بنفسي', 'Train at home or your gym with my personal guidance')}
          </h1>
          <p className="text-lg">{t('نختار هدفكِ معًا، وأرتّب لكِ خطة تدريب وتغذية تناسب يومكِ. أتابع معكِ الأداء عن بُعد ونعدّل الجدول مع تقدّمكِ.', 'We’ll choose your focus together. I’ll plan workouts and meals for your routine, review your technique online and adjust your program as you progress.')}</p>
          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
            <Link className="btn-primary" to="/subscribe">{t('ابدئي تقييمكِ الشخصي', 'Start my assessment')}</Link>
            <a className="btn-secondary" href="#pricing">{t('عرض الباقات', 'View plans')}</a>
          </div>
        </div>
        <img src="/hanan.webp" srcSet="/hanan-small.webp 480w, /hanan.webp 960w" sizes="(max-width: 768px) 94vw, 544px"
          className="w-full rounded-4xl aspect-square object-cover" alt={t('الدكتورة حنان خالد', 'Dr. Hanan Khalid')} />
      </div>
    </section>
  );
}
