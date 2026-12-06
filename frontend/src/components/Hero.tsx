import { useState } from 'react'
import { mediaSummary, mediaTitle, plainParagraphs, type SpotlightMedia } from '../anilist'
import { animeHref, browseHref, openAnime } from '../route'
import AnimeSearch from './AnimeSearch'
import Cover from './Cover'

const quickGenres = ['Action', 'Romance', 'Fantasy', 'Slice of Life', 'Thriller', 'Sports']

export default function Hero({ picks }: { picks: SpotlightMedia[] }) {
  const [index, setIndex] = useState(0)
  const pick = picks[index]

  return (
    <section className="hero">
      <div className="hero-art" aria-hidden="true">
        {pick?.bannerImage && <img key={pick.id} src={pick.bannerImage} alt="" fetchPriority="high" />}
      </div>
      <div className="wrap hero-grid">
        <div className="hero-search">
          <h1>Find something like…</h1>
          <AnimeSearch variant="hero" onSelect={openAnime} />
          <ul className="chips" role="list" aria-label="Browse a genre">
            {quickGenres.map((genre) => (
              <li key={genre}>
                <a className="chip" href={browseHref({ genre })}>
                  {genre}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {pick && (
          <div className="spotlight">
            <div className="spotlight-main" aria-live="polite">
              <Cover
                key={pick.id}
                url={pick.coverImage.extraLarge}
                className="spotlight-cover"
                width={230}
                height={325}
                priority="high"
              />
              <div className="spotlight-text">
                <h2>{mediaTitle(pick)}</h2>
                <p className="spotlight-meta">
                  {mediaSummary(pick)}
                  {pick.averageScore && <span className="score-inline">{pick.averageScore}%</span>}
                </p>
                <p className="spotlight-description">{plainParagraphs(pick.description)[0]}</p>
                <a className="button" href={animeHref(pick.id)}>
                  View details
                </a>
              </div>
            </div>
            <div className="spotlight-picks" role="group" aria-label="Trending anime">
              {picks.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className="spotlight-pick"
                  aria-pressed={i === index}
                  aria-label={mediaTitle(item)}
                  onClick={() => setIndex(i)}
                >
                  <Cover
                    url={item.coverImage.large}
                    className="spotlight-thumb"
                    width={56}
                    height={78}
                    priority="low"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
