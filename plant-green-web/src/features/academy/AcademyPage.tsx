import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { getMockLessons, LESSON_CATEGORY_OPTIONS } from './academy.mock'
import type { LessonCategoryOption } from './academy.types'
import { CategoryChips } from './components/CategoryChips'
import { LessonCard } from './components/LessonCard'
import { PromoBanner } from './components/PromoBanner'
import './AcademyPage.css'

export function AcademyPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? false

  const [selectedCategory, setSelectedCategory] = useState<LessonCategoryOption['id']>('all')
  const lessons = useMemo(() => getMockLessons(), [])

  const filteredLessons = useMemo(() => {
    if (selectedCategory === 'all') return lessons
    return lessons.filter((lesson) => lesson.category === selectedCategory)
  }, [lessons, selectedCategory])

  return (
    <div className="academy-page" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="academy-page__header">
        <button
          className="academy-page__back"
          type="button"
          aria-label={isRtl ? 'العودة' : 'Go back'}
          onClick={() => navigate(-1)}
        >
          {isRtl ? <ArrowRight size={20} aria-hidden="true" /> : <ArrowLeft size={20} aria-hidden="true" />}
        </button>
        <div className="academy-page__heading">
          <p className="academy-page__eyebrow">{t('sidebar.brand')}</p>
          <h1>{t('sidebar.brand')} {t('sidebar.academy')}</h1>
          <p className="academy-page__subtitle">{t('sidebar.tagline')}</p>
        </div>
      </header>

      <div className="academy-page__stack">
        <PromoBanner />

        <CategoryChips
          options={LESSON_CATEGORY_OPTIONS}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        <section
          className="academy-lessons-grid"
          aria-label={isRtl ? 'دروس الأكاديمية' : 'Academy lessons'}
        >
          {filteredLessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </section>
      </div>
    </div>
  )
}

export default AcademyPage
