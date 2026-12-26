import { calculateBmi, type ValidRegistration } from './registration.ts';
import { challenges, choiceLabel, equipment, goals, gymSupport, locations, levels, lifestyles } from './assessment.ts';

export function buildFormData(data: ValidRegistration, submittedAt: string) {
  const { height, weight, ...details } = data;
  return {
    ...details, heightCm: height, weightKg: weight, bmi: calculateBmi(height, weight),
    trainingLocationLabel: choiceLabel(locations, data.trainingLocation, 'ar'),
    experienceLevelLabel: choiceLabel(levels, data.experienceLevel, 'ar'), lifestyleLabel: choiceLabel(lifestyles, data.lifestyle, 'ar'),
    submittedAt,
    submittedAtDisplay: new Intl.DateTimeFormat('ar-EG', {
      timeZone: 'Asia/Riyadh', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    }).format(new Date(submittedAt)),
  };
}

function escapeHtml(value: string | number) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#039;');
}

export function buildRegistrationEmail(id: string, form: ReturnType<typeof buildFormData>, from: string, recipient: string) {
  const fields: [string, string | number][] = [];
  if (form.firstName) fields.push(['الاسم', form.firstName]);
  fields.push(
    ['التواصل المفضل', form.preferredContact === 'instagram' ? 'إنستغرام' : 'واتساب'],
    ['باقة الاشتراك', `${form.selectedPlan.name} — ${form.selectedPlan.priceSAR} ريال / ${form.selectedPlan.duration}`],
    ['رقم الواتساب', form.phone], ['يوزر الإنستجرام', form.instagram || '—'],
    ['دولة الإقامة', form.country], ['دولة ورمز الهاتف', `${form.phoneCountryName} (${form.phoneCountryCode})`],
    ['العمر', form.age], ['الطول سم', form.heightCm], ['الوزن كغ', form.weightKg],
    ['مؤشر الكتلة الأولي', form.bmi],
    ['المسار المختار', form.pathName], ['مكان التدريب', form.trainingLocationLabel],
    ['مستوى المتدربة', form.experienceLevelLabel], ['أيام التدريب أسبوعياً', form.trainingDays],
    ['نمط الحياة', form.lifestyleLabel],
    ['لغة النموذج', form.language === 'ar' ? 'العربية' : 'الإنجليزية'], ['وقت الطلب بتوقيت الرياض', form.submittedAtDisplay],
  );
  const answers = form.assessment;
  if (answers) {
    fields.push(
      ['الهدف التفصيلي', choiceLabel(goals[form.pathId], answers.goal, 'ar')],
      ['التحدي', choiceLabel(challenges, answers.challenge, 'ar')],
    );
    if (answers.machineExperience) fields.push(['استخدمت أجهزة النادي من قبل', answers.machineExperience === 'yes' ? 'نعم' : 'لا']);
    if (answers.gymDays) fields.push(['أيام النادي', answers.gymDays]);
    if (answers.equipment.length) fields.push(['أدوات المنزل', answers.equipment.map(id => choiceLabel(equipment, id, 'ar')).join('، ')]);
    if (answers.gymSupport.length) fields.push(['أولويات النادي', answers.gymSupport.map(id => choiceLabel(gymSupport, id, 'ar')).join('، ')]);
  }
  fields.push(['الملاحظات الصحية والأدوية', 'راجعي تفاصيل الطلب المحفوظة قبل إعداد الخطة.']);
  return {
    from, to: [recipient],
    subject: `طلب اشتراك جديد #${id.slice(0, 8)} — ${form.country.replace(/[\r\n]/g, ' ')}`,
    text: ['طلب اشتراك جديد — موقع المدربة حنان خالد', `رقم الطلب: ${id}`, '',
      ...fields.map(([label, value]) => `${label}: ${value}`)].join('\n'),
    html: `<!doctype html><html lang="ar" dir="rtl"><body style="margin:0;padding:24px 12px;background:#0e0e11;color:#f8f7fb;font-family:Tahoma,Arial,sans-serif;">
      <div style="max-width:640px;margin:0 auto;background:#17171b;border:1px solid #303038;border-radius:18px;overflow:hidden;">
        <div style="padding:24px;background:#241d35;border-bottom:1px solid #3b334b;">
          <div style="color:#d8c8ff;">موقع المدربة حنان خالد</div><h1 style="font-size:24px;">طلب اشتراك جديد</h1>
          <div style="direction:ltr;text-align:right;">#${escapeHtml(id)}</div>
        </div><div style="padding:8px 24px 24px;">
          ${fields.map(([label, value]) => `<div style="padding:16px 0;border-bottom:1px solid #2f2f35;">
            <div style="color:#b9a7ff;font-size:13px;font-weight:700;margin-bottom:7px;">${escapeHtml(label)}</div>
            <div style="font-size:16px;line-height:1.8;white-space:pre-wrap;">${escapeHtml(value)}</div></div>`).join('')}
        </div></div></body></html>`,
    tags: [{ name: 'registration_id', value: id }],
  };
}
