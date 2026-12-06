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

export async function searchAnime(query: string, signal: AbortSignal): Promise<Anime[]> {
  const params = new URLSearchParams({ q: query })
  const response = await fetch(`/api/anime/search?${params}`, { signal })
  if (!response.ok) throw new Error(`Search failed with status ${response.status}`)
  return response.json()
}
