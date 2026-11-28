import './feedback.css'

interface SkeletonProps {
  height?: string
  width?: string
  borderRadius?: string
}

export function Skeleton({ height = '1rem', width = '100%', borderRadius }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className="pg-skeleton"
      style={{
        blockSize: height,
        inlineSize: width,
        ...(borderRadius ? { borderRadius } : {}),
      }}
    />
  )
}
