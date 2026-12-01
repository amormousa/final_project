import { Lock, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Lesson, LessonCategory, LessonStatus } from '../academy.types'
import './LessonCard.css'

const STATUS_LABELS: Record<LessonStatus, { en: string; ar: string }> = {
  new: { en: 'New', ar: 'جديد' },
  'in-progress': { en: 'In Progress', ar: 'قيد التقدم' },
  completed: { en: 'Completed', ar: 'مكتمل' },
  locked: { en: 'Locked', ar: 'مقفل' },
}

const CATEGORY_LABELS: Record<LessonCategory, { en: string; ar: string }> = {
  irrigation: { en: 'Irrigation', ar: 'الري' },
  'pest-control': { en: 'Pest Control', ar: 'مكافحة الآفات' },
  equipment: { en: 'Equipment', ar: 'المعدات' },
  business: { en: 'Business', ar: 'الأعمال' },
}

export interface LessonCardProps {
  lesson: Lesson
  onSelect?: (lesson: Lesson) => void
}

export function LessonCard({ lesson, onSelect }: LessonCardProps) {
  const { i18n } = useTranslation()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? false

  const title = isRtl ? lesson.titleAr : lesson.title
  const instructor = isRtl ? lesson.instructorAr : lesson.instructor
  const statusLabel = isRtl ? STATUS_LABELS[lesson.status].ar : STATUS_LABELS[lesson.status].en
  const categoryLabel = isRtl ? CATEGORY_LABELS[lesson.category].ar : CATEGORY_LABELS[lesson.category].en
  const durationText = isRtl ? `${lesson.durationMinutes} د` : `${lesson.durationMinutes} min`
  const byLine = isRtl ? `بواسطة ${instructor}` : `By ${instructor}`
  const isLocked = lesson.status === 'locked'
  const isInProgress = lesson.status === 'in-progress'
  const progress = Math.max(0, Math.min(100, lesson.progressPercent ?? 0))

  const handleClick = () => {
    if (onSelect) {
      onSelect(lesson)
    } else {
      console.log('Selected lesson:', lesson.id, lesson.title)
    }
  }

  return (
    <article
      className="lesson-card"
      data-status={lesson.status}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <button
        type="button"
        className="lesson-card__trigger"
        onClick={handleClick}
        aria-label={`${title} — ${statusLabel}`}
      >
        <div className="lesson-card__media">
          <img
            className="lesson-card__thumbnail"
            src={lesson.thumbnailUrl}
            alt={title}
            loading="lazy"
          />
          <div className="lesson-card__hover-scrim" aria-hidden="true" />

          <span className="lesson-card__badge" data-status={lesson.status}>
            {isLocked && <Lock size={12} aria-hidden="true" />}
            {statusLabel}
          </span>

          {isInProgress && (
            <div
              className="lesson-card__progress-track"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={statusLabel}
            >
              <div
                className="lesson-card__progress-fill"
                style={{ inlineSize: `${progress}%` }}
              />
            </div>
          )}

          {isLocked ? (
            <span className="lesson-card__lock-center" aria-hidden="true">
              <Lock size={26} />
            </span>
          ) : (
            <span className="lesson-card__play" aria-hidden="true">
              <Play size={20} fill="currentColor" />
            </span>
          )}
        </div>

        <div className="lesson-card__body">
          <h3 className="lesson-card__title">{title}</h3>
          <p className="lesson-card__instructor">{byLine}</p>
          <p className="lesson-card__meta">
            <span>{durationText}</span>
            <span aria-hidden="true">·</span>
            <span>{categoryLabel}</span>
          </p>
        </div>
      </button>
    </article>
  )
}
