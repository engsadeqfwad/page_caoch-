import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../context/language';
import { locations } from '../../supabase/functions/_shared/assessment';
import type { Place } from '../lib/assessment';
import { paths } from '../data';
import Choices from './onboarding/Choices';
import PlanCards from './PlanCards';

export default function PricingSection({ path }: { path: string }) {
  const { t } = useLang();
  const navigate = useNavigate();
  const [place, setPlace] = useState<Place>('home');
  const selection = paths.find(item => item.id === path);
  const params = new URLSearchParams({ location: place });
  if (path) params.set('path', path);
  return (
    <section id="pricing" className="bg-dark-950 py-20 px-4 scroll-mt-16">
      <div className="coach-wide mx-auto coach-stack">
        <h2 className="section-heading text-center">{t('باقات المتابعة الشخصية', 'Personal coaching plans')}</h2>
        {selection && <p className="text-center">{t('مساركِ المختار', 'Selected path')} · {t(selection.title, selection.titleEn || selection.subtitle)}</p>}
        <div className="max-w-xl w-full mx-auto">
          <Choices label={t('اختاري مكان التمرين لعرض تفاصيل المتابعة', 'Choose a location to see coaching details')}
            options={locations} layout="row" value={place} choose={id => setPlace(id as Place)} />
        </div>
        <PlanCards place={place} choose={tier => navigate(`/subscribe/${tier.id}?${params}`)} />
      </div>
    </section>
  );
}
