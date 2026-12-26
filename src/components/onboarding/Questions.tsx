import { Ruler, Scale, ShieldCheck } from 'lucide-react';
import { useLang } from '../../context/language';
import { paths } from '../../data';
import type { Answers, Update, Step, Place } from '../../lib/assessment';
import { challenges, equipment, goals, gymSupport, levels, lifestyles, locations } from '../../../supabase/functions/_shared/assessment';
import { calculateBmi, REGISTRATION_LIMITS as limits } from '../../../supabase/functions/_shared/registration';
import WheelPicker from '../WheelPicker';
import Contact from './Contact';
import Choices from './Choices';

const pathOptions = paths.map(path => ({ id: path.id, ar: path.title, en: path.titleEn || path.subtitle }));
const binary = [{ id: 'yes', ar: 'نعم', en: 'Yes' }, { id: 'no', ar: 'لا', en: 'No' }];

function toggle(values: string[], id: string) {
  return values.includes(id) ? values.filter(value => value !== id) : [...values, id];
}

const weeklyDays = [2, 3, 4, 5].map(day => ({ id: String(day), ar: String(day), en: String(day) }));

const gymDayOptions = [
  { id: '1', ar: 'يوم واحد', en: '1 day' },
  { id: '2', ar: 'يومان', en: '2 days' },
  { id: '3', ar: '3 أيام', en: '3 days' },
  { id: '4', ar: '4 أيام', en: '4 days' },
];

interface Props {
  step: Step;
  a: Answers;
  update: Update;
  advance: (changes: Partial<Answers>) => void;
}

