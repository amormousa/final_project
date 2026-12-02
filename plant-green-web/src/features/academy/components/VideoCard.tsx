import { useState } from 'react'
import { CirclePlay, Clock3, Play } from 'lucide-react'
import type { Video } from '../academy.service'
import './VideoCard.css'

interface VideoCardProps {
  video: Video
  animationDelay?: number
  onWatch: (video: Video, trigger: HTMLButtonElement) => void
}

export function VideoCard({ video, animationDelay = 0, onWatch }: VideoCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const isPlaceholderThumbnail = video.thumbnail.includes('placehold.co')
  const isComingSoon = /real video coming soon/i.test(video.description) || !video.video_url.trim()

  const content = (
    <>
      {!isComingSoon && !isPlaceholderThumbnail && !imageFailed ? (
        <img
          className="academy-video-card__thumbnail"
          src={video.thumbnail}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className="academy-video-card__fallback" aria-hidden="true" />
      )}
      <span className="academy-video-card__scrim" aria-hidden="true" />
      <span className="academy-video-card__play-button" aria-hidden="true">
        {isComingSoon ? (
          <Clock3 className="academy-video-card__clock-icon" size={22} />
        ) : (
          <Play className="academy-video-card__play-icon" size={22} fill="currentColor" />
        )}
      </span>
      <span className="academy-video-card__badge">
        {isComingSoon ? 'قريبًا' : video.level}
      </span>
      {!isComingSoon && (
        <span className="academy-video-card__info">
          <span className="academy-video-card__title" role="heading" aria-level={2}>{video.title}</span>
          <span className="academy-video-card__meta">
            <CirclePlay size={14} aria-hidden="true" />
            <span>YouTube</span>
          </span>
        </span>
      )}
      {isComingSoon && (
        <span className="academy-video-card__info">
          <span className="academy-video-card__title" role="heading" aria-level={2}>{video.title}</span>
          <span className="academy-video-card__meta">فيديو قيد التجهيز</span>
        </span>
      )}
    </>
  )

  return isComingSoon ? (
    <article
      className="academy-video-card academy-video-card--coming-soon"
      style={{ animationDelay: `${animationDelay}ms` }}
      aria-label={`تشغيل الفيديو: ${video.title}`}
    >
      {content}
    </article>
  ) : (
    <button
      className="academy-video-card"
      type="button"
      style={{ animationDelay: `${animationDelay}ms` }}
      aria-label={`تشغيل الفيديو: ${video.title}`}
      onClick={(event) => onWatch(video, event.currentTarget)}
    >
      {content}
    </button>
  )
}
