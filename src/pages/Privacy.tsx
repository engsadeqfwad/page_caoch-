import { Link } from 'react-router-dom';
import { CONTACT_EMAIL, WHATSAPP_CHAT_URL, WHATSAPP_NUMBER } from '../config/contact';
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
        <p>{t('لتعديل بياناتكِ أو حذفها أو الاستفسار عن مدة الاحتفاظ بها، أرسلي رقم طلبكِ عبر البريد أو واتساب. يكفي رقم الطلب دون إرسال تفاصيلكِ الصحية.', 'For corrections, deletion or retention questions, send your request ID by email or WhatsApp. You can leave out your health details.')}</p>
        <div className="flex flex-wrap justify-between gap-5">
          <div className="grid gap-1 min-w-0">
            <span>{t('البريد الإلكتروني', 'Email')}</span>
            <a className="coach-link py-2" href={'mailto:' + CONTACT_EMAIL}><bdi dir="ltr">{CONTACT_EMAIL}</bdi></a>
          </div>
          <div className="grid gap-1">
            <span>{t('واتساب', 'WhatsApp')}</span>
            <a className="coach-link py-2" href={WHATSAPP_CHAT_URL} target="_blank" rel="noopener noreferrer"><bdi dir="ltr">{WHATSAPP_NUMBER}</bdi></a>
          </div>
        </div>
        <Link to="/home" className="coach-link">{t('الصفحة الرئيسية', 'Home')}</Link>
      </section>
    </main>
  );
}
