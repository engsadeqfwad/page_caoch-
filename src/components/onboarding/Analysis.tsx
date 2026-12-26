import { useEffect, useState } from 'react';
import { useLang } from '../../context/language';

export default function Analysis({ finish }: { finish: () => void }) {
  const { t } = useLang();
  const [seconds, setSeconds] = useState(10);
  useEffect(() => {
    const deadline = performance.now() + 10000;
    // Re-align each tick to the original deadline even if the tab was inactive.
    let timer: number;
    function tick() {
      const remaining = deadline - performance.now();
      const value = Math.ceil(remaining / 1000);
      if (value <= 0) return;
      setSeconds(value);
      if (value > 1) timer = window.setTimeout(tick, Math.ceil(remaining - (value - 1) * 1000));
    }
    tick();
    const done = window.setTimeout(finish, 10000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(done);
    };
  }, [finish]);
  return (
    <section className="coach-analysis reveal">
      <div className="countdown" role="timer" aria-label={t('الوقت المتبقي بالثواني', 'Seconds remaining')}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="54" pathLength="100" strokeDasharray="100" strokeDashoffset={seconds * 10} />
        </svg>
        <b key={seconds} className="reveal">{seconds}</b>
        <small>{seconds === 1 ? t('ثانية', 'second') : seconds === 2 ? t('ثانيتان', 'seconds') : t('ثوانٍ', 'seconds')}</small>
      </div>
      <h2>{t('نجهّز تقييمكِ الأولي', 'Preparing your preliminary assessment')}</h2>
      <p role="status">{seconds > 6 ? t('نرتّب أهدافكِ وأولوياتكِ', 'Organizing your goals and priorities')
        : seconds > 3 ? t('نربط مكان التمرين بأيامكِ المتاحة', 'Matching your schedule to your training location')
        : t('نحضّر ملخصكِ وباقات المتابعة', 'Preparing your summary and plans')}</p>
    </section>
  );
}
