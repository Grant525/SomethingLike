import { browseHref, openAnime, type Route } from '../route'
import AnimeSearch from './AnimeSearch'

const links = [
  { name: 'Browse', href: browseHref() },
  { name: 'Trending', href: browseHref({ sort: 'TRENDING_DESC' }) },
  { name: 'Top rated', href: browseHref({ sort: 'SCORE_DESC' }) },
  { name: 'Films', href: browseHref({ format: 'MOVIE' }) },
]

export default function SiteHeader({ route, hash }: { route: Route; hash: string }) {
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="logo" href="#/">
          SomethingLike
        </a>
        <nav aria-label="Main">
          {links.map((link) => (
            <a
              key={link.name}
              className="nav-link"
              href={link.href}
              aria-current={hash === link.href ? 'page' : undefined}
            >
              {link.name}
            </a>
          ))}
        </nav>
        {route.page !== 'home' && <AnimeSearch key={hash} variant="compact" onSelect={openAnime} />}
      </div>
    </header>
  )
}
