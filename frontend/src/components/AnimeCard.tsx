import { mediaSummary, mediaTitle, type Media } from '../anilist'
import { animeHref } from '../route'
import Cover from './Cover'

export default function AnimeCard({ media, note }: { media: Media; note?: string }) {
  const summary = note ?? mediaSummary(media)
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
