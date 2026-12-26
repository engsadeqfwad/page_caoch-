import type { Lang } from '../context/language';

const membershipBenefits = {
  ar: {
    nutrition: 'نظام غذائي مخصص يناسب هدفكِ وروتينكِ اليومي',
    training: [
      'خطة تمارين منزلية / جيم مع شرح مفصل',
      'متابعة يومية مستمرة ومساعدتكِ على الالتزام',
    ],
    additional: [
      'تعديل النظام الغذائي وخطة التمارين بشكل دوري حسب استجابة جسمكِ وتطور نتائجكِ لضمان استمرار التقدم كل أسبوع',
      'مجتمع نسائي خاص ومغلق بالكامل',
      'تحديات، أسئلة ومسابقات شهرية محفزة',
    ],
  },
  en: {
    nutrition: 'Customized nutrition plan matched to your body goal & daily lifestyle',
    training: [
      'Detailed home / gym workout routine with video-guided exercise tutorials',
      'Direct daily WhatsApp coaching & accountability to guarantee consistency',
    ],
    additional: [
      "Regular bi-weekly updates to your diet and workout based on your body's response",
      'Private, exclusive women-only community',
      'Monthly fitness challenges, live Q&A sessions & motivating rewards',
    ],
  },
};

export function planFeatures(lang: Lang, training = membershipBenefits[lang].training) {
  const { nutrition, additional } = membershipBenefits[lang];
  return [nutrition, ...training, ...additional];
}

export const gymCoaching = {
  gym: {
    ar: {
      description: 'تتمرّنين في ناديكِ، وحنان تتابعكِ عن بُعد. تدخلين كل حصة وأنتِ تعرفين بأي تمرين تبدئين وما الذي تركّزين عليه.',
      training: [
        'تختار لكِ حنان الأجهزة والأوزان المناسبة لهدفكِ وخبرتكِ، وتقترح بديلًا إذا لم يتوفر جهاز في ناديكِ.',
        'تشرح لكِ ضبط المقعد ووضعية جسمكِ ومسار الحركة، وتراجعين معها أي خطوة يصعب عليكِ تطبيقها.',
        'تتابعكِ حنان يوميًا عبر وسيلة التواصل المتفق عليها. بعد التمرين تراجعين معها الوزن والتكرارات وكيف شعرتِ في آخر مجموعة، لتعرفي ما يناسبكِ في الحصة التالية.',
      ],
      confirmation: 'عند أول تواصل مع حنان، أخبريها بالأجهزة التي سبق أن جرّبتِها وأي تمرين تودّين فهمه أكثر. يساعدها ذلك في إعداد حصّتكِ الأولى في ناديكِ.',
    },
    en: {
      description: 'Train at your own gym with remote coaching from Hanan. Go into each session knowing which exercise comes first and what to focus on.',
      training: [
        'Hanan selects machines and weights for your goal and experience, and suggests an alternative if your gym lacks a machine.',
        'Get guidance on seat settings, body position and how to move through each rep. Talk through any part of the movement you find tricky.',
        'Check in daily through the channel you agree on. After a workout, discuss the weight, reps and how the last set felt so you know what to aim for next time.',
      ],
      confirmation: 'When you first hear from Hanan, tell her which machines you have tried and which exercise you would like help with. This helps her plan your first session at your gym.',
    },
  },
  both: {
    ar: {
      description: 'تتابعكِ حنان عن بُعد بخطة واحدة تجمع حصص ناديكِ وتمارين البيت، وتناسب الأيام المتاحة لكِ في كل مكان.',
      training: [
        'توزّع حنان تمارين الأسبوع بين أجهزة النادي والأدوات المتوفرة في البيت، وتقترح بدائل منزلية إذا تغيّر يوم النادي.',
        'تشرح لكِ كيف تضبطين الجهاز في النادي، وكيف تؤدّين الحركة البديلة في البيت بالدمبل أو بوزن الجسم.',
        'في المتابعة اليومية عبر وسيلة التواصل المتفق عليها، تراجعين مع حنان أداءكِ في المكانين وما أنجزتِه من أوزان وتكرارات، لتبني الحصة التالية على آخر تمرين.',
      ],
      confirmation: 'عند أول تواصل مع حنان، أخبريها بالأيام التي تناسبكِ للنادي وما يتوفر لديكِ من أدوات في البيت. بهذه التفاصيل تستطيع توزيع حصص أسبوعكِ الأول بين المكانين.',
    },
    en: {
      description: 'Hanan coaches you remotely with one plan for your own gym and home, built around the days you can train at each.',
      training: [
        'Your week makes use of gym machines and the equipment you have at home. Hanan suggests home alternatives when your gym day changes.',
        'Learn how to set up a machine at the gym and how to perform the alternative at home with a dumbbell or your own body weight.',
        'Check in daily through the channel you agree on. Review your form, weights and reps from both settings with Hanan so your next session builds on the last one.',
      ],
      confirmation: 'When you first hear from Hanan, tell her which days work for the gym and what equipment you have at home. She can use that to plan your first week across both settings.',
    },
  },
};
