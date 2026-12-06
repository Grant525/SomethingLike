import { mediaSummary, mediaTitle, type Media } from '../anilist'
import { animeHref } from '../route'
import Cover from './Cover'

interface Props {
  media: Media
  note?: string
  /** Set to false to leave out the line under the title (year and format, or `note`). */
  summary?: boolean
}

export default function AnimeCard({ media, note, summary: showSummary = true }: Props) {
  const summary = showSummary ? (note ?? mediaSummary(media)) : null
  return (
    <a className="card" href={animeHref(media.id)}>
      <span className="card-art">
        <Cover
          url={media.coverImage.extraLarge ?? media.coverImage.large}
          className="card-cover"
          width={230}
          height={325}
        />
        {media.averageScore && (
          <span className="score">
            <span className="visually-hidden">Rated </span>
            {media.averageScore}%
          </span>
        )}
      </span>
      <span className="card-title">{mediaTitle(media)}</span>
      {summary && <span className="card-detail">{summary}</span>}
    </a>
  )
}
