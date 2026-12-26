import { useLang } from '../context/language';
import { REGISTRATION_LIMITS } from '../../supabase/functions/_shared/registration';

export default function SubscriptionTermsInfo() {
  const { t } = useLang();
  return (
    <div className="coach-terms">
      <h3>{t('قبل إرسال الطلب', 'Before you send')}</h3>
      <p>{t('تتواصل حنان معكِ خلال 24 ساعة لمراجعة التفاصيل. يتم الدفع بعد التواصل، ثم ترسل لكِ خطتكِ خلال 24 ساعة من تأكيد الدفع.', 'Hanan will contact you within 24 hours to discuss details. Payment follows that conversation. You’ll receive your plan within 24 hours of payment confirmation.')}</p>
      <p>{t(`المتابعة فردية للنساء من عمر ${REGISTRATION_LIMITS.age.min} سنة، أونلاين يوميًا خلال أوقات عمل المدربة عبر وسيلة التواصل المتفق عليها.`, `For women aged ${REGISTRATION_LIMITS.age.min} and up. Daily personal online support during coaching hours through your agreed channel.`)}</p>
      <details>
        <summary>{t('تفاصيل المتابعة وشروط الاشتراك', 'Coaching details and terms')}</summary>
        <ul className="focus-list">
          <li>{t('تتمرّنين في بيتكِ أو ناديكِ الخاص. تراجع حنان نتائجكِ معكِ وتعدّل خطتكِ كل أسبوع.', 'Train at home or at your own gym. Hanan reviews your progress with you and adjusts your plan every week.')}</li>
          <li>{t('أخبري حنان بأي تعليمات طبية تخصّ النشاط قبل البدء، وابدئي عند استلام جدولكِ وفق ما تتفقان عليه.', 'Share any medical guidance about activity with Hanan before starting. Begin when you receive your schedule as agreed.')}</li>
          <li>{t('البرنامج لاستخدامكِ الشخصي فقط. يُمنع نشره أو مشاركته. تأكيد الدفع يعني موافقتكِ على شروط الاشتراك.', 'The program is for your personal use only. Sharing or publishing it is prohibited. Payment confirms acceptance of these terms.')}</li>
        </ul>
      </details>
      <a className="coach-link" href="/privacy" target="_blank" rel="noopener noreferrer">{t('خصوصية بياناتكِ', 'Your privacy')}</a>
    </div>
  );
}
