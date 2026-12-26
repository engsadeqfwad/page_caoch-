import { Check } from 'lucide-react';
import { useLang } from '../../context/language';
import type { Choice } from '../../../supabase/functions/_shared/assessment';

type Props = {
  label: string;
  options: Choice[];
  value: string | string[];
  choose: (id: string) => void;
  layout?: 'list' | 'grid' | 'row';
};

export default function Choices({ label, options, value, choose, layout = 'grid' }: Props) {
  const { lang } = useLang();
  return (
    <fieldset className="coach-choice" data-multiple={Array.isArray(value)}>
      <legend>{label}</legend>
      <div className={'choice-set choice-' + layout}>
        {options.map(item => {
          const selected = Array.isArray(value) ? value.includes(item.id) : value === item.id;
          return (
            <button key={item.id} type="button" aria-pressed={selected} onClick={() => choose(item.id)}>
              {layout !== 'row' && <span className="choice-mark">{selected && <Check size={14} />}</span>}
              {item[lang]}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
