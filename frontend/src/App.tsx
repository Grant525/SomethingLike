import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import AnimePage from './components/AnimePage'
import BrowsePage from './components/BrowsePage'
import HomePage from './components/HomePage'
import SiteFooter from './components/SiteFooter'
import SiteHeader from './components/SiteHeader'
import { readRoute } from './route'

export default function App() {
  const [hash, setHash] = useState(window.location.hash)
  const path = hash.split('?')[0]
  const lastPath = useRef(path)
  const route = readRoute(hash)

  useEffect(() => {
    const update = () => setHash(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    if (route.page === 'home') document.title = 'SomethingLike'
    if (route.page === 'browse') document.title = 'Browse | SomethingLike'
  }, [route.page])

  // Changing a filter keeps the scroll position; opening a page starts at its top.
  useLayoutEffect(() => {
    if (lastPath.current !== path) window.scrollTo(0, 0)
    lastPath.current = path
  }, [path])

  return (
    <>
      <SiteHeader route={route} hash={hash} />
      <main>
        {route.page === 'home' && <HomePage />}
        {route.page === 'browse' && <BrowsePage filters={route.filters} />}
        {route.page === 'anime' && <AnimePage key={route.id} id={route.id} />}
      </main>
      <SiteFooter />
    </>
  )
}
