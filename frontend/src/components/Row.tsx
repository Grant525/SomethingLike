import { useEffect, useRef, useState } from 'react'
import type { Media } from '../anilist'
import AnimeCard from './AnimeCard'

interface Props {
  title: string
  href: string
  linkText: string
  media: Media[]
}

/** A row of covers that scrolls sideways, natively or with the two buttons. */
export default function Row({ title, href, linkText, media }: Props) {
  const trackRef = useRef<HTMLUListElement>(null)
  const previousRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const [ends, setEnds] = useState({ start: true, end: false })

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let frame = 0
    function measure() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!track) return
        const start = track.scrollLeft < 4
        const end = track.scrollLeft + track.clientWidth > track.scrollWidth - 4
        // A button that becomes disabled would drop keyboard focus.
        if (start && document.activeElement === previousRef.current) nextRef.current?.focus()
        if (end && document.activeElement === nextRef.current) previousRef.current?.focus()
        setEnds((old) => (old.start === start && old.end === end ? old : { start, end }))
      })
    }
    measure()
    track.addEventListener('scroll', measure, { passive: true })
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => {
      cancelAnimationFrame(frame)
      track.removeEventListener('scroll', measure)
      observer.disconnect()
    }
  }, [media])

  function scroll(direction: 1 | -1) {
    const track = trackRef.current
    track?.scrollBy({ left: direction * track.clientWidth * 0.85 })
  }

  return (
    <section className="section">
      <div className="section-top">
        <h2>{title}</h2>
        <a className="text-link" href={href}>
          {linkText}
        </a>
        <div className="row-buttons">
          <button
            ref={previousRef}
            type="button"
            className="round-button"
            aria-label={`Scroll ${title} back`}
            disabled={ends.start}
            onClick={() => scroll(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m14.5 5-7 7 7 7" />
            </svg>
          </button>
          <button
            ref={nextRef}
            type="button"
            className="round-button"
            aria-label={`Scroll ${title} forward`}
            disabled={ends.end}
            onClick={() => scroll(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9.5 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
      <ul className="row-track" role="list" ref={trackRef}>
        {media.map((item) => (
          <li key={item.id}>
            <AnimeCard media={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}
