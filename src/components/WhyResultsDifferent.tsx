import { CalendarDays, Dumbbell, MessagesSquare } from 'lucide-react';
import { useLang } from '../context/language';

export default function WhyResultsDifferent() {
  const { t } = useLang();
  const steps = [
    {
      icon: CalendarDays,
      title: t('جدول ينسجم مع يومكِ', 'A schedule that fits'),
      text: t('أراجع أوقاتكِ وأولوياتكِ معكِ، وأوزّع الحصص والوجبات بما يناسب أيام العمل والدراسة والراحة.', 'We plan your sessions and meals together around work, study and rest.'),
    },
    {
      icon: Dumbbell,
      title: t('نفس الاهتمام في البيت والنادي', 'The same care at home and at the gym'),
      text: t('أشرح لكِ الحركة بالأدوات المتاحة لكِ وأراجع معكِ الأداء. بالالتزام والمتابعة نعمل على تقدّم واضح ومُرضٍ خلال اشتراككِ.', 'I explain each movement with the equipment you have and review your form. Together we work toward visible, satisfying progress throughout your plan.'),
    },
    {
      icon: MessagesSquare,
      title: t('متابعة يومية معي', 'Daily check-ins with me'),
      text: t('تشاركينني ما أنجزتِه وتخبرينني بما صعب عليكِ. نختار البدائل معًا، وأعدّل خطتكِ كل أسبوع ليستمرّ تقدّمكِ.', 'Tell me what you completed and what felt difficult. We’ll find alternatives together, and I’ll adjust your plan every week to keep you progressing.'),
    },
  ];
  return (
    <section id="why-different" className="bg-dark-900 py-20 px-4 scroll-mt-16">
      <div className="max-w-6xl mx-auto">
        <h2 className="section-heading text-center mb-10">{t('كيف أتابعكِ شخصيًا؟', 'How I coach you personally')}</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(({icon: Icon, title, text}) => <article key={title} className="coach-panel coach-stack">
            <Icon className="text-rose-200" size={28} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>)}
        </div>
      </div>
    </section>
  );
}
