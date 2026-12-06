import { displayTitle, type Anime, type RecommendedAnime } from './api'

// Browsing data comes straight from AniList's public API, the same source the
// database is imported from. Search still uses the SomethingLike database.
const ANILIST_URL = 'https://graphql.anilist.co'

export interface Media {
  id: number
  title: { english: string | null; romaji: string }
  coverImage: { extraLarge: string | null; large: string | null }
  bannerImage: string | null
  averageScore: number | null
  format: string | null
  seasonYear: number | null
  episodes: number | null
  genres: string[]
}

export interface SpotlightMedia extends Media {
  description: string | null
}

export interface MediaDetail extends SpotlightMedia {
  duration: number | null
  status: string | null
  season: string | null
  source: string | null
  popularity: number | null
  nextAiringEpisode: { episode: number; airingAt: number } | null
  studios: { nodes: { name: string }[] }
  trailer: { id: string; site: string } | null
  externalLinks: { site: string; url: string; type: string }[]
  characters: {
    edges: {
      role: string
      node: { id: number; name: { full: string }; image: { medium: string | null } }
    }[]
  }
  relations: {
    edges: { relationType: string; node: Media & { type: string; isAdult: boolean } }[]
  }
}

export interface HomeData {
  trending: SpotlightMedia[]
  airing: Media[]
  top: Media[]
  films: Media[]
}

export interface BrowseFilters {
  genre: string
  format: string
  year: string
  sort: string
}

const MEDIA_FIELDS = `
  id
  title { english romaji }
  coverImage { extraLarge large }
  bannerImage
  averageScore
  format
  seasonYear
  episodes
  genres
`

const cache = new Map<string, Promise<unknown>>()

function query<T>(text: string, variables: Record<string, unknown> = {}): Promise<T> {
  const key = text + JSON.stringify(variables)
  const cached = cache.get(key)
  if (cached) return cached as Promise<T>

  const request = (async () => {
    const response = await fetch(ANILIST_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: text, variables }),
      referrerPolicy: 'no-referrer',
    })
    if (!response.ok) throw new Error(`AniList responded with ${response.status}`)
    return (await response.json()).data as T
  })()
  cache.set(key, request)
  // Forget failures so "Try again" really tries again.
  request.catch(() => cache.delete(key))
  return request
}

export async function fetchHome(): Promise<HomeData> {
  const data = await query<Record<keyof HomeData, { media: never[] }>>(`{
    trending: Page(perPage: 18) {
      media(type: ANIME, isAdult: false, sort: TRENDING_DESC) { ${MEDIA_FIELDS} description }
    }
    airing: Page(perPage: 12) {
      media(type: ANIME, isAdult: false, status: RELEASING, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
    }
    top: Page(perPage: 10) {
      media(type: ANIME, isAdult: false, sort: SCORE_DESC) { ${MEDIA_FIELDS} }
    }
    films: Page(perPage: 18) {
      media(type: ANIME, isAdult: false, format: MOVIE, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
    }
  }`)
  return {
    trending: data.trending.media,
    airing: data.airing.media,
    top: data.top.media,
    films: data.films.media,
  }
}

export async function fetchBrowse(filters: BrowseFilters, page: number) {
  const variables: Record<string, unknown> = { page, sort: [filters.sort] }
  const params = ['$page: Int', '$sort: [MediaSort]']
  const args = ['type: ANIME', 'isAdult: false', 'sort: $sort']
  if (filters.genre) {
    variables.genre = filters.genre
    params.push('$genre: String')
    args.push('genre: $genre')
  }
  if (filters.format) {
    variables.format = filters.format
    params.push('$format: MediaFormat')
    args.push('format: $format')
  }
  if (filters.year) {
    variables.year = Number(filters.year)
    params.push('$year: Int')
    args.push('seasonYear: $year')
  }
  const data = await query<{
    Page: { pageInfo: { hasNextPage: boolean }; media: Media[] }
  }>(
    `query (${params.join(', ')}) {
      Page(page: $page, perPage: 30) {
        pageInfo { hasNextPage }
        media(${args.join(', ')}) { ${MEDIA_FIELDS} }
      }
    }`,
    variables,
  )
  return { media: data.Page.media, hasNextPage: data.Page.pageInfo.hasNextPage }
}

export async function fetchDetail(id: number): Promise<MediaDetail> {
  const data = await query<{ Media: MediaDetail }>(
    `query ($id: Int) {
      Media(id: $id, type: ANIME, isAdult: false) {
        ${MEDIA_FIELDS}
        description duration status season source popularity
        nextAiringEpisode { episode airingAt }
        studios(isMain: true) { nodes { name } }
        trailer { id site }
        externalLinks { site url type }
        characters(sort: [ROLE, RELEVANCE], perPage: 12) {
          edges { role node { id name { full } image { medium } } }
        }
        relations {
          edges { relationType(version: 2) node { ${MEDIA_FIELDS} type isAdult } }
        }
      }
    }`,
    { id },
  )
  return data.Media
}

export function mediaTitle(media: Media) {
  return media.title.english || media.title.romaji
}

export function mediaFromAnime(anime: Anime): Media {
  return {
    id: anime.id,
    title: { english: displayTitle(anime), romaji: anime.title_romaji },
    coverImage: { extraLarge: anime.cover_url, large: anime.cover_url },
    bannerImage: null,
    averageScore: null,
    format: null,
    seasonYear: null,
    episodes: anime.episodes,
    genres: [],
  }
}

export function mediaFromRecommended(anime: RecommendedAnime): Media {
  return {
    ...mediaFromAnime(anime),
    title: { english: anime.title_english, romaji: anime.title_romaji },
    coverImage: { extraLarge: anime.cover_url_extra_large, large: anime.cover_url },
    averageScore: anime.average_score,
    format: anime.format,
    seasonYear: anime.season_year,
    genres: anime.genres ?? [],
  }
}

const FORMATS: Record<string, string> = {
  TV: 'TV series',
  TV_SHORT: 'TV short',
  MOVIE: 'Film',
  SPECIAL: 'Special',
  OVA: 'OVA',
  ONA: 'Web series',
  MUSIC: 'Music video',
}

export function formatName(format: string | null) {
  return format ? (FORMATS[format] ?? format) : null
}

/** "LIGHT_NOVEL" becomes "Light novel". */
export function sentenceCase(value: string) {
  const text = value.replaceAll('_', ' ').toLowerCase()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function mediaSummary(media: Media) {
  const parts = [media.seasonYear, formatName(media.format)].filter(Boolean)
  if (parts.length > 0) return parts.join(' ')
  if (!media.episodes) return ''
  return media.episodes === 1 ? '1 episode' : `${media.episodes} episodes`
}

/** AniList descriptions contain HTML. Only their text is ever rendered. */
export function plainParagraphs(html: string | null) {
  if (!html) return []
  const marked = html.replace(/~!.*?!~/gs, '').replace(/<br\s*\/?>/gi, '\n')
  const text = new DOMParser().parseFromString(marked, 'text/html').body.textContent ?? ''
  return text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}
