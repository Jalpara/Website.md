function formatMetric(label, value) {
  if (!value) {
    return null;
  }

  return `${value} ${label}`;
}

export default function FitnessActivityCard({ activity }) {
  const metrics = [
    formatMetric("min", activity.durationMinutes),
    activity.distanceKm ? `${activity.distanceKm.toFixed(1)} km` : null,
    formatMetric("m gain", activity.elevationGainM),
    activity.steps ? `${activity.steps.toLocaleString()} steps` : null,
  ].filter(Boolean);

  const content = (
    <article className="rounded-[2rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
            {activity.type}
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-stone-950">
            {activity.title}
          </h3>
        </div>
        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
          {activity.activityDate}
        </span>
      </div>

      {metrics.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-500">
          {metrics.map((metric) => (
            <span key={metric} className="rounded-full bg-stone-100 px-3 py-1">
              {metric}
            </span>
          ))}
        </div>
      ) : null}

      {activity.description ? (
        <p className="mt-4 text-sm leading-7 text-stone-600">
          {activity.description}
        </p>
      ) : null}
    </article>
  );

  if (activity.externalUrl) {
    return (
      <a href={activity.externalUrl} target="_blank" rel="noreferrer">
        {content}
      </a>
    );
  }

  return content;
}
