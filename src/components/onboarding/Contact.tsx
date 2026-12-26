import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useLang } from '../../context/language';
import { phoneCountries } from '../../data/phoneCountries';
import { phoneNumber, type Answers, type Update } from '../../lib/assessment';
import { normalizePhoneInput } from '../../lib/registration';
import { REGISTRATION_LIMITS } from '../../../supabase/functions/_shared/registration';
import Choices from './Choices';

export default function Contact({ a, update }: { a: Answers; update: Update }) {
  const { lang, t } = useLang();
  const selectedCountry = a.phoneCountry;
  const [countrySearch, setCountrySearch] = useState('');
  const [showCountryMenu, setShowCountryMenu] = useState(false);
  const parsed = phoneNumber(a);
  const filteredCountries = showCountryMenu ? phoneCountries.filter(c =>
    [c.name, c.nameEn, c.dialCode, c.code].some(value => value.toLowerCase().includes(countrySearch.trim().toLowerCase()))
  ) : [];
  return <>
    <h2>{t('كيف أتواصل معكِ؟', 'How can I reach you?')}</h2>
    <p>{t('بعد إرسال الطلب، ستتواصل معكِ الدكتورة كوتش حنان خالد بنفسها خلال 24 ساعة.', 'Dr. Hanan Khalid will personally contact you within 24 hours of your request.')}</p>
    <label className="coach-field">
      {t('دولة الإقامة', 'Country of residence')}
      <input autoComplete="country-name" dir="auto" className="form-input" maxLength={REGISTRATION_LIMITS.country}
        value={a.country} onChange={event => update({ country: event.target.value })} />
    </label>
    <div className="coach-field">
      <label htmlFor="phone">{t('رقم واتساب', 'WhatsApp number')} · {lang === 'ar' ? selectedCountry.name : selectedCountry.nameEn}</label>
      <div dir="ltr" className="relative flex items-center gap-2">
        {/* Country Selector Dropdown Trigger Button */}
        <div className="relative"
          onKeyDown={event => { if (event.key === 'Escape') setShowCountryMenu(false); }}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setShowCountryMenu(false); }}
        >
          <button
            type="button"
            aria-label={t('رمز دولة الهاتف', 'Country calling code')}
            aria-expanded={showCountryMenu}
            onClick={() => setShowCountryMenu(!showCountryMenu)}
            className="h-12 px-3 rounded-2xl bg-dark-900 border border-white/20 hover:border-gold/50 flex items-center gap-2 text-white font-bold text-sm transition-all"
          >
            <span className="text-lg">{selectedCountry.flag}</span>
            <span className="text-xs font-bold text-gold dir-ltr">{selectedCountry.dialCode}</span>
            <ChevronDown size={14} className={`text-taupe transition-transform ${showCountryMenu ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown Menu Popup with Realtime Search Filter */}
          {showCountryMenu && (
            <div className="absolute top-full left-0 mt-2 w-[min(16rem,75vw)] max-h-64 rounded-2xl bg-dark-900 border border-gold/40 shadow-luxury z-50 p-2 flex flex-col">
              <div className="p-1.5 mb-2 border-b border-white/10 flex items-center gap-2 bg-dark-950 rounded-xl px-2.5">
                <Search size={14} className="text-taupe shrink-0" />
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  aria-label={t('ابحثي عن الدولة', 'Search countries')}
                  placeholder={t('ابحثي عن الدولة...', 'Search country...')}
                  className="bg-transparent text-xs text-white p-1 w-full outline-none font-medium"
                  dir="auto"
                  autoFocus
                />
              </div>
              <div onMouseDown={event => event.preventDefault()} className="overflow-y-auto space-y-1 max-h-48 pr-1">
                {filteredCountries.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      update({ phoneCountry: c });
                      setShowCountryMenu(false);
                      setCountrySearch('');
                    }}
                    className={`w-full text-right px-3 py-2 text-xs font-semibold rounded-xl flex items-center justify-between transition-colors ${
                      selectedCountry.code === c.code ? 'bg-gold/20 text-gold' : 'hover:bg-white/10 text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-base">{c.flag}</span>
                      <span>{lang === 'ar' ? c.name : c.nameEn}</span>
                    </span>
                    <span className="text-gold font-bold dir-ltr">{c.dialCode}</span>
                  </button>
                ))}
                {filteredCountries.length === 0 && (
                  <p className="text-xs text-taupe text-center py-4">
                    {t('لم نجد دولة بهذا الاسم', 'No country found with this name')}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
        <input id="phone" type="tel" value={a.phone} className="form-input min-w-0 flex-1"
          placeholder={selectedCountry.exampleNational} inputMode="tel" autoComplete="tel"
          onChange={event => update({ phone: normalizePhoneInput(event.target.value) })} />
      </div>
      <small>{parsed ? t('رقمكِ الدولي', 'Your international number') : t('مثال', 'Example')} <bdi dir="ltr">{parsed?.formatInternational() || selectedCountry.exampleInternational}</bdi></small>
    </div>
    <Choices layout="row" label={t('وسيلة التواصل المفضّلة', 'Preferred contact method')}
      options={[{ id: 'whatsapp', ar: 'واتساب', en: 'WhatsApp' }, { id: 'instagram', ar: 'إنستغرام', en: 'Instagram' }]}
      value={a.preferredContact} choose={preferredContact => update({ preferredContact })} />
    <label className="coach-field">
      {t('حساب إنستغرام', 'Instagram handle')} {a.preferredContact === 'whatsapp' && t('(اختياري)', '(optional)')}
      <input className="form-input" dir="ltr" placeholder="username" value={a.instagram} autoComplete="off" maxLength={31}
        onChange={event => update({ instagram: event.target.value.trim().replace(/^@+/, '') })} />
    </label>
  </>;
}
