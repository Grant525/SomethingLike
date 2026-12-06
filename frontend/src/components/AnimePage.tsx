import { useEffect, useRef } from 'react'
import {
  fetchDetail, formatName, mediaFromAnime, mediaTitle, plainParagraphs, sentenceCase,
  type MediaDetail,
} from '../anilist'
import { browseHref, findAnime } from '../route'
import { useLoad } from '../useLoad'
import AnimeCard from './AnimeCard'
import Cover from './Cover'

function facts(detail: MediaDetail) {
  const next = detail.nextAiringEpisode
  const date =
    next &&
    new Date(next.airingAt * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const rows: [string, string | number | null | undefined][] = [
    ['Format', formatName(detail.format)],
    ['Episodes', detail.episodes],
    ['Episode length', detail.duration && `${detail.duration} minutes`],
    ['Status', detail.status && sentenceCase(detail.status)],
    ['Next episode', next && `Episode ${next.episode}, ${date}`],
    [
      'Season',
      detail.season && detail.seasonYear && `${sentenceCase(detail.season)} ${detail.seasonYear}`,
    ],
    ['Studio', detail.studios.nodes.map((studio) => studio.name).join(', ')],
    ['Source', detail.source && sentenceCase(detail.source)],
    ['On AniList lists', detail.popularity?.toLocaleString()],
  ]
  return rows.filter(([, value]) => value)
}

function trailerUrl(detail: MediaDetail) {
  if (!detail.trailer) return null
  const id = encodeURIComponent(detail.trailer.id)
  if (detail.trailer.site === 'youtube') return `https://www.youtube.com/watch?v=${id}`
  if (detail.trailer.site === 'dailymotion') return `https://www.dailymotion.com/video/${id}`
  return null
}

export default function AnimePage({ id }: { id: number }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { state, retry } = useLoad(`anime-${id}`, () => fetchDetail(id))
  const detail = state.status === 'done' ? state.data : null
  const local = findAnime(id)
  const media = detail ?? (local && mediaFromAnime(local))
  const title = media ? mediaTitle(media) : null

  useEffect(() => {
    if (title) document.title = `${title} | SomethingLike`
    if (title) headingRef.current?.focus({ preventScroll: true })
  }, [title])

  if (!media) {
    return state.status === 'loading' ? (
      <div className="banner banner-loading" aria-busy="true" />
    ) : (
      <section className="wrap section not-found">
        <h1>This anime didn’t load</h1>
        <p>The link may be wrong, or AniList may be busy. Try again, or search above.</p>
        <button type="button" className="button" onClick={retry}>
          Try again
        </button>
      </section>
    )
  }

  const art = detail?.bannerImage ?? media.coverImage.extraLarge
  const trailer = detail && trailerUrl(detail)
  const streams = (detail?.externalLinks ?? []).filter(
    (link, i, all) =>
      link.type === 'STREAMING' &&
      link.url.startsWith('https://') &&
      all.findIndex((other) => other.type === 'STREAMING' && other.site === link.site) === i,
  )
  const related = (detail?.relations.edges ?? []).filter(
    ({ node }) => node.type === 'ANIME' && !node.isAdult,
  )
  const paragraphs = plainParagraphs(detail?.description ?? null)

  return (
    <article>
      <div className={`banner ${detail?.bannerImage ? '' : 'banner-blurred'}`}>
        {art && <img src={art} alt="" fetchPriority="high" />}
      </div>

      <div className="wrap detail">
        <aside className="detail-side">
          <Cover
            key={media.coverImage.extraLarge}
            url={media.coverImage.extraLarge ?? media.coverImage.large}
            className="detail-cover"
            width={230}
            height={325}
            priority="high"
          />
          {streams.length > 0 && (
            <section>
              <h2 className="side-heading">Watch on</h2>
              <ul className="side-links" role="list">
                {streams.map((link) => (
                  <li key={link.site}>
                    <a href={link.url}>{link.site}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {detail && (
            <section>
              <h2 className="side-heading">Details</h2>
              <dl className="facts">
                {facts(detail).map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </aside>

        <div className="detail-main">
          <header className="detail-header">
            <h1 ref={headingRef} tabIndex={-1}>
              {title}
            </h1>
            {media.title.romaji !== title && <p className="detail-second">{media.title.romaji}</p>}
            <div className="detail-actions">
              {media.averageScore && (
                <p className="detail-score">
                  <strong>{media.averageScore}%</strong> average score
                </p>
              )}
              {trailer && (
                <a className="button" href={trailer}>
                  Watch trailer
                </a>
              )}
              <a className="button button-quiet" href={`https://anilist.co/anime/${id}`}>
                View on AniList
              </a>
            </div>
            {media.genres.length > 0 && (
              <ul className="chips chips-dark" role="list" aria-label="Genres">
                {media.genres.map((genre) => (
                  <li key={genre}>
                    <a className="chip" href={browseHref({ genre })}>
                      {genre}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </header>

          {state.status === 'error' && (
            <div className="notice" role="alert">
              <p>AniList didn’t respond, so some details are missing.</p>
              <button type="button" className="button" onClick={retry}>
                Try again
              </button>
            </div>
          )}

          {paragraphs.length > 0 && (
            <section className="detail-section prose">
              <h2>Story</h2>
              {paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </section>
          )}

          <section className="detail-section">
            <h2>More like {title}</h2>
            <p className="notice">Recommendations aren’t ready yet. Matches will appear here.</p>
          </section>

          {related.length > 0 && (
            <section className="detail-section">
              <h2>Same series</h2>
              <ul className="grid grid-small" role="list">
                {related.slice(0, 8).map(({ relationType, node }) => (
                  <li key={node.id}>
                    <AnimeCard media={node} note={sentenceCase(relationType)} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {detail && detail.characters.edges.length > 0 && (
            <section className="detail-section">
              <h2>Characters</h2>
              <ul className="characters" role="list">
                {detail.characters.edges.map(({ role, node }) => (
                  <li key={node.id} className="character">
                    <Cover url={node.image.medium} className="character-image" width={64} height={80} />
                    <span>
                      <span className="card-title">{node.name.full}</span>
                      <span className="card-detail">{sentenceCase(role)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  )
}
