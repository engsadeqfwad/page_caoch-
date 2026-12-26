import type { Lang } from '../context/language';
import type { Place } from '../lib/assessment';

const services = {
  ar: {
    home: ['تمارين مشروحة بوزن الجسم أو بأدواتكِ المتاحة', 'متابعة يومية للأداء والتدرّج من البيت'],
    gym: ['اختيار الأجهزة وضبط المقعد ووضعية الجسم', 'شرح التكنيك وبدائل الأجهزة غير المتاحة', 'متابعة يومية للأداء والأوزان والتكرارات'],
    both: ['توزيع حصص النادي والبيت في جدول واحد', 'شرح ضبط الأجهزة وتكنيك البدائل المنزلية', 'متابعة يومية للأداء والأوزان في المكانين'],
    shared: ['تغذية مرنة تناسب هدفكِ ويومكِ', 'مراجعة نتائجكِ وتعديل خطتكِ كل أسبوع ليستمرّ تقدّمكِ', 'مجتمع نسائي خاص وتحديات شهرية'],
  },
  en: {
    home: ['Guided exercises with body weight or your own equipment', 'Daily check-ins on technique and progress at home'],
    gym: ['Machine selection, seat settings and posture', 'Technique guidance and alternatives for unavailable machines', 'Daily reviews of form, weights and reps'],
    both: ['One schedule for home and gym sessions', 'Machine setup and technique for at-home alternatives', 'Daily reviews of form and weights in both settings'],
    shared: ['Flexible nutrition for your goal and routine', 'Weekly progress reviews and plan adjustments to keep you moving toward your goal', 'Private community for women and monthly challenges'],
  },
};

export function planFeatures(lang: Lang, place: Place = 'home') {
  return [...services[lang][place], ...services[lang].shared];
}
