import Link from "next/link";

export default function SongCard({ song }) {
  return (
    <Link
      href={`/instruments/${song.instrument}/${song.slug}`}
      className="group rounded-[2rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:border-sky-300/40 hover:shadow-[0_30px_70px_rgba(14,165,233,0.12)]"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
          {song.instrumentLabel}
        </span>
        {song.difficulty ? (
          <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-900">
            {song.difficulty}
          </span>
        ) : null}
      </div>
      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-stone-950">
        {song.title}
      </h2>
      {song.composer ? (
        <p className="mt-2 text-sm text-stone-600">{song.composer}</p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-500">
        {song.tempo ? (
          <span className="rounded-full bg-stone-100 px-3 py-1">
            {song.tempo}
          </span>
        ) : null}
        {song.key ? (
          <span className="rounded-full bg-stone-100 px-3 py-1">
            Key: {song.key}
          </span>
        ) : null}
        {song.notes.length ? (
          <span className="rounded-full bg-stone-100 px-3 py-1">
            {song.notes.length} notes
          </span>
        ) : null}
        {song.recordingUrl ? (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-900">
            Recording
          </span>
        ) : null}
      </div>
      {song.description ? (
        <p className="mt-4 line-clamp-2 text-sm leading-7 text-stone-600">
          {song.description}
        </p>
      ) : null}
    </Link>
  );
}
