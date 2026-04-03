import Image from "next/image";

function PersonPlaceholder({ name }) {
  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,_#f59e0b,_#78350f)] text-lg font-semibold text-white">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function PersonCard({ person }) {
  const href = person.url || `/people/${person.slug}`;

  return (
    <a
      href={href}
      target={person.url ? "_blank" : undefined}
      rel={person.url ? "noreferrer" : undefined}
      className="group flex items-start gap-4 rounded-[2rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:border-amber-300/40 hover:shadow-[0_30px_70px_rgba(217,119,6,0.12)]"
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        {person.faviconUrl ? (
          <Image
            src={person.faviconUrl}
            alt={`${person.name} favicon`}
            fill
            sizes="64px"
            className="object-contain p-3"
          />
        ) : (
          <PersonPlaceholder name={person.name} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-stone-950">
            {person.name}
          </h2>
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
            Visit
          </span>
        </div>
        {person.title ? (
          <p className="mt-1 text-sm font-medium text-stone-700">
            {person.title}
          </p>
        ) : null}
        {person.role || person.company ? (
          <p className="mt-2 text-sm text-stone-600">
            {[person.role, person.company].filter(Boolean).join(" at ")}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-stone-500">
          {person.hostname ? (
            <span className="rounded-full bg-stone-100 px-3 py-1">
              {person.hostname}
            </span>
          ) : null}
          {person.location ? (
            <span className="rounded-full bg-stone-100 px-3 py-1">
              {person.location}
            </span>
          ) : null}
          {person.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-full bg-amber-50 px-3 py-1">
              {tag}
            </span>
          ))}
        </div>
        {person.description ? (
          <p className="mt-3 line-clamp-2 text-sm leading-7 text-stone-600">
            {person.description}
          </p>
        ) : null}
      </div>
    </a>
  );
}
