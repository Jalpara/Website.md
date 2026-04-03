export default function CourseCard({ course }) {
  return (
    <article className="rounded-[2rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-stone-950">
            {course.title}
          </h2>
          {course.provider ? (
            <p className="mt-2 text-sm font-medium text-stone-700">
              {course.provider}
            </p>
          ) : null}
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-900">
          {course.status}
        </span>
      </div>
      {course.description ? (
        <p className="mt-4 text-sm leading-7 text-stone-600">
          {course.description}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-500">
        {course.progress ? (
          <span className="rounded-full bg-stone-100 px-3 py-1">
            {course.progress}
          </span>
        ) : null}
        {course.dateLabel ? (
          <span className="rounded-full bg-stone-100 px-3 py-1">
            {course.dateLabel}
          </span>
        ) : null}
        {course.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-stone-100 px-3 py-1">
            {tag}
          </span>
        ))}
      </div>
      {course.url ? (
        <a
          href={course.url}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex text-sm font-semibold text-amber-700 transition hover:text-amber-800"
        >
          Open course
        </a>
      ) : null}
    </article>
  );
}
