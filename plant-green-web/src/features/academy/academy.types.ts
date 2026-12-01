export type LessonStatus = 'new' | 'in-progress' | 'completed' | 'locked'

export type LessonCategory =
  | 'irrigation'
  | 'pest-control'
  | 'equipment'
  | 'business'

export interface Lesson {
  id: string
  title: string
  titleAr: string
  instructor: string
  instructorAr: string
  thumbnailUrl: string
  durationMinutes: number
  category: LessonCategory
  status: LessonStatus
  /** Percentage complete (0–100); only present when status === 'in-progress'. */
  progressPercent?: number
  enrolledCount: number
}

export interface LessonCategoryOption {
  id: 'all' | LessonCategory
  labelEn: string
  labelAr: string
}
