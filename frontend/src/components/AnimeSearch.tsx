import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { displayTitle, episodeText, searchAnime, secondaryTitle, type Anime } from '../api'
import Cover from './Cover'

interface Props {
  variant: 'hero' | 'compact'
  onSelect: (anime: Anime) => void
}

type SearchState =
  | { status: 'idle' | 'loading' | 'error' }
  | { status: 'done'; results: Anime[] }

function Highlighted({ text, query }: { text: string; query: string }) {
  const words = query.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return text
  // In a longer search, only highlight a single letter where it stands alone.
  const pattern = words
    .map((word) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['‘’]/g, "['‘’]")
      return word.length === 1 && words.length > 1 ? `(?<!\\S)${escaped}(?!\\S)` : escaped
    })
    .join('|')
  // A capture group makes split() keep the matches, at odd positions.
  return text
    .split(new RegExp(`(${pattern})`, 'gi'))
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))
}

export default function AnimeSearch({ variant, onSelect }: Props) {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<SearchState>({ status: 'idle' })
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const id = useId()

  const trimmed = query.trim()
  const results = search.status === 'done' ? search.results : []
  const listOpen = open && results.length > 0

  useEffect(() => {
    if (!trimmed) {
      setSearch({ status: 'idle' })
      return
    }
    // Clear old results straight away so Enter can't pick a stale one.
    setSearch({ status: 'loading' })
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const found = await searchAnime(trimmed, controller.signal)
        if (controller.signal.aborted) return
        setActive(0)
        setSearch({ status: 'done', results: found })
      } catch {
        if (!controller.signal.aborted) setSearch({ status: 'error' })
      }
    }, 200)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmed, attempt])

  useEffect(() => {
    if (listOpen) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active, listOpen])

  useEffect(() => {
    function closeOnOutsidePress(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [])

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter and arrows belong to the input method while it is composing.
    if (event.nativeEvent.isComposing) return

    if (event.key === 'Escape') {
      event.preventDefault()
      if (open && trimmed) setOpen(false)
      else setQuery('')
    } else if (event.key === 'Tab') {
      // With an error showing, Tab must be able to reach "Try again".
      if (search.status !== 'error') setOpen(false)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (results.length === 0) return
      event.preventDefault()
      if (!open) {
        setOpen(true)
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((active + step + results.length) % results.length)
    } else if (event.key === 'Enter' && listOpen) {
      event.preventDefault()
      onSelect(results[active])
    }
  }

  let announcement = ''
  if (open && search.status === 'done') {
    announcement =
      results.length === 0
        ? `No anime titles match ${trimmed}`
        : `${results.length} ${results.length === 1 ? 'title' : 'titles'} found`
  }

  return (
    <div className={`search search-${variant}`} ref={rootRef}>
      <label className="visually-hidden" htmlFor={`${id}-input`}>
        Search anime
      </label>

      <div className="search-box">
        <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <input
          ref={inputRef}
          id={`${id}-input`}
          className="search-input"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={listOpen}
          aria-controls={`${id}-list`}
          aria-activedescendant={listOpen ? `${id}-option-${active}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={200}
          placeholder="Search anime"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />

        {open && trimmed && (
          <div className="dropdown">
            {search.status === 'loading' && <p className="dropdown-note">Searching</p>}

            {search.status === 'done' && results.length === 0 && (
              <p className="dropdown-note">
                No anime titles match “{trimmed}”. Check the spelling, or try the Japanese title.
              </p>
            )}

            {search.status === 'error' && (
              <div className="dropdown-note" role="alert">
                <p className="error-text">Search can’t reach the anime database.</p>
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setAttempt(attempt + 1)
                    inputRef.current?.focus()
                  }}
                >
                  Try again
                </button>
              </div>
            )}

            {listOpen && (
              <ul id={`${id}-list`} ref={listRef} role="listbox" aria-label="Matching anime">
                {results.map((anime, index) => {
                  const second = secondaryTitle(anime)
                  const episodes = episodeText(anime)
                  return (
                    <li
                      key={anime.id}
                      id={`${id}-option-${index}`}
                      role="option"
                      aria-selected={index === active}
                      className="option"
                      onPointerMove={() => setActive(index)}
                      // Keep focus in the input while clicking a row.
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => onSelect(anime)}
                    >
                      <Cover
                        url={anime.cover_url}
                        className="option-cover"
                        width={48}
                        height={68}
                        priority="low"
                      />
                      <span className="option-text">
                        <span className="option-title">
                          <Highlighted text={displayTitle(anime)} query={trimmed} />
                        </span>
                        {second && (
                          <span className="option-second">
                            <Highlighted text={second} query={trimmed} />
                          </span>
                        )}
                        {episodes && <span className="option-second">{episodes}</span>}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="visually-hidden" role="status">
        {announcement}
      </div>
    </div>
  )
}
