import type { Anime } from './api'
import type { BrowseFilters } from './anilist'
import { allFeatured } from './featured'

export type Route =
  | { page: 'home' }
  | { page: 'browse'; filters: BrowseFilters }
  | { page: 'anime'; id: number }

export const genres = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mahou Shoujo', 'Mecha', 'Music',
  'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural',
  'Thriller',
]

export const formats = ['TV', 'MOVIE', 'ONA', 'OVA', 'SPECIAL', 'TV_SHORT']

export const sorts = [
  { value: 'POPULARITY_DESC', name: 'Most popular' },
  { value: 'SCORE_DESC', name: 'Highest rated' },
  { value: 'TRENDING_DESC', name: 'Trending' },
  { value: 'START_DATE_DESC', name: 'Newest' },
]

export function readRoute(hash: string): Route {
  const [path, search = ''] = hash.split('?')
  const match = /^#\/anime\/(\d{1,9})$/.exec(path)
  if (match) return { page: 'anime', id: Number(match[1]) }
  if (path === '#/browse') {
    const params = new URLSearchParams(search)
    const pick = (name: string, allowed: string[]) => {
      const value = params.get(name) ?? ''
      return allowed.includes(value) ? value : ''
    }
    const year = params.get('year') ?? ''
    return {
      page: 'browse',
      filters: {
        genre: pick('genre', genres),
        format: pick('format', formats),
        year: /^\d{4}$/.test(year) ? year : '',
        sort: pick('sort', sorts.map((sort) => sort.value)) || sorts[0].value,
      },
    }
  }
  return { page: 'home' }
}

export function animeHref(id: number) {
  return `#/anime/${id}`
}

export function browseHref(filters: Partial<BrowseFilters> = {}) {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(filters)) {
    if (value && !(name === 'sort' && value === sorts[0].value)) params.set(name, value)
  }
  const search = params.toString()
  return search ? `#/browse?${search}` : '#/browse'
}

// Kept so a chosen anime shows immediately, and still shows if AniList is down.
const opened = new Map<number, Anime>()

export function openAnime(anime: Anime) {
  opened.set(anime.id, anime)
  window.location.hash = animeHref(anime.id)
}

export function findAnime(id: number): Anime | null {
  return opened.get(id) ?? allFeatured.find((anime) => anime.id === id) ?? null
}
