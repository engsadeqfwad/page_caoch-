import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../config/contact';
import LanguageToggle from '../components/LanguageToggle';
import { useLang } from '../context/language';

export default function Privacy() {
  const { t } = useLang();
  return (
    <main className="coach-screen">
      <section className="coach-flow coach-panel coach-stack">
        <LanguageToggle />
        <h1>{t('خصوصية بياناتكِ', 'Your privacy')}</h1>
        <p>{t('تُستخدم إجاباتكِ لإعداد تقييم أولي على جهازكِ. يرسل الموقع طلبكِ عند الضغط على زر التأكيد، بما في ذلك القياسات وبيانات التواصل والتفاصيل الصحية التي أضفتِها.', 'Your answers generate a preliminary assessment on your device. When you confirm, your request includes measurements, contact information and the health notes you entered.')}</p>
        <p>{t('يُحفظ الطلب في قاعدة بيانات Supabase لمراجعته والتواصل معكِ وإعداد البرنامج. يرسل Resend إشعارًا يتضمن بيانات التواصل وملخص التقييم، وتبقى نصوص الحالة الصحية والأدوية في سجل الطلب.', 'Supabase stores your request for review, contact and coaching. Resend sends a notification with contact details and an assessment summary. Health and medication notes stay in the request record.')}</p>
        <p>{t('نتذكّر اختيار اللغة على جهازكِ. ولتفادي تكرار الطلب نستخدم معرّف المحاولة وبصمة للإجابات، ونحفظ بصمة عنوان الاتصال ومعلومات المتصفح مع الطلب.', 'Your language preference is saved on this device. We use an attempt ID and answer fingerprint to prevent duplicates, and store a hashed network address and browser information with the request.')}</p>
        <p>{t('لطلب تعديل بياناتكِ أو حذفها أو الاستفسار عن مدة الاحتفاظ بها، تواصلي معنا برقم الطلب عبر البريد.', 'For corrections, deletion or retention questions, email us with your request ID.')}</p>
        <a className="coach-link" dir="ltr" href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
        <Link to="/home" className="coach-link">{t('الصفحة الرئيسية', 'Home')}</Link>
      </section>
    </main>
  );
}
