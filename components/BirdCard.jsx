import Image from "next/image";
import Link from "next/link";

function BirdPlaceholder({ name }) {
  return (
    <div className="flex h-full min-h-56 items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.18),_transparent_55%),linear-gradient(135deg,_#14532d,_#052e16)] p-6 text-center text-lg font-semibold text-white">
      <span>{name}</span>
    </div>
  );
}

export default function BirdCard({ bird }) {
  return (
    <Link
      href={`/birds/${bird.slug}`}
      className="group overflow-hidden rounded-[2rem] border border-white/10 bg-white/70 shadow-[0_20px_70px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:border-emerald-300/40 hover:shadow-[0_30px_70px_rgba(16,185,129,0.14)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-emerald-100">
        {bird.api?.imageUrl ? (
          <Image
            src={bird.api.imageUrl}
            alt={bird.name}
            fill
            sizes="(min-width: 1280px) 24rem, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            style={{ objectPosition: bird.api?.imagePosition || "center" }}
          />
        ) : (
          <BirdPlaceholder name={bird.name} />
        )}
      </div>
      <div className="space-y-2 p-5">
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-emerald-700">
          {bird.library?.headline || bird.api?.description || "Bird note"}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
          {bird.name}
        </h2>
        {bird.api?.structured?.scientificName ? (
          <p className="text-sm italic text-stone-600">
            {bird.api.structured.scientificName}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 pt-1 text-xs text-stone-500">
          {bird.seenDate ? (
            <span className="rounded-full bg-stone-100 px-3 py-1">
              {bird.seenDate}
            </span>
          ) : null}
          {bird.audio?.audioUrl ? (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800">
              Listen available
            </span>
          ) : null}
          {bird.api?.structured?.conservationStatus ? (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
              {bird.api.structured.conservationStatus}
            </span>
          ) : null}
          {bird.library?.referenceUrl ? (
            <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-800">
              Wikipedia
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
