import { parsePhoneNumberFromString } from 'libphonenumber-js/mobile';
import { phoneCountries } from '../data/phoneCountries';
import { locations } from '../../supabase/functions/_shared/assessment';
import { REGISTRATION_PATHS } from '../../supabase/functions/_shared/registration';

export type Place = 'home' | 'gym' | 'both';
export const steps = ['about', 'measurements', 'goal', 'place', 'schedule', 'routine', 'challenge', 'health', 'contact'] as const;
export type Step = typeof steps[number];

export function initialAnswers(params: URLSearchParams) {
  const path = params.get('path') ?? '';
  const location = params.get('location');
  return {
    firstName: '', age: 24, height: 165, weight: 62,
    pathId: Object.prototype.hasOwnProperty.call(REGISTRATION_PATHS, path) ? path : '',
    goal: '', trainingLocation: locations.some(item => item.id === location) ? location as Place : '' as const,
    equipment: [] as string[], gymSupport: [] as string[], gymDays: 0, machineExperience: '',
    experienceLevel: '', trainingDays: 0, lifestyle: '', challenge: '',
    hasCondition: '', takesMedication: '', healthIssues: '', medications: '',
    country: '', phoneCountry: phoneCountries[0], phone: '', instagram: '',
    preferredContact: 'whatsapp', website: '',
  };
}

export type Answers = ReturnType<typeof initialAnswers>;
export type Update = (changes: Partial<Answers>) => void;

export function phoneNumber({ phone, phoneCountry }: Answers) {
  if (!phone.trim()) return;
  const parsed = parsePhoneNumberFromString(phone, phoneCountry.code);
  if (!parsed?.isValid()) return;
  const exampleCountry = parsePhoneNumberFromString(phoneCountry.exampleNational, phoneCountry.code)?.country;
  if (parsed.country === phoneCountry.code || (exampleCountry && parsed.country === exampleCountry)) return parsed;
}

export function questionError(step: Step, a: Answers, t: (ar: string, en: string) => string) {
  switch (step) {
    case 'about':
      if (/[<>\r\n]/.test(a.firstName)) return t('اكتبي اسمكِ الأول فقط أو اتركيه فارغًا.', 'Enter your first name or leave it blank.');
      break;
    case 'goal':
      if (!a.pathId || !a.goal) return t('اختاري المسار وأولويتكِ فيه.', 'Choose your path and focus.');
      break;
    case 'place':
      if (!a.trainingLocation) return t('اختاري مكان التمرين.', 'Choose a training location.');
      if (a.trainingLocation !== 'home' && !a.machineExperience) return t('هل سبق لكِ استخدام أجهزة النادي؟', 'Have you used gym machines before?');
      if (a.trainingLocation !== 'gym' && !a.equipment.length) return t('اختاري ما يناسبكِ في البيت، حتى لو كان وزن الجسم فقط.', 'Pick a home option, including body weight if you prefer.');
      if (a.trainingLocation !== 'home' && !a.gymSupport.length) return t('اختاري ما يهمكِ في متابعة النادي.', 'Choose your gym coaching priorities.');
      break;
    case 'schedule':
      if (!a.experienceLevel || !a.trainingDays) return t('اختاري مستواكِ وعدد أيام التمرين.', 'Choose your level and weekly schedule.');
      if (a.trainingLocation === 'both' && (!a.gymDays || a.gymDays >= a.trainingDays)) return t('كم يومًا منها في النادي؟', 'How many of those days are at the gym?');
      break;
    case 'routine':
      if (!a.lifestyle) return t('اختاري وصف يومكِ.', 'Choose your daily routine.');
      break;
    case 'challenge':
      if (!a.challenge) return t('اختاري الأقرب لتجربتكِ.', 'Choose what fits your experience.');
      break;
    case 'health':
      if (!a.hasCondition || !a.takesMedication) return t('اختاري نعم أو لا لكل سؤال.', 'Choose yes or no for each question.');
      if ((a.hasCondition === 'yes' && !a.healthIssues.trim()) || (a.takesMedication === 'yes' && !a.medications.trim())) {
        return t('أضيفي توضيحًا قصيرًا في الحقل المفتوح.', 'Please add a short note in the open field.');
      }
      break;
    case 'contact':
      if (a.country.trim().length < 2) return t('أدخلي دولة الإقامة.', 'Enter your country of residence.');
      if (!phoneNumber(a)) return t('راجعي رمز الدولة ورقم واتساب.', 'Check the country code and WhatsApp number.');
      if (a.preferredContact === 'instagram' && !a.instagram) return t('أدخلي حساب إنستغرام أو اختاري واتساب.', 'Enter an Instagram handle or select WhatsApp.');
      if (a.instagram && !/^[A-Za-z0-9._]{1,30}$/.test(a.instagram)) return t('راجعي اسم المستخدم في إنستغرام.', 'Check your Instagram username.');
  }
  return '';
}

export function assessmentDetails(a: Answers) {
  return {
    goal: a.goal, challenge: a.challenge,
    equipment: a.trainingLocation === 'gym' ? [] : a.equipment,
    machineExperience: a.trainingLocation === 'home' ? '' : a.machineExperience,
    gymSupport: a.trainingLocation === 'home' ? [] : a.gymSupport,
    gymDays: a.trainingLocation === 'both' ? a.gymDays : 0,
  };
}

export function validationMessage(fields: string[] | undefined, a: Answers, t: (ar: string, en: string) => string) {
  const rejected = new Set(Array.isArray(fields) ? fields : []);
  const has = (...keys: string[]) => keys.some(key => rejected.has(key));
  if (has('phone', 'phoneCountryCode', 'phoneCountryName')) return t('راجعي رقم واتساب ورمز الدولة في بيانات التواصل.', 'Check your WhatsApp number and country code in your contact details.');
  if (has('country')) return t('راجعي دولة الإقامة في بيانات التواصل.', 'Check your country of residence in your contact details.');
  if (has('instagram', 'preferredContact')) {
    if (!a.instagram && a.preferredContact === 'whatsapp') {
      return t('تعذّر حفظ الطلب بواتساب فقط حاليًا. إنستغرام اختياري، احتفظنا بإجاباتكِ في هذه الصفحة لتعيدي المحاولة.', 'We couldn’t save a WhatsApp-only request right now. Instagram is optional. Your answers are still on this page so you can retry.');
    }
    return t('راجعي اسم مستخدم إنستغرام ووسيلة التواصل المفضّلة.', 'Check your Instagram username and preferred contact method.');
  }
  if (has('firstName', 'age')) return t('راجعي الاسم والعمر في ملخص إجاباتكِ.', 'Check your name and age in your answers.');
  if (has('height', 'weight')) return t('راجعي الطول والوزن في ملخص إجاباتكِ.', 'Check your height and weight in your answers.');
  if (has('healthIssues', 'medications')) return t('راجعي حقلي الحالة الصحية والأدوية في ملخص إجاباتكِ.', 'Check your health and medication answers.');
  if (has('assessment', 'pathId', 'trainingLocation', 'experienceLevel', 'trainingDays', 'lifestyle')) {
    return t('راجعي اختيارات التمرين في ملخص إجاباتكِ.', 'Review your training choices in your answers.');
  }
  if (has('selectedPlan')) return t('عودي لاختيار باقة المتابعة مجددًا.', 'Go back and select your plan again.');
  return t('تعذّر استقبال طلبكِ حاليًا. إجاباتكِ ما زالت هنا، أعيدي المحاولة بعد قليل.', 'We couldn’t accept your request right now. Your answers are still here. Please try again shortly.');
}
