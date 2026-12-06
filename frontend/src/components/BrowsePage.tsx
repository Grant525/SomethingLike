import { useEffect, useId, useState } from 'react'
import { fetchBrowse, formatName, type BrowseFilters, type Media } from '../anilist'
import { browseHref, formats, genres, sorts } from '../route'
import AnimeCard from './AnimeCard'

interface SelectProps {
  label: string
  value: string
  options: { value: string; name: string }[]
  onChange: (value: string) => void
}

function Select({ label, value, options, onChange }: SelectProps) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  )
}

const thisYear = new Date().getFullYear()
const years = Array.from({ length: thisYear + 1 - 1960 + 1 }, (_, i) => String(thisYear + 1 - i))

function heading(filters: BrowseFilters) {
  const kind = filters.format === 'MOVIE' ? 'films' : 'anime'
  const name = `${filters.genre ? `${filters.genre} ${kind}` : kind}`
  const text = name.charAt(0).toUpperCase() + name.slice(1)
  return filters.year ? `${text} from ${filters.year}` : text
}

/** Mounted with a key per filter set, so results always start empty. */
function Results({ filters }: { filters: BrowseFilters }) {
  const [media, setMedia] = useState<Media[]>([])
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading')

  useEffect(() => {
    let current = true
    setStatus('loading')
    fetchBrowse(filters, page).then(
      (result) => {
        if (!current) return
        setMedia((old) => {
          const seen = new Set(old.map((item) => item.id))
          return [...old, ...result.media.filter((item) => !seen.has(item.id))]
        })
        setHasNext(result.hasNextPage)
        setStatus('done')
      },
      () => current && setStatus('error'),
    )
    return () => {
      current = false
    }
    // The key on this component changes with the filters.
  }, [page, attempt])

  return (
    <>
      <ul className="grid" role="list">
        {media.map((item) => (
          <li key={item.id}>
            <AnimeCard media={item} />
          </li>
        ))}
        {status === 'loading' &&
          Array.from({ length: 12 }, (_, i) => (
            <li key={`placeholder-${i}`} className="card-placeholder" aria-hidden="true" />
          ))}
      </ul>
      {status === 'done' && media.length === 0 && (
        <p className="notice">No anime match these filters. Try removing one.</p>
      )}
      {status === 'error' && (
        <div className="notice" role="alert">
          <p>AniList didn’t respond. Wait a minute, then try again.</p>
          <button type="button" className="button" onClick={() => setAttempt(attempt + 1)}>
            Try again
          </button>
        </div>
      )}
      {status === 'done' && hasNext && (
        <button type="button" className="button load-more" onClick={() => setPage(page + 1)}>
          Load more
        </button>
      )}
    </>
  )
}

export default function BrowsePage({ filters }: { filters: BrowseFilters }) {
  function change(update: Partial<BrowseFilters>) {
    window.location.hash = browseHref({ ...filters, ...update })
  }

  return (
    <div className="wrap section browse">
      <h1>{heading(filters)}</h1>
      <div className="fields">
        <Select
          label="Genre"
          value={filters.genre}
          options={[{ value: '', name: 'Any genre' }, ...genres.map((value) => ({ value, name: value }))]}
          onChange={(genre) => change({ genre })}
        />
        <Select
          label="Format"
          value={filters.format}
          options={[
            { value: '', name: 'Any format' },
            ...formats.map((value) => ({ value, name: formatName(value) ?? value })),
          ]}
          onChange={(format) => change({ format })}
        />
        <Select
          label="Year"
          value={filters.year}
          options={[{ value: '', name: 'Any year' }, ...years.map((value) => ({ value, name: value }))]}
          onChange={(year) => change({ year })}
        />
        <Select
          label="Sort by"
          value={filters.sort}
          options={sorts}
          onChange={(sort) => change({ sort })}
        />
      </div>
      <Results key={JSON.stringify(filters)} filters={filters} />
    </div>
  )
}
