import { useLang } from '../context/language';

const WHATSAPP_CHAT_URL = 'https://wa.me/967784967209';

export default function FloatingWhatsAppButton() {
  const { t } = useLang();
  const label = t('الدردشة مع المدربة عبر واتساب', 'Chat with your coach on WhatsApp');

  return (
    <a
      href={WHATSAPP_CHAT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="group fixed z-50 flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-[0_6px_24px_rgba(18,140,126,0.4)] transition-[transform,box-shadow] duration-200 hover:shadow-[0_8px_30px_rgba(18,140,126,0.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-4 focus-visible:ring-offset-dark-950 motion-safe:hover:-translate-y-1 motion-safe:active:scale-95 sm:h-16 sm:w-16"
      style={{
        right: 'max(1.25rem, env(safe-area-inset-right, 0px))',
        bottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))',
      }}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true" focusable="false">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.372-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.064 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.825 9.825 0 0 1 7.021 2.91 9.825 9.825 0 0 1 2.9 7.01c-.003 5.45-4.437 9.884-9.888 9.884M20.52 3.48A11.91 11.91 0 0 0 12.05 0C5.43 0 .044 5.386.04 12.005c0 2.116.553 4.18 1.6 6L0 24l6.336-1.662a12.007 12.007 0 0 0 5.71 1.454h.005c6.62 0 12.006-5.386 12.009-12.007a11.947 11.947 0 0 0-3.54-8.305Z" />
      </svg>
    </a>
  );
}
