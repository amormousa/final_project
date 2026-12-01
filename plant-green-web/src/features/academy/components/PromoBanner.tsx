import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import './PromoBanner.css'

export function PromoBanner() {
  const { i18n } = useTranslation()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? false

  return (
    <section
      className="academy-promo"
      aria-labelledby="academy-promo-title"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="academy-promo__circle" aria-hidden="true" />

      <div className="academy-promo__strip">
        <Sparkles size={18} aria-hidden="true" />
        <h2 id="academy-promo-title" className="academy-promo__headline">
          {isRtl ? 'ارتقِ بمزرعتك مع خبراء بلانت جرين' : 'Grow Smarter with Plant Green Experts'}
        </h2>
      </div>

      <p className="academy-promo__body">
        {isRtl ? (
          <>
            احصل على <strong>جلسة استشارية مباشرة</strong> مع مهندس زراعي معتمد لتحسين{' '}
            <strong>كفاءة الري ومكافحة الآفات</strong> في مزرعتك.
          </>
        ) : (
          <>
            Book a <strong>1-on-1 live consultation</strong> with a certified agronomist to optimize{' '}
            <strong>irrigation efficiency and crop protection</strong> on your farm.
          </>
        )}
      </p>

      <div className="academy-promo__actions">
        <Link to="/app/services" className="academy-promo__cta">
          <span>{isRtl ? 'احجز استشارة مباشرة' : 'Book a Live Consultation'}</span>
          {isRtl ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
        </Link>
      </div>
    </section>
  )
}
