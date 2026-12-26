// Stable IDs keep submitted choices independent of the language used to display them.
export interface Choice {
  id: string;
  ar: string;
  en: string;
}

function option(id: string, ar: string, en: string): Choice {
  return { id, ar, en };
}

export const goals: Record<string, Choice[]> = {
  'feminine-shape': [
    option('balance', 'تناسق القوام', 'Overall shape'),
    option('strength', 'تقوية العضلات', 'Muscle strength'),
    option('lower', 'التركيز على الجزء السفلي', 'Lower body'),
    option('posture', 'تحسين الوقفة والحركة', 'Posture and movement'),
  ],
  'weight-gain': [
    option('overall', 'زيادة الوزن بشكل عام', 'Overall weight gain'),
    option('lower', 'امتلاء الجزء السفلي', 'Lower body development'),
    option('muscle', 'بناء الكتلة العضلية', 'Building muscle'),
    option('appetite', 'تحسين الشهية وتنظيم الوجبات', 'Appetite and meal routines'),
  ],
  'fat-loss': [
    option('fat', 'خفض نسبة الدهون', 'Reducing body fat'),
    option('size', 'تحسين المقاسات', 'Changes in measurements'),
    option('muscle', 'الحفاظ على العضلات', 'Maintaining muscle'),
    option('fitness', 'تحسين اللياقة والنشاط', 'Fitness and energy'),
  ],
  recomposition: [
    option('tone', 'شد الجسم وتناسقه', 'Muscle definition'),
    option('strength', 'زيادة القوة', 'Building strength'),
    option('size', 'تحسين المقاسات', 'Changes in measurements'),
  ],
  'glute-lower': [
    option('glutes', 'بناء عضلات الأرداف', 'Glute development'),
    option('legs', 'تقوية الساقين', 'Stronger legs'),
    option('balance', 'تناسق الجزء السفلي', 'Lower body balance'),
  ],
  'home-transformation': [
    option('routine', 'تثبيت روتين منزلي', 'Building a home routine'),
    option('strength', 'تقوية الجسم', 'Getting stronger'),
    option('fitness', 'رفع اللياقة', 'Improving fitness'),
  ],
  'therapeutic-health': [
    option('meals', 'تنظيم وجباتي', 'Planning meals'),
    option('activity', 'إدخال الحركة في يومي', 'Daily movement'),
    option('habits', 'عادات تناسب احتياجاتي الصحية', 'Habits suited to my health needs'),
  ],
};

export const challenges = [
  option('consistency', 'صعوبة الالتزام', 'Staying consistent'),
  option('progress', 'لم ألاحظ تقدّمًا', 'Seeing progress'),
  option('exercises', 'اختيار التمارين', 'Choosing exercises'),
  option('machines', 'استخدام الأجهزة', 'Using machines'),
  option('food', 'تنظيم الوجبات', 'Planning meals'),
  option('time', 'ضيق الوقت', 'Finding time'),
  option('first', 'هذه تجربتي الأولى', 'This is my first time'),
];

export const locations = [
  option('home', 'المنزل', 'Home'),
  option('gym', 'النادي', 'Gym'),
  option('both', 'المنزل والنادي', 'Home and gym'),
];

export const equipment = [
  option('bodyweight', 'وزن الجسم', 'Body weight'),
  option('dumbbells', 'دمبلز', 'Dumbbells'),
  option('bands', 'أحزمة مقاومة', 'Resistance bands'),
  option('other', 'أدوات أخرى', 'Other equipment'),
];

export const gymSupport = [
  option('machines', 'استخدام الأجهزة', 'Machine setup'),
  option('loads', 'اختيار الأوزان', 'Choosing weights'),
  option('form', 'تكنيك التمرين', 'Exercise technique'),
  option('progress', 'متابعة التطور', 'Tracking progress'),
];

export const levels = [
  option('beginner', 'مبتدئة', 'Beginner'),
  option('intermediate', 'متوسطة', 'Intermediate'),
  option('advanced', 'متقدمة', 'Advanced'),
];

export const lifestyles = [
  option('office', 'عمل مكتبي وجلوس طويل', 'Mostly seated at work'),
  option('active', 'حركة ووقوف معظم اليوم', 'Mostly on my feet'),
  option('student', 'دراسة وتنقّل', 'Study and commuting'),
  option('housewife', 'نشاط وأعمال منزلية', 'Active around the house'),
];

export function choiceLabel(items: Choice[], id: string, lang: 'ar' | 'en') {
  return items.find((item) => item.id === id)?.[lang] ?? '';
}

export function validateAssessment(value: unknown, path: string, location: string, days: number | null) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const goal = goals[path]?.find((item) => item.id === input.goal);
  const challenge = challenges.find((item) => item.id === input.challenge);
  if (!goal || !challenge) return null;

  function selected(items: Choice[], ids: unknown) {
    if (!Array.isArray(ids) || ids.length > items.length) return null;
    const choices = items.filter((item) => ids.includes(item.id));
    return choices.length === ids.length && choices.length ? choices.map((item) => item.id) : null;
  }

  const tools = location === 'gym' ? [] : selected(equipment, input.equipment);
  const support = location === 'home' ? [] : selected(gymSupport, input.gymSupport);
  const machineExperience = location === 'home' ? '' : input.machineExperience;
  if (location !== 'home' && machineExperience !== 'yes' && machineExperience !== 'no') return null;
  if (location === 'home' && challenge.id === 'machines') return null;
  const gymDays = location === 'both' ? input.gymDays : 0;
  if (!tools || !support || typeof gymDays !== 'number' || !Number.isInteger(gymDays)) return null;
  if (location === 'both' && (!days || gymDays < 1 || gymDays >= days)) return null;
  return { goal: goal.id, challenge: challenge.id, equipment: tools, gymSupport: support, machineExperience, gymDays };
}
