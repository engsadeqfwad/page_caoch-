import { HeartHandshake, PencilLine } from 'lucide-react';
import { challenges, choiceLabel, equipment, goals, gymSupport, levels, lifestyles, locations } from '../../../supabase/functions/_shared/assessment';
import { calculateBmi } from '../../../supabase/functions/_shared/registration';
import { useLang } from '../../context/language';
import { paths } from '../../data';
import { phoneNumber, type Answers, type Step, type Place } from '../../lib/assessment';
import PlanCards from '../PlanCards';
import type { PricingTier } from '../../types';

interface Props {
  a: Answers;
  selected?: string;
  edit: (step: Step) => void;
  choose: (plan: PricingTier) => void;
}

export default function Review({ a, selected, edit, choose }: Props) {
  const { lang, t } = useLang();
  const name = a.firstName.trim();
  const path = paths.find(item => item.id === a.pathId)!;
  const goal = choiceLabel(goals[a.pathId], a.goal, lang);
  const place = a.trainingLocation as Place;
  const location = choiceLabel(locations, place, lang);
  const difficulty = choiceLabel(challenges, a.challenge, lang);
  const level = choiceLabel(levels, a.experienceLevel, lang);
  const routine = choiceLabel(lifestyles, a.lifestyle, lang);
  const tools = a.equipment.map(id => choiceLabel(equipment, id, lang)).join(t('، ', ', '));
  const support = a.gymSupport.map(id => choiceLabel(gymSupport, id, lang)).join(t('، ', ', '));
  const days = a.trainingDays === 2 ? t('يومان', '2 days') : t(`${a.trainingDays} أيام`, `${a.trainingDays} days`);
  const split = place === 'both' ? t(`${a.gymDays} في النادي و${a.trainingDays - a.gymDays} في البيت`, `${a.gymDays} at the gym and ${a.trainingDays - a.gymDays} at home`) : '';
  const phone = phoneNumber(a)?.formatInternational();
  const machineHistory = place === 'home' ? '' : a.machineExperience === 'yes'
    ? t('سبق لي استخدام الأجهزة', 'Used gym machines before')
    : t('أول تجربة مع الأجهزة', 'New to gym machines');
  const focusAdvice: Record<string, string> = {
    balance: t('سنوازن بين تمارين الجزء العلوي والسفلي حسب أولوياتكِ.', 'We’ll balance upper and lower body exercises around your priorities.'),
    strength: t('نتابع الحركات التي أصبحت أسهل، ونحدّد معًا متى نتدرّج في الصعوبة.', 'We’ll track which movements feel easier and when you’re ready to progress.'),
    lower: t('نخصّص وقتًا لعضلات الجزء السفلي ونتابع قوّتكِ في كل حركة.', 'We’ll make time for lower body exercises and track your strength in each movement.'),
    posture: t('نراجع وضعية جسمكِ أثناء الحركة ونختار تمارين يسهل عليكِ تكرارها.', 'We’ll review posture in motion and choose exercises you can repeat comfortably.'),
    overall: t('نراجع انتظام الوجبات وتغيّر الوزن مع تقدّمكِ في التمرين.', 'We’ll review your meal routine and track weight alongside training progress.'),
    muscle: a.pathId === 'fat-loss'
      ? t('سأتابع قوّتكِ في تمارين المقاومة إلى جانب تغيّر المقاسات.', 'We’ll track strength in resistance exercises alongside your measurements.')
      : t('نربط تنظيم وجباتكِ بتقدّمكِ في تمارين المقاومة.', 'We’ll plan meals around your progress in resistance training.'),
    appetite: t('نبدأ بمواعيد وجبات تناسب شهيتكِ ونراجع معًا ما يسهل عليكِ تناوله.', 'We’ll plan meals around your appetite and review which foods work well for you.'),
    fat: t('نراجع معًا اختياراتكِ الغذائية ونتابع المقاسات وأداء التمارين.', 'We’ll review your food choices, measurements and workout performance.'),
    size: t('نتّفق على المقاسات التي تهمّكِ وطريقة متابعة التغيّر فيها.', 'We’ll choose which measurements to track and how to compare them.'),
    fitness: t('نتابع قدرتكِ على إكمال الحصّة ومدة الراحة بين التمارين.', 'We’ll track how you feel through each session and the rest you take between exercises.'),
    tone: t('نجمع بين تمارين المقاومة ومتابعة المقاسات التي تهمّكِ.', 'We’ll combine resistance training with tracking the measurements that matter to you.'),
    glutes: t('نختار حركات تركّز على عضلات الأرداف ونراجع طريقة أدائها معًا.', 'We’ll select glute exercises and review your technique together.'),
    legs: t('نتابع قوّة ساقيكِ وثباتكِ في كل حركة.', 'We’ll track leg strength and stability in each movement.'),
    routine: t('نختار موعدًا سهل التكرار لكل حصة وبديلًا للأيام المزدحمة.', 'We’ll find repeatable training times and a backup for busier days.'),
    meals: t('نختار مواعيد وأفكار وجبات من الأطعمة المتاحة لكِ.', 'We’ll plan mealtimes and meals based on foods you have available.'),
    activity: t('نبحث عن أوقات قصيرة يسهل تخصيصها للحركة خلال يومكِ.', 'We’ll find short opportunities for movement throughout your day.'),
    habits: t('نبدأ بعادة واحدة تناسب احتياجاتكِ ثم نبني عليها معًا.', 'We’ll start with one habit that fits your needs and build from there.'),
  };
  const challengeAdvice: Record<string, string> = {
    consistency: t('نبدأ بخطوات يسهل تكرارها، ونراجع معًا ما يعطّل التزامكِ.', 'We’ll start with repeatable steps and check what gets in your way.'),
    progress: t('نتابع المقاسات والقوة وسهولة أداء الحركات حتى تلاحظي تقدّمكِ.', 'We’ll track measurements, strength and ease of movement to make progress visible.'),
    exercises: t('ستعرفين ترتيب التمارين وهدف كل حركة قبل أن تبدئي.', 'You’ll know the order and purpose of each movement before you start.'),
    machines: t('نراجع إعداد الجهاز وطريقة الحركة، ونختار بديلًا إذا احتجتِ إليه.', 'We’ll review machine setup, technique and alternatives when needed.'),
    food: t('نبني وجباتكِ حول مواعيدكِ والأطعمة التي تحبينها ونختار بدائل سهلة.', 'We’ll build meals around your routine and favorite foods with easy alternatives.'),
    time: t('نحدّد معًا أوقاتًا تناسبكِ ونرتّب بدائل للأيام المزدحمة.', 'We’ll find times that fit and plan alternatives for busy days.'),
    first: t('سأشرح لكِ كل خطوة من أول حصة، ونبني روتينكِ بالتدريج.', 'I’ll walk you through your first session and help you build a routine.'),
  };
  const routineAdvice: Record<string, string> = {
    office: t('نوزّع وجباتكِ حول دوامكِ ونختار مواعيد للحركة خلال يومكِ المكتبي.', 'We’ll plan meals around work and find time to move on desk days.'),
    active: t('نراعي ساعات الوقوف والحركة عند توزيع الحصص وأوقات الراحة.', 'We’ll account for the time you spend on your feet when planning training and rest.'),
    student: t('نختار وجبات يسهل أخذها معكِ ونرتّب الحصص حول دراستكِ.', 'We’ll choose portable meals and schedule sessions around classes.'),
    housewife: t('نرتّب التمارين حول مسؤوليات البيت ونختار وجبات من مطبخكِ.', 'We’ll fit workouts around your home commitments and plan meals from your kitchen.'),
  };
  const rows: [Step, string, string][] = [
    ['about', t('الاسم والعمر', 'Name and age'), [name, t(`${a.age} سنة`, `${a.age} years`)].filter(Boolean).join(' · ')],
    ['measurements', t('قياساتكِ', 'Measurements'), t(`${a.height} سم · ${a.weight} كجم`, `${a.height} cm · ${a.weight} kg`) + ' · BMI ' + calculateBmi(a.height, a.weight)],
    ['goal', t('المسار والهدف', 'Path and focus'), t(path.title, path.titleEn || path.subtitle) + ' · ' + goal],
    ['place', t('المكان والتجهيزات', 'Location and equipment'), [location, tools, machineHistory, support].filter(Boolean).join(' · ')],
    ['schedule', t('المستوى والأسبوع', 'Level and schedule'), [level, days, split].filter(Boolean).join(' · ')],
    ['routine', t('نشاطكِ اليومي', 'Daily routine'), routine],
    ['challenge', t('تجربتكِ', 'Your experience'), difficulty],
    ['health', t('الحالة الصحية', 'Health conditions'), a.hasCondition === 'yes' ? a.healthIssues : t('لا يوجد', 'None')],
    ['health', t('الأدوية', 'Medication'), a.takesMedication === 'yes' ? a.medications : t('لا يوجد', 'None')],
    ['contact', t('التواصل', 'Contact'), [a.country, phone, a.instagram && '@' + a.instagram, a.preferredContact === 'instagram' ? t('أفضل إنستغرام', 'Prefer Instagram') : t('أفضل واتساب', 'Prefer WhatsApp')].filter(Boolean).join(' · ')],
  ];
  return <>
    <section className="coach-panel coach-stack">
      <p className="eyebrow">{t('تقييم أولي مبني على إجاباتكِ', 'Preliminary assessment based on your answers')}</p>
      <h2>{name ? t(`يا ${name}، هذه بداية خطتكِ`, `${name}, here’s your starting point`) : t('هذه بداية خطتكِ', 'Here’s your starting point')}</h2>
      <p>{t('بعد إرسال طلبكِ، ستراجع الدكتورة كوتش حنان خالد إجاباتكِ بنفسها وتتواصل معكِ خلال 24 ساعة لاستكمال التقييم وتفاصيل الاشتراك.', 'After you send your request, Dr. Hanan Khalid will personally review your answers and contact you within 24 hours to complete your assessment and discuss your plan.')}</p>
      <div className="coach-byline">
        <img src="/hanan-small.webp" width="48" height="48" alt="" />
        <h3>{t('كيف ستكون خطتكِ معي؟', 'How we’ll work together')}</h3>
      </div>
      <p>{t(`أولويتكِ هي «${goal}». لديكِ ${days} للتمرين أسبوعيًا.`, `Your focus is ${goal.toLowerCase()}. We’ll plan for ${days} of training each week.`)} {focusAdvice[a.goal]}</p>
      {place === 'home' && <p>{t(
        `في البيت، نعتمد على ${tools}. أتابعكِ بنفس الاهتمام والتدرّج، ومع التزامكِ بالخطة نعمل معًا حتى تلاحظي تقدّمًا واضحًا ومُرضيًا خلال اشتراككِ.`,
        `At home, we’ll use ${tools.toLowerCase()}. You’ll get the same personal attention and progression as we work toward clear, satisfying progress throughout your plan.`
      )}</p>}
      {place === 'gym' && <p>{t(`تتمرّنين في ناديكِ وأتابعكِ عن بُعد. سنركّز على ${support}، ونراجع أداءكِ بعد الحصص.`, `You’ll train at your gym with my online support on ${support.toLowerCase()}. We’ll review how your sessions went.`)}</p>}
      {place === 'both' && <p>{t(`نوزّع حصصكِ بين المكانين (${split}). نركّز في النادي على ${support}، ونستخدم في البيت ${tools}.`, `Your weekly split is ${split}. We’ll work on ${support.toLowerCase()} at the gym and use ${tools.toLowerCase()} at home.`)}</p>}
      <ul className="focus-list">
        {place !== 'home' && <li>{a.machineExperience === 'no'
          ? t('قبل أول استخدام، أشرح لكِ ضبط الجهاز والحركة ثم نراجع تجربتكِ معًا.', 'Before your first try, I’ll walk you through machine setup and movement, then we’ll review how it went.')
          : t('نبدأ بالأجهزة التي تعرفينها ونختار بدائل لما لا يتوفر في ناديكِ.', 'We’ll build on familiar machines and choose alternatives for any your gym lacks.')}</li>}
        <li>{a.experienceLevel === 'beginner' ? t('نبدأ بأساسيات الحركة ونراجع التكنيك خطوة بخطوة.', 'We’ll start with the basics and review your form step by step.')
          : a.experienceLevel === 'intermediate' ? t('نبني على خبرتكِ ونضبط التكرارات وصعوبة التمرين.', 'We’ll build on your experience and adjust reps and intensity.')
          : t('نراجع حجم التدريب والتدرّج في الأحمال حسب أدائكِ.', 'We’ll review training volume and progression based on your performance.')}</li>
        <li>{routineAdvice[a.lifestyle]}</li>
        <li>{challengeAdvice[a.challenge]}</li>
      </ul>
      {(a.hasCondition === 'yes' || a.takesMedication === 'yes') && <p className="coach-note">
        <HeartHandshake size={24} />{t('شكرًا لثقتكِ. سأراعي تفاصيلكِ الصحية بعناية عند إعداد خطتكِ، وأتابع معكِ أي صعوبة لنجد معًا بدائل تناسبكِ.', 'Thank you for trusting me. I’ll take your health needs into account and work with you to find suitable alternatives whenever something feels difficult.')}
      </p>}
    </section>
    <section className="coach-panel review-answers">
      <h3>{t('ملخص إجاباتكِ', 'Your answers')}</h3>
      <dl>
        {rows.map(([step, title, value]) => <div key={title}>
          <dt>{title}</dt><dd><bdi>{value}</bdi></dd>
          <dd><button onClick={() => edit(step)} aria-label={t('تعديل ', 'Edit ') + title}>
            <PencilLine size={15}/>{t('تعديل', 'Edit')}
          </button></dd>
        </div>)}
      </dl>
      <p>{t('مؤشر الكتلة معلومة أولية ضمن قياساتكِ. حنان تراجع هدفكِ معكِ قبل إعداد البرنامج.', 'BMI is one preliminary measurement. Hanan will review your goals with you before planning your program.')}</p>
    </section>
    <h2 className="text-center">{t('اختاري مدة المتابعة', 'Choose your coaching duration')}</h2>
    <PlanCards place={place} selected={selected} choose={choose} />
  </>;
}
