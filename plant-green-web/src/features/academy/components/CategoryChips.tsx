import { useTranslation } from 'react-i18next'
import type { LessonCategoryOption } from '../academy.types'
import './CategoryChips.css'

interface CategoryChipsProps {
  options: LessonCategoryOption[]
  selected: LessonCategoryOption['id']
  onSelect: (id: LessonCategoryOption['id']) => void
}

export function CategoryChips({ options, selected, onSelect }: CategoryChipsProps) {
  const { i18n } = useTranslation()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? false

  return (
    <div
      className="academy-chips"
      role="group"
      aria-label={isRtl ? 'تصفية الدروس حسب الفئة' : 'Filter lessons by category'}
    >
      {options.map((option) => {
        const isActive = option.id === selected
        return (
          <button
            key={option.id}
            type="button"
            className="academy-chip"
            aria-pressed={isActive}
            onClick={() => onSelect(option.id)}
          >
            {isRtl ? option.labelAr : option.labelEn}
          </button>
        )
      })}
    </div>
  )
}
