import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { mediaFromRecommended } from '../anilist'
import { fetchRecommendations, type RecommendationMethod } from '../api'
import { useLoad } from '../useLoad'
import AnimeCard from './AnimeCard'

const TABS: { method: RecommendationMethod; label: string; intro: string; empty: string }[] = [
  {
    method: 'tags',
    label: 'Similar themes',
    intro: 'Anime that share the most tags with this one, favouring the same format and country.',
    empty: 'This anime doesn’t have enough tags to find close matches.',
  },
  {
    method: 'embedding',
    label: 'Fans also liked',
    intro: 'Anime that AniList users recommend alongside the same shows as this one.',
    empty: 'AniList users haven’t recommended enough anime alongside this one yet.',
  },
]

function RecommendationGrid({ id, tab }: { id: number; tab: (typeof TABS)[number] }) {
  const { state, retry } = useLoad(`recommendations-${tab.method}-${id}`, () =>
    fetchRecommendations(id, tab.method),
  )

  if (state.status === 'loading') {
    return (
      <ul className="grid grid-small" role="list" aria-busy="true" aria-label="Loading">
        {Array.from({ length: 10 }, (_, i) => (
          <li key={i} className="card-placeholder" />
        ))}
      </ul>
    )
  }

  const results = state.status === 'done' ? state.data : null
  if (!results) {
    return (
      <div className="notice" role="alert">
        <p>Recommendations didn’t load.</p>
        <button type="button" className="button" onClick={retry}>
          Try again
        </button>
      </div>
    )
  }

  if (results.length === 0) return <p className="notice">{tab.empty}</p>

  return (
    <ul className="grid grid-small" role="list">
      {results.map((anime) => (
        <li key={anime.id}>
          <AnimeCard media={mediaFromRecommended(anime)} summary={false} />
        </li>
      ))}
    </ul>
  )
}

/** Two tabs, one per recommendation method. A tab loads the first time it's opened. */
export default function Recommendations({ id, title }: { id: number; title: string }) {
  const baseId = useId()
  const [active, setActive] = useState(0)
  const [opened, setOpened] = useState(() => new Set([0]))
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  function select(index: number) {
    setActive(index)
    setOpened((current) => new Set(current).add(index))
  }

  // Arrow keys move between tabs; Tab moves on into the panel.
  function onKeyDown(event: KeyboardEvent) {
    const last = TABS.length - 1
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <section className="detail-section">
      <h2>More like {title}</h2>
      <div className="tabs" role="tablist" aria-label="Recommendation type" onKeyDown={onKeyDown}>
        {TABS.map((tab, i) => (
          <button
            key={tab.method}
            ref={(element) => {
              tabRefs.current[i] = element
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${i}`}
            className="tab"
            aria-selected={i === active}
            aria-controls={`${baseId}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {TABS.map((tab, i) => (
        <div
          key={tab.method}
          role="tabpanel"
          id={`${baseId}-panel-${i}`}
          className="tab-panel"
          aria-labelledby={`${baseId}-tab-${i}`}
          hidden={i !== active}
        >
          {/* kept mounted once opened, so switching back doesn't reload */}
          {opened.has(i) && (
            <>
              <p className="tab-intro">{tab.intro}</p>
              <RecommendationGrid id={id} tab={tab} />
            </>
          )}
        </div>
      ))}
    </section>
  )
}
