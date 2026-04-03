function getCellClasses(level) {
  if (level === 4) {
    return "bg-emerald-600";
  }

  if (level === 3) {
    return "bg-emerald-500";
  }

  if (level === 2) {
    return "bg-emerald-400";
  }

  if (level === 1) {
    return "bg-emerald-200";
  }

  return "bg-stone-200";
}

export default function FitnessHeatmap({ heatmap }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/75 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Activity graph
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Past one year, grouped by month like the LeetCode graph.
          </p>
        </div>
        <p className="text-sm text-stone-500">
          {heatmap.totalActiveDaysInRange} active days
        </p>
      </div>

      <div className="mt-6 overflow-x-auto">
        <div className="inline-flex items-end gap-4">
          {heatmap.months.map((month) => (
            <div key={month.key} className="space-y-3">
              <div
                className="grid grid-flow-col grid-rows-7 gap-1.5"
                style={{ gridTemplateColumns: `repeat(${month.columns}, minmax(0, 1fr))` }}
              >
                {month.cells.map((day) =>
                  day.isPlaceholder ? (
                    <div
                      key={day.key}
                      className="h-3 w-3 rounded-[3px] opacity-0"
                    />
                  ) : (
                    <div
                      key={day.key}
                      title={`${day.date}: ${day.count} activities, ${day.durationMinutes} min`}
                      className={`h-3 w-3 rounded-[3px] ${getCellClasses(day.level)}`}
                    />
                  ),
                )}
              </div>
              <p className="text-center text-xs font-medium text-stone-500">
                {month.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2 text-xs text-stone-500">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <span
            key={level}
            className={`h-3 w-3 rounded-[3px] ${getCellClasses(level)}`}
          />
        ))}
        <span>More</span>
      </div>
    </section>
  );
}
