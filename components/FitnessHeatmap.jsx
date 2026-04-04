import { cn } from "@/lib/utils";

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
    return "bg-emerald-200 dark:bg-emerald-900";
  }

  return "bg-stone-200 dark:bg-stone-800";
}

export default function FitnessHeatmap({ heatmap, className = "" }) {
  return (
    <section className={cn("rounded-xl border border-border/70 bg-background/90 p-6", className)}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Activity graph
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Past one year, grouped by month like the LeetCode graph.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          {heatmap.totalActiveDaysInRange} active days
        </p>
      </div>

      <div className="mt-6 overflow-x-auto">
        <div className="inline-flex items-end gap-4">
          {heatmap.months.map((month) => (
            <div key={month.key} className="space-y-3">
              <div
                className="grid grid-flow-col grid-rows-7 gap-1.5"
                style={{ gridTemplateColumns: `repeat(${month.columns}, minmax(0, 10px))` }}
              >
                {month.cells.map((day) =>
                  day.isPlaceholder ? (
                    <div
                      key={day.key}
                      className="size-2.5 rounded-[3px] opacity-0"
                    />
                  ) : (
                    <div
                      key={day.key}
                      title={`${day.date}: ${day.count} activities, ${day.durationMinutes} min`}
                      className={`size-2.5 rounded-[3px] ${getCellClasses(day.level)}`}
                    />
                  ),
                )}
              </div>
              <p className="text-center text-xs font-medium text-muted-foreground">
                {month.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2 text-xs text-muted-foreground">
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
