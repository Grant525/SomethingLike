import { useState } from 'react'

interface Props {
  url: string | null
  className: string
  width: number
  height: number
  /** Leave out for covers further down the page, which load lazily. */
  priority?: 'high' | 'low'
}

/** Decorative: the title always appears as text beside it. */
export default function Cover({ url, className, width, height, priority }: Props) {
  const [failed, setFailed] = useState(false)

  if (!url || failed) return <span className={`${className} cover-missing`} aria-hidden="true" />

  return (
    <img
      className={className}
      src={url}
      alt=""
      width={width}
      height={height}
      fetchPriority={priority}
      loading={priority === 'high' ? undefined : 'lazy'}
      onError={() => setFailed(true)}
    />
  )
}
