import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLang } from '../context/language';
import type { PricingTier } from '../types';
import WizardTopBar from './WizardTopBar';
import LanguageToggle from './LanguageToggle';
import Welcome from './onboarding/Welcome';
import Questions from './onboarding/Questions';
import Analysis from './onboarding/Analysis';
import Review from './onboarding/Review';
import Order from './onboarding/Order';
import { assessmentDetails, initialAnswers, phoneNumber, questionError, steps, type Step, type Answers } from '../lib/assessment';
import { UUID_PATTERN, validateRegistration } from '../../supabase/functions/_shared/registration';
import { clearSubmissionAttempt, registrationStorage, sendRegistrationRequest, submissionIdFor } from '../lib/registration';

const SECURE_REGISTRATION_ENDPOINT = import.meta.env.VITE_REGISTRATION_ENDPOINT?.trim()
  || 'https://jajwrjblsbdfbhbrfyku.supabase.co/functions/v1/submit-registration';

interface WizardProps {
  onComplete?: () => void;
}

export default function WizardOnboarding({ onComplete }: WizardProps) {
  const { lang, t, dir } = useLang();
  const { planId: routePlanId } = useParams();
  const [params] = useSearchParams();
  const [answers, setAnswers] = useState(() => initialAnswers(params));
  const [step, setStep] = useState<Step | 'welcome' | 'analysis' | 'review' | 'confirm' | 'success'>('welcome');
  const [original, setOriginal] = useState<Answers | null>(null);
  const [chosen, setChosen] = useState<PricingTier | null>(null);
  const [registrationId, setRegistrationId] = useState('');
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const submitting = useRef(false);
  const attempt = useRef<{ payload: string; id: string } | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const showReview = useCallback(() => setStep('review'), []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    content.current?.focus({ preventScroll: true });
  }, [step]);

  function update(changes: Partial<Answers>) {
    setErrorMsg('');
    setAnswers(current => ({ ...current, ...changes }));
  }

  // Keep the same attempt ID after timeouts so a saved request is never inserted twice.
  const submitRegistration = async (chosenTier: PricingTier) => {
    if (submitting.current) return;
    submitting.current = true;
    setLoadingSubmit(true);
    setErrorMsg('');
    const parsedPhone = phoneNumber(answers);
    const payload = {
      firstName: answers.firstName.trim(), age: answers.age, country: answers.country.trim(),
      phoneCountryCode: answers.phoneCountry.code, phoneCountryName: answers.phoneCountry.name,
      phone: parsedPhone?.number || '', instagram: answers.instagram, preferredContact: answers.preferredContact,
      height: answers.height, weight: answers.weight, pathId: answers.pathId,
      trainingLocation: answers.trainingLocation, experienceLevel: answers.experienceLevel,
      trainingDays: answers.trainingDays, lifestyle: answers.lifestyle,
      healthIssues: answers.hasCondition === 'yes' ? answers.healthIssues.trim() : 'لا يوجد',
      medications: answers.takesMedication === 'yes' ? answers.medications.trim() : 'لا يوجد',
      assessment: assessmentDetails(answers),
      selectedPlan: { id: chosenTier.id, name: chosenTier.name, priceSAR: chosenTier.priceSAR, duration: chosenTier.duration },
      language: lang, website: answers.website,
    };
    let requestStarted = false;
    try {
      if (!parsedPhone || !validateRegistration(payload).ok) {
        setErrorMsg(t('يرجى مراجعة الإجابات ووسائل التواصل قبل اعتماد الطلب.', 'Please review your answers and contact details before confirming.'));
        return;
      }
      const serialized = JSON.stringify(payload);
      const storage = registrationStorage();
      if (attempt.current?.payload !== serialized) {
        attempt.current = { payload: serialized, id: await submissionIdFor(payload, storage) };
      }
      requestStarted = true;
      const { response: res, result } = await sendRegistrationRequest(SECURE_REGISTRATION_ENDPOINT,
        { ...payload, submissionId: attempt.current.id });
      if (res.ok && result?.success === true && typeof result.registrationId === 'string' && UUID_PATTERN.test(result.registrationId)) {
        setRegistrationId(result.registrationId);
        clearSubmissionAttempt(storage);
        setStep('success');
        onComplete?.();
      } else if (res.status === 429) {
        setErrorMsg(t('وصلتِ إلى الحد المسموح من الطلبات. يرجى الانتظار عشر دقائق قبل المحاولة.', 'The submission limit has been reached. Please wait ten minutes before trying again.'));
      } else if (res.status === 400 || res.status === 415 || res.status === 413) {
        setErrorMsg(t('يرجى مراجعة البيانات المدخلة وأطوال النصوص ثم المحاولة مجدداً.', 'Please review your information and text lengths, then try again.'));
      } else if (res.status === 409) {
        attempt.current = null;
        clearSubmissionAttempt(storage);
        setErrorMsg(t('تغيرت بيانات المحاولة السابقة. يرجى اعتماد البيانات مرة أخرى.', 'The previous attempt has different details. Please confirm your information again.'));
      } else {
        setErrorMsg(t('تعذر تأكيد حفظ طلبكِ حالياً. يمكنكِ إعادة المحاولة بنفس البيانات.', 'We could not confirm your registration yet. You can retry with the same details.'));
      }
    } catch (error) {
      if (!requestStarted) {
        setErrorMsg(t('تعذر تجهيز الطلب على هذا المتصفح. حدّثي الصفحة ثم أعيدي المحاولة.', 'We could not prepare the request in this browser. Refresh the page and try again.'));
      } else if (error instanceof Error && error.name === 'TimeoutError') {
        setErrorMsg(t('انتهت مهلة انتظار تأكيد حفظ الطلب. أعيدي المحاولة بنفس البيانات لتأكيد النتيجة.', 'The confirmation timed out. Retry with the same details to confirm the result.'));
      } else {
        setErrorMsg(t('تعذر الاتصال بخدمة التسجيل لتأكيد النتيجة. أعيدي المحاولة بنفس البيانات.', 'We could not reach the registration service to confirm the result. Retry with the same details.'));
      }
    } finally {
      submitting.current = false;
      setLoadingSubmit(false);
    }
  };

  if (step === 'welcome') return <Welcome start={() => setStep('about')} />;

  function edit(key: Step) {
    setOriginal(answers);
    setStep(key);
  }

  function renderContent() {
    if (step === 'analysis') return <Analysis finish={showReview} />;
    if (step === 'review') return <>
      <WizardTopBar onBack={() => edit('contact')} stepLabel={t('تقييمكِ الأولي', 'Your assessment')} percent={100} />
      <Review a={answers} edit={edit} selected={chosen?.id ?? routePlanId} choose={plan => {
        setChosen(plan);
        setStep('confirm');
      }} />
    </>;
    if ((step === 'confirm' || step === 'success') && chosen) return <>
      {step === 'confirm' ? <WizardTopBar stepLabel={t('تأكيد الطلب', 'Confirmation')} percent={100}
        disabled={loadingSubmit} showProgress={false} onBack={() => { setErrorMsg(''); showReview(); }} />
        : <div className="flex items-center justify-between">
            <Link to="/home" className="coach-link">{t('الرئيسية', 'Home')}</Link><LanguageToggle />
          </div>}
      <Order a={answers} plan={chosen} error={errorMsg} registrationId={registrationId}
        busy={loadingSubmit} submit={() => submitRegistration(chosen)} />
    </>;
    const question = step as Step;
    const index = steps.indexOf(question);

    function previous() {
      setErrorMsg('');
      if (original) {
        setAnswers(original);
        setOriginal(null);
        showReview();
      } else {
        setStep(steps[index - 1] ?? 'welcome');
      }
    }

    function next(changes: Partial<Answers> = {}) {
      const pending = { ...answers, ...changes };
      const error = questionError(question, pending, t);
      if (error) {
        setErrorMsg(error);
        return;
      }
      update(changes);
      if (original) {
        const incomplete = steps.find(key => questionError(key, pending, t));
        if (incomplete) {
          setStep(incomplete);
          return;
        }
        setOriginal(null);
        showReview();
      } else {
        setStep(steps[index + 1] ?? 'analysis');
      }
    }

    const autoStep = (question === 'challenge' && !answers.challenge) || (question === 'routine' && !answers.lifestyle);
    const action = original ? t('احفظي التعديل', 'Save changes')
      : question === 'contact' ? t('عرض تقييمي الأولي', 'See my assessment')
      : question === 'measurements' ? t('تأكيد القياسات', 'Confirm measurements')
      : question === 'about' ? t('تأكيد العمر والمتابعة', 'Confirm age and continue')
      : t('متابعة', 'Continue');
    return <>
      <WizardTopBar onBack={previous} stepLabel={original ? t('تعديل الإجابات', 'Edit answers')
        : t(`الخطوة ${index + 1} من ${steps.length}`, `Step ${index + 1} of ${steps.length}`)}
        percent={Math.round(((index + 1) / steps.length) * 100)} />
      <section className="coach-panel coach-stack" onAnimationEnd={event => {
        const field = event.target as HTMLElement;
        if (field.classList.contains('follow-up') && field.getBoundingClientRect().bottom > window.innerHeight) {
          field.scrollIntoView({ block: 'nearest' });
        }
      }}>
        <div hidden aria-hidden="true">
          <label htmlFor="registration-website">Website</label>
          <input id="registration-website" name="website" type="text" tabIndex={-1} autoComplete="off"
            value={answers.website} onChange={event => update({ website: event.target.value })} />
        </div>
        <Questions step={question} a={answers} update={update} advance={original ? update : next} />
        {errorMsg && <p className="coach-error" role="alert">{errorMsg}</p>}
        {(!autoStep || original) && (
          <button className="coach-button" onClick={() => next()}>{action}<ArrowLeft className="ltr:rotate-180" size={18} /></button>
        )}
      </section>
    </>;
  }

  return (
    <main className="coach-screen" dir={dir}>
      <div key={step} ref={content} tabIndex={-1} className={'coach-flow reveal' + (step === 'review' ? ' coach-wide' : '')}>
        {renderContent()}
      </div>
    </main>
  );
}
