export interface Anime {
  id: number
  title_romaji: string
  title_english: string | null
  episodes: number | null
  cover_url: string | null
}

export function displayTitle(anime: Anime) {
  return anime.title_english || anime.title_romaji
}

/** The romaji title, when it adds something to the displayed title. */
export function secondaryTitle(anime: Anime) {
  const title = displayTitle(anime)
  return title.toLowerCase() === anime.title_romaji.toLowerCase() ? null : anime.title_romaji
}

export function episodeText(anime: Anime) {
  if (!anime.episodes) return null
  return anime.episodes === 1 ? '1 episode' : `${anime.episodes} episodes`
}

export interface RecommendedAnime extends Anime {
  cover_url_extra_large: string | null
  average_score: number | null
  format: string | null
  season_year: number | null
  genres: string[] | null
}

/** "tags": shared tags, format and country. "embedding": what AniList users recommend alongside it. */
export type RecommendationMethod = 'tags' | 'embedding'

const recommendationCache = new Map<string, Promise<RecommendedAnime[]>>()

export function fetchRecommendations(id: number, method: RecommendationMethod) {
  const key = `${id}/${method}`
  const cached = recommendationCache.get(key)
  if (cached) return cached

  const request = (async () => {
    const response = await fetch(`/api/anime/${id}/recommendations/${method}?limit=50`)
    if (!response.ok) throw new Error(`Recommendations failed with status ${response.status}`)
    return (await response.json()) as RecommendedAnime[]
  })()
  recommendationCache.set(key, request)
  // Forget failures so "Try again" really tries again.
  request.catch(() => recommendationCache.delete(key))
  return request
}

export async function searchAnime(query: string, signal: AbortSignal): Promise<Anime[]> {
  const params = new URLSearchParams({ q: query })
  const response = await fetch(`/api/anime/search?${params}`, { signal })
  if (!response.ok) throw new Error(`Search failed with status ${response.status}`)
  return response.json()
}
