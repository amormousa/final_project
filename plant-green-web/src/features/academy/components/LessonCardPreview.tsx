import { MOCK_LESSONS } from '../academy.mock'
import { LessonCard } from './LessonCard'

/**
 * Isolated Phase 2 preview rendering one sample LessonCard per status
 * ('in-progress', 'new', 'completed', 'locked').
 */
export function LessonCardPreview() {
  const sampleLessons = MOCK_LESSONS.slice(0, 4)

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 'var(--space-5, 20px)',
        padding: 'var(--space-4, 16px)',
      }}
    >
      {sampleLessons.map((lesson) => (
        <LessonCard key={lesson.id} lesson={lesson} />
      ))}
    </div>
  )
}
