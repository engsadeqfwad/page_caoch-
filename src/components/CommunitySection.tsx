import { useLang } from '../context/language';

export default function CommunitySection() {
  const { t } = useLang();
  return (
    <section className="bg-dark-900 py-20 px-4">
      <div className="max-w-5xl mx-auto grid gap-8 md:grid-cols-2 items-center">
        <div className="coach-stack">
          <p className="eyebrow">{t('المتابعة اليومية عن بُعد', 'Daily online coaching')}</p>
          <h2 className="section-heading">{t('كيف أتابع تمرينكِ وأنتِ في ناديكِ؟', 'How do I coach you at your gym?')}</h2>
          <p>{t('بعد الحصة تخبرينني بما سار معكِ بسهولة وأين تعثّرتِ. نراجع الأداء معًا ونحدّد ما سنغيّره في تمرينكِ القادم.', 'After training, tell me what went well and what was difficult. We’ll review your form together and decide what to adjust next session.')}</p>
          <p>{t('ويمكنكِ مشاركة إنجازاتكِ والمشاركة في التحديات مع المشتركات في مجتمعنا النسائي الخاص.', 'You can also share milestones and join challenges in our private community for women.')}</p>
        </div>
        <figure className="coach-panel coach-stack">
          <figcaption className="text-sm text-taupe">{t('مثال توضيحي للمحادثة', 'Illustrative coaching conversation')}</figcaption>
          <blockquote className="chat-example">
            <strong>{t('المتدرّبة', 'Member')}</strong>
            {t('كوتش، اليوم ما قدرت أكمل آخر مجموعة بنفس الأداء.', 'Coach, I struggled to keep my form in the last set today.')}
          </blockquote>
          <blockquote className="chat-example coach-reply">
            <strong>{t('حنان', 'Hanan')}</strong>
            {t('خلّينا نراجع الوزن والتكرارات مع بعض. في أي تكرار حسّيتِ الحركة تغيّرت؟ بعدها نحدّد المناسب لكِ في الحصة الجاية.', 'Let’s review the weight and reps. When did the movement start to feel different? We’ll use that to plan your next session.')}
          </blockquote>
        </figure>
      </div>
    </section>
  );
}
