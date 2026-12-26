import { CheckCircle2 } from 'lucide-react';
import { useLang } from '../context/language';
import { getGymPricing } from '../../supabase/functions/_shared/registration';
import { pricingTiers } from '../data';
import { planFeatures } from '../data/coaching';
import type { Place } from '../lib/assessment';
import type { PricingTier } from '../types';

function plansFor(place: Place) {
  return pricingTiers.map(tier => ({
    ...tier, ...getGymPricing(tier.id, place),
    features: planFeatures('ar', place), featuresEn: planFeatures('en', place),
  }));
}

interface Props {
  place: Place;
  selected?: string;
  choose: (tier: PricingTier) => void;
}

export default function PlanCards({ place, selected, choose }: Props) {
  const { t } = useLang();
  const plans = plansFor(place);
  const extra = plans[1].priceSAR - plans[0].priceSAR;
  if (selected === 'premium') plans.reverse();
  return (
    <div className="coach-plans">
      <p className="remote-info">{t(
        'اشتراككِ مع الدكتورة كوتش حنان خالد للتغذية والتدريب والمتابعة الفردية أونلاين. تتمرّنين في بيتكِ أو في ناديكِ الخاص.',
        'Your plan covers personal online training, nutrition and daily coaching with Dr. Hanan Khalid. Train at home or at your own gym.'
      )}</p>
      <div className="tier-grid">
        {plans.map(tier => {
          const longer = tier.id === 'premium';
          const monthly = Number((tier.priceSAR / tier.durationMonths).toFixed(2));
          const features = t(tier.features, tier.featuresEn);
          return (
            <article key={tier.id} className="tier-card" data-selected={selected === tier.id}>
              <div>
                <div className="tier-heading">
                  <b>{longer ? t('ثلاثة أشهر', '3 months') : t('شهران', '2 months')}</b>
                  <span>{selected === tier.id ? t('اختياركِ', 'Your choice') : longer ? t('متابعة لفترة أطول', 'Extended coaching') : t('متابعة يومية', 'Daily coaching')}</span>
                </div>
                <h3>{t(tier.description, tier.descriptionEn || tier.nameEn)}</h3>
                <p>{longer
                  ? t('وقت أطول لمراجعة تقدّمكِ وتطوير تمارينكِ على مراحل.', 'More time to review progress and build up your training in stages.')
                  : t('على مدار الشهرين، أتابع أداءكِ ومقاساتكِ وأعدّل تمارينكِ ووجباتكِ لتقتربي من هدفكِ.', 'Over two months, I’ll track your performance and measurements and adjust your workouts and meals as you move toward your goal.')}</p>
                <div className="tier-cost">
                  <strong>{tier.priceSAR} {t('ريال سعودي', 'SAR')}</strong>
                  <span>{t('أو', 'or')}</span> <bdi dir="ltr">${tier.priceUSD}</bdi>
                </div>
                <p className="tier-monthly">{t(`المتوسط الشهري ${monthly} ريال`, `Monthly average SAR ${monthly}`)}</p>
                {longer && <p className="tier-extra">{t(`شهر إضافي مقابل ${extra} ريال عند الدفع بالريال.`, `An extra month for SAR ${extra} when paying in riyals.`)}</p>}
                <ul>
                  {features.slice(0, -2).map(feature => <li key={feature}><CheckCircle2 />{feature}</li>)}
                </ul>
                <details>
                  <summary>{t('المراجعة والمجتمع', 'Reviews and community')}</summary>
                  <ul>{features.slice(-2).map(feature => <li key={feature}><CheckCircle2 />{feature}</li>)}</ul>
                </details>
              </div>
              <button className="coach-button" onClick={() => choose(tier)}>
                {longer ? t('اختاري باقة الثلاثة أشهر', 'Choose 3 months') : t('اختاري باقة الشهرين', 'Choose 2 months')}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
