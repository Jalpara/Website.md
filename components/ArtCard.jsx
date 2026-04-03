import Image from "next/image";

export default function ArtCard({ artwork }) {
  return (
    <article className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/70 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
      {artwork.imageUrl ? (
        <div className="relative aspect-[4/3] bg-stone-100">
          <Image
            src={artwork.imageUrl}
            alt={artwork.title}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center bg-[linear-gradient(135deg,_#f5f5f4,_#e7e5e4)] p-6 text-center text-lg font-semibold text-stone-500">
          {artwork.title}
        </div>
      )}
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
              {artwork.medium}
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-stone-950">
              {artwork.title}
            </h2>
          </div>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
            {artwork.status}
          </span>
        </div>
        {artwork.dateLabel ? (
          <p className="text-sm text-stone-500">{artwork.dateLabel}</p>
        ) : null}
        {artwork.description ? (
          <p className="text-sm leading-7 text-stone-600">
            {artwork.description}
          </p>
        ) : null}
        {artwork.tools.length > 0 ? (
          <div className="flex flex-wrap gap-2 text-xs text-stone-500">
            {artwork.tools.map((tool) => (
              <span key={tool} className="rounded-full bg-stone-100 px-3 py-1">
                {tool}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
