import Link from "next/link";

function formatDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export default function WritingCard({ writing }) {
  return (
    <Link
      href={`/writing/${writing.slug}`}
      className="group rounded-[2rem] border border-white/10 bg-white/70 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:border-amber-300/40 hover:shadow-[0_30px_70px_rgba(217,119,6,0.12)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {writing.status ? (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-stone-700">
                {writing.status}
              </span>
            ) : null}
            {writing.series ? (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
                {writing.series}
              </span>
            ) : null}
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            {writing.title}
          </h2>
        </div>
        <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
          Read
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-500">
        {writing.publishDate ? (
          <span className="rounded-full bg-stone-100 px-3 py-1">
            {formatDate(writing.publishDate)}
          </span>
        ) : null}
        {writing.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-full bg-white px-3 py-1">
            {tag}
          </span>
        ))}
      </div>

      {writing.excerpt ? (
        <p className="mt-4 line-clamp-3 text-sm leading-7 text-stone-600">
          {writing.excerpt}
        </p>
      ) : null}
    </Link>
  );
}
