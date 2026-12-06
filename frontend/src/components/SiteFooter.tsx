import { browseHref, genres } from '../route'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div className="footer-about">
          <p className="logo">SomethingLike</p>
          <p>Find something like the anime you already love.</p>
          <p>
            Anime data and images from <a href="https://anilist.co">AniList</a>.
          </p>
        </div>
        <nav aria-label="Charts">
          <h2>Explore</h2>
          <ul role="list">
            <li><a href={browseHref()}>Most popular</a></li>
            <li><a href={browseHref({ sort: 'TRENDING_DESC' })}>Trending</a></li>
            <li><a href={browseHref({ sort: 'SCORE_DESC' })}>Top rated</a></li>
            <li><a href={browseHref({ format: 'MOVIE' })}>Films</a></li>
          </ul>
        </nav>
        <nav aria-label="Genres">
          <h2>Genres</h2>
          <ul className="footer-genres" role="list">
            {genres.map((genre) => (
              <li key={genre}>
                <a href={browseHref({ genre })}>{genre}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
