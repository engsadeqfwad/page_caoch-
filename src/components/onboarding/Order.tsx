import { useState } from 'react';
import { CheckCircle2, Copy, MessageCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/language';
import { WHATSAPP_CHAT_URL } from '../../config/contact';
import { choiceLabel, locations } from '../../../supabase/functions/_shared/assessment';
import { phoneNumber, type Answers } from '../../lib/assessment';
import type { PricingTier } from '../../types';
import SubscriptionTermsInfo from '../SubscriptionTermsInfo';

interface Props {
  a: Answers;
  plan: PricingTier;
  registrationId: string;
  busy: boolean;
  submit: () => void;
  error: string;
}

export default function Order({ a, plan, registrationId, busy, submit, error }: Props) {
  const { lang, t } = useLang();
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const name = a.firstName.trim();
  const location = choiceLabel(locations, a.trainingLocation, lang);
  const stages = [
    t('استلام الطلب', 'Request received'),
    t('مراجعة حنان لإجاباتكِ', 'Personal review by Hanan'),
    t('التواصل وتأكيد التفاصيل', 'Contact and confirmation of details'),
    t('تأكيد الدفع', 'Payment confirmation'),
    t('استلام البرنامج وبدء المتابعة', 'Receive your plan and begin coaching'),
  ];
  const message = t(
    `أهلًا كوتش حنان، أتممت طلب الاشتراك في ${plan.name} عن طريق الموقع. رقم طلبي ${registrationId} وأرغب في استكمال التفاصيل.`,
    `Hi Hanan, I submitted a request for ${plan.nameEn} on your website. My request ID is ${registrationId}. I’d like to discuss the next steps.`
  );
  async function copyId() {
    try {
      await navigator.clipboard.writeText(registrationId);
      setCopyState('copied');
    } catch {
      setCopyState('manual');
    }
  }
  return (
    <section className="coach-panel coach-stack">
      {registrationId ? <>
        <CheckCircle2 className="text-emerald-300" size={44} />
        <h2>{name ? t(`وصلني طلبكِ يا ${name}`, `I got your request, ${name}`) : t('وصلني طلبكِ، شكرًا لثقتكِ', 'Thank you, I received your request')}</h2>
        <p>{t('أنا الدكتورة كوتش حنان خالد. سأراجع تفاصيلكِ بنفسي وأتواصل معكِ خلال 24 ساعة لاستكمال تقييمكِ وتفاصيل الاشتراك.', 'I’m Dr. Hanan Khalid. I’ll personally review your answers and contact you within 24 hours to complete your assessment and discuss your plan.')}</p>
      </> : <h2>{t('راجعي طلب اشتراككِ', 'Review your request')}</h2>}
      <dl className="receipt">
        <div><dt>{t('الباقة', 'Plan')}</dt><dd>{t(plan.description, plan.descriptionEn || plan.nameEn)}</dd></div>
        <div><dt>{t('المدة', 'Duration')}</dt><dd>{plan.durationMonths === 2 ? t('شهران', '2 months') : t('ثلاثة أشهر', '3 months')}</dd></div>
        <div><dt>{t('مكان التمرين', 'Location')}</dt><dd>{location}</dd></div>
        <div><dt>{t('المبلغ الإجمالي', 'Total')}</dt><dd>{plan.priceSAR} {t('ريال أو', 'SAR or')} <bdi dir="ltr">${plan.priceUSD}</bdi></dd></div>
        <div><dt>{t('التواصل المفضّل', 'Preferred contact')}</dt><dd>{a.preferredContact === 'instagram' ? t('إنستغرام', 'Instagram') : t('واتساب', 'WhatsApp')} <bdi dir="ltr">{a.preferredContact === 'instagram' ? '@' + a.instagram : phoneNumber(a)?.formatInternational()}</bdi></dd></div>
      </dl>
      {!registrationId ? <>
        <SubscriptionTermsInfo />
        {error && <p className="coach-error" role="alert">{error}</p>}
        <button disabled={busy} className="coach-button" onClick={submit}>
          <Send size={18} />{busy ? t('جارٍ حفظ طلبكِ…', 'Saving…') : t('تأكيد وإرسال طلب الاشتراك', 'Confirm and send request')}
        </button>
      </> : <>
        <div className="order-id">
          <span>{t('رقم الطلب', 'Request ID')}</span>
          <button onClick={copyId}><Copy size={16} />{copyState === 'copied' ? t('تم النسخ', 'Copied') : t('نسخ', 'Copy')}</button>
          <code dir="ltr">{registrationId}</code>
          {copyState === 'manual' && <small>{t('حدّدي الرقم لنسخه يدويًا.', 'Select the ID to copy it manually.')}</small>}
        </div>
        <h3>{t('مراحل الاشتراك', 'What happens next')}</h3>
        <ol className="order-stages">{stages.map((stage, index) =>
          <li key={stage}><span>{index === 0 ? '✓' : index + 1}</span>{stage}</li>)}</ol>
        <p>{a.trainingLocation === 'gym'
          ? t('عند أول تواصل، أخبريني بالأجهزة التي جرّبتِها والحركات التي تودّين مراجعتها.', 'At our first check-in, tell me which machines you’ve tried and which moves you’d like to review.')
          : a.trainingLocation === 'both'
            ? t('فكّري في الأيام المناسبة للنادي حتى نرتّب معها حصص البيت في أسبوعكِ الأول.', 'Think about which gym days fit best so we can plan your first week at home and at the gym.')
            : t('اختاري وقتًا مريحًا في البيت لنرتّب معًا حصّتكِ الأولى.', 'Think of a convenient time for your first home workout.')}</p>
        <a href={WHATSAPP_CHAT_URL + '?text=' + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer" className="coach-button">
          <MessageCircle size={20} />{t('راجعي رسالتكِ في واتساب', 'Preview your WhatsApp message')}
        </a>
        <Link className="coach-link text-center" to="/home">{t('تعرّفي على المدربة وتفاصيل الاشتراك', 'Meet your coach and explore plans')}</Link>
      </>}
    </section>
  );
}
