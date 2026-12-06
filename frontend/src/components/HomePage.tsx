import {
  fetchHome, mediaFromAnime, mediaSummary, mediaTitle, type HomeData, type Media,
} from '../anilist'
import { allFeatured } from '../featured'
import { animeHref, browseHref } from '../route'
import { useLoad } from '../useLoad'
import AnimeCard from './AnimeCard'
import Cover from './Cover'
import Hero from './Hero'
import Row from './Row'

const tileGenres = [
  'Action', 'Romance', 'Comedy', 'Fantasy', 'Sci-Fi', 'Drama', 'Supernatural', 'Psychological',
]

/** Gives each genre artwork from a title on this page, without repeats. */
function genreTiles(data: HomeData) {
  const pool = [...data.top, ...data.airing, ...data.films, ...data.trending]
  const used = new Set<number>()
  return tileGenres.map((genre) => {
    const match = pool.find(
      (media) => media.bannerImage && media.genres.includes(genre) && !used.has(media.id),
    )
    if (match) used.add(match.id)
    return { genre, art: match?.bannerImage ?? null }
  })
}

function TopList({ media }: { media: Media[] }) {
  return (
    <ol className="top-list" role="list">
      {media.map((item, i) => (
        <li key={item.id}>
          <a className="top-item" href={animeHref(item.id)}>
            <span className="top-rank">{i + 1}</span>
            <Cover url={item.coverImage.large} className="top-cover" width={48} height={68} />
            <span className="top-text">
              <span className="card-title">{mediaTitle(item)}</span>
              <span className="card-detail">{mediaSummary(item)}</span>
            </span>
            {item.averageScore && <span className="top-score">{item.averageScore}%</span>}
          </a>
        </li>
      ))}
    </ol>
  )
}

function Placeholder() {
  return (
    <div className="wrap section" aria-hidden="true">
      <ul className="grid">
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i} className="card-placeholder" />
        ))}
      </ul>
    </div>
  )
}

export default function HomePage() {
  const { state, retry } = useLoad('home', fetchHome)
  const data = state.status === 'done' ? state.data : null
  const picks = data ? data.trending.filter((media) => media.bannerImage).slice(0, 6) : []

  return (
    <>
      <Hero picks={picks} />

      {state.status === 'loading' && <Placeholder />}

      {state.status === 'error' && (
        <div className="wrap section">
          <div className="notice" role="alert">
            <p>Live charts from AniList didn’t load. Search still works.</p>
            <button type="button" className="button" onClick={retry}>
              Try again
            </button>
          </div>
          <h2 className="section-heading">Browse anime</h2>
          <ul className="grid" role="list">
            {allFeatured.map((anime) => (
              <li key={anime.id}>
                <AnimeCard media={mediaFromAnime(anime)} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {data && (
        <div className="wrap">
          <Row
            title="Trending now"
            href={browseHref({ sort: 'TRENDING_DESC' })}
            linkText="See all trending"
            media={data.trending}
          />

          <div className="columns">
            <section className="section">
              <div className="section-top">
                <h2>Airing now</h2>
              </div>
              <ul className="grid grid-small" role="list">
                {data.airing.map((media) => (
                  <li key={media.id}>
                    <AnimeCard media={media} />
                  </li>
                ))}
              </ul>
            </section>

            <section className="section">
              <div className="section-top">
                <h2>Highest rated</h2>
                <a className="text-link" href={browseHref({ sort: 'SCORE_DESC' })}>
                  See full chart
                </a>
              </div>
              <TopList media={data.top} />
            </section>
          </div>

          <section className="section">
            <div className="section-top">
              <h2>Genres</h2>
            </div>
            <ul className="tiles" role="list">
              {genreTiles(data).map(({ genre, art }) => (
                <li key={genre}>
                  <a className="tile" href={browseHref({ genre })}>
                    {art && <img src={art} alt="" loading="lazy" />}
                    <span>{genre}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <Row
            title="Popular films"
            href={browseHref({ format: 'MOVIE' })}
            linkText="See all films"
            media={data.films}
          />
        </div>
      )}
    </>
  )
}