export default function Questions({ step, a, update, advance }: Props) {
  const { t } = useLang();
  const name = a.firstName.trim();
  const obstacles = a.trainingLocation === 'home' ? challenges.filter(item => item.id !== 'machines') : challenges;
  switch (step) {
    case 'about':
      return <>
        <h2>{t('خلّينا نتعرّف عليكِ', 'Let’s get to know you')}</h2>
        <label className="coach-field">
          {t('اسمكِ الأول (اختياري)', 'First name (optional)')}
          <input className="form-input" dir="auto" autoComplete="given-name" maxLength={limits.firstName}
            value={a.firstName} onChange={event => update({ firstName: event.target.value })} />
        </label>
        <h3 className="text-center">{t('كم عمركِ؟', 'How old are you?')}</h3>
        <div className="max-w-sm mx-auto w-full">
          <WheelPicker value={a.age} min={limits.age.min} max={limits.age.max} onChange={age => update({ age })}
            unit={t('سنة', 'years')} ariaLabel={t('اختيار العمر', 'Select age')} />
        </div>
      </>;
    case 'measurements':
      return <>
        <h2>{t('كم طولكِ ووزنكِ الحالي؟', 'What’s your height and weight?')}</h2>
        <p>{t('حرّكي الأرقام للأعلى أو الأسفل حتى تصلي إلى قياساتكِ.', 'Swipe the numbers up or down to set your measurements.')}</p>
        <div className="grid grid-cols-2 gap-3 md:gap-5">
          <div className="min-w-0 space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-xs md:text-sm font-bold text-cream">
              <Ruler size={16} className="text-gold" />
              <span>{t('الطول', 'Height')}</span>
            </div>
            <WheelPicker
              compact
              value={a.height}
              min={limits.height.min}
              max={limits.height.max}
              onChange={(height) => update({ height })}
              unit={t('سم', 'cm')}
              ariaLabel={t('اختيار الطول', 'Select height')}
            />
          </div>

          <div className="min-w-0 space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-xs md:text-sm font-bold text-cream">
              <Scale size={16} className="text-rose-300" />
              <span>{t('الوزن الحالي', 'Current Weight')}</span>
            </div>
            <WheelPicker
              compact
              value={a.weight}
              min={limits.weight.min}
              max={limits.weight.max}
              onChange={(weight) => update({ weight })}
              unit={t('كجم', 'kg')}
              ariaLabel={t('اختيار الوزن', 'Select weight')}
            />
          </div>
        </div>
        <p className="text-center">{t('مؤشر كتلة الجسم المبدئي', 'Preliminary BMI')} <b dir="ltr">{calculateBmi(a.height, a.weight)}</b></p>
      </>;
    case 'goal':
      return <>
        <h2>{name ? t(`ما هدفكِ يا ${name}؟`, `What’s your goal, ${name}?`) : t('ما هدفكِ الرئيسي؟', 'What’s your main goal?')}</h2>
        <Choices label={t('اختاري مسارًا', 'Choose a path')} options={pathOptions} value={a.pathId}
          choose={pathId => update({ pathId, goal: pathId === a.pathId ? a.goal : '' })} />
        {a.pathId && <div className="reveal follow-up" key={a.pathId}>
          <Choices label={t('ما أولويتكِ في هذا المسار؟', 'What would you like to focus on?')} options={goals[a.pathId]}
            value={a.goal} choose={goal => advance({ goal })} />
        </div>}
      </>;
    case 'place':
      return <>
        <h2>{t('أين تحبّين تتمرّنين؟', 'Where do you like to train?')}</h2>
        <p>{t('أتابعكِ أونلاين بنفس الاهتمام، في البيت أو في ناديكِ.', 'I’ll coach you online wherever you train.')}</p>
        <Choices layout="row" label={t('مكان التمرين', 'Training location')} options={locations} value={a.trainingLocation}
          choose={value => update({ trainingLocation: value as Place, gymDays: value === 'both' ? a.gymDays : 0,
            challenge: value === 'home' && a.challenge === 'machines' ? '' : a.challenge,
            machineExperience: value === 'home' ? '' : a.machineExperience,
            equipment: value === 'gym' ? [] : a.equipment, gymSupport: value === 'home' ? [] : a.gymSupport })} />
        {a.trainingLocation && <div className="reveal follow-up coach-stack" key={a.trainingLocation}>
          {a.trainingLocation !== 'home' && <Choices layout="row" label={t('هل سبق لكِ استخدام أجهزة النادي؟', 'Have you used gym machines before?')}
            options={binary} value={a.machineExperience} choose={machineExperience => update({ machineExperience })} />}
          <p>{t('يمكنكِ اختيار أكثر من إجابة مما يلي.', 'Choose all that apply below.')}</p>
          {a.trainingLocation !== 'gym' && <Choices label={t('بماذا تفضّلين التمرّن في البيت؟', 'What would you like to use at home?')}
            options={equipment} value={a.equipment} choose={id => update({ equipment: toggle(a.equipment, id) })} />}
          {a.trainingLocation !== 'home' && <Choices label={t('أين تحتاجين توجيهي في النادي؟', 'What should we focus on at the gym?')}
            options={gymSupport} value={a.gymSupport} choose={id => update({ gymSupport: toggle(a.gymSupport, id) })} />}
        </div>}
      </>;
    case 'schedule':
      return <>
        <h2>{t('كيف نرتّب أسبوعكِ؟', 'Let’s plan your week')}</h2>
        <Choices label={t('مستواكِ في التمرين', 'Training experience')} layout="row" options={levels}
          value={a.experienceLevel} choose={experienceLevel => update({ experienceLevel })} />
        <Choices layout="row" label={t('كم يومًا يناسبكِ التمرين أسبوعيًا؟', 'How many days can you train each week?')}
          options={weeklyDays} value={String(a.trainingDays)}
          choose={id => update({ trainingDays: Number(id), gymDays: Number(id) > a.gymDays ? a.gymDays : 0 })} />
        {a.trainingLocation === 'both' && a.trainingDays > 0 && <div className="reveal follow-up">
          <Choices layout="row" label={t('كم يومًا منها في النادي؟ والباقي في البيت.', 'How many at the gym? The rest are at home.')}
            options={gymDayOptions.slice(0, a.trainingDays - 1)} value={String(a.gymDays)}
            choose={id => update({ gymDays: Number(id) })} />
        </div>}
      </>;
    case 'routine':
      return <>
        <h2>{t('كيف يمرّ يومكِ عادةً؟', 'What is a typical day like?')}</h2>
        <Choices label={t('اختاري الأقرب لروتينكِ', 'Choose the closest fit')} layout="list" options={lifestyles}
          value={a.lifestyle} choose={lifestyle => advance({ lifestyle })} />
      </>;
    case 'challenge':
      return <>
        <h2>{t('ما أكثر شيء صعُب عليكِ من قبل؟', 'What has been hardest so far?')}</h2>
        <Choices label={t('حتى نبدأ من النقطة التي تحتاجين فيها دعمًا', 'I’ll focus on where you need support')}
          options={obstacles} value={a.challenge} choose={challenge => advance({ challenge })} />
      </>;
    case 'health':
      return <>
        <h2>{t('ما الذي تحبّين أن أراعيه؟', 'What should I take into account?')}</h2>
        <p className="coach-note"><ShieldCheck size={21} />{t('أستخدم هذه التفاصيل عند مراجعة خطتكِ. تُحفظ مع طلبكِ بعد التأكيد فقط.', 'I’ll use these details to review your plan. They’re saved with your request only after confirmation.')}</p>
        <Choices layout="row" label={t('هل لديكِ حالة صحية تودّين إخباري بها؟', 'Any health conditions you’d like to share?')}
          options={binary} value={a.hasCondition} choose={hasCondition => update({ hasCondition, healthIssues: hasCondition === 'no' ? '' : a.healthIssues })} />
        {a.hasCondition === 'yes' && <label className="coach-field reveal follow-up">
          {t('اكتبي ما يهمكِ باختصار', 'A short note about your needs')}
          <textarea dir="auto" className="form-input" rows={2} maxLength={limits.healthIssues} value={a.healthIssues}
            onChange={event => update({ healthIssues: event.target.value })} />
        </label>}
        <Choices layout="row" label={t('هل تتناولين أدوية حاليًا؟', 'Are you taking any medication?')}
          options={binary} value={a.takesMedication} choose={takesMedication => update({ takesMedication, medications: takesMedication === 'no' ? '' : a.medications })} />
        {a.takesMedication === 'yes' && <label className="coach-field reveal follow-up">
          {t('اسم الدواء أو الأدوية', 'Medication names')}
          <input dir="auto" className="form-input" maxLength={limits.medications} value={a.medications}
            onChange={event => update({ medications: event.target.value })} />
        </label>}
        <a className="coach-link" target="_blank" rel="noopener noreferrer" href="/privacy">{t('كيف نستخدم بياناتكِ؟', 'How we use your information')}</a>
      </>;
    case 'contact':
      return <Contact a={a} update={update} />;
  }
}
