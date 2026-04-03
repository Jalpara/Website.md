import FitnessActivityCard from "@/components/FitnessActivityCard";
import FitnessHeatmap from "@/components/FitnessHeatmap";
import SectionHeading from "@/components/SectionHeading";
import { getFitnessOverview } from "@/lib/content";

export const metadata = {
  title: "Fitness",
  description: "A Strava-backed fitness dashboard with streaks, rolling stats, and a contribution graph.",
};

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/75 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
        {label}
      </p>
      <p className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
        {value}
      </p>
      {hint ? <p className="mt-2 text-sm text-stone-600">{hint}</p> : null}
    </div>
  );
}

export default async function FitnessPage() {
  const overview = await getFitnessOverview();
  const { stats, heatmap, breakdown, recentActivities } = overview;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Fitness"
        title="Training, consistency, and momentum in one place"
        description="This dashboard pulls from Strava when configured and shows long-term consistency, rolling weekly and monthly trends, and your recent activity."
      />

      <div className="rounded-[2rem] border border-white/10 bg-stone-950 px-6 py-4 text-sm text-stone-200 shadow-[0_20px_60px_rgba(15,23,42,0.2)]">
        Data source: <span className="font-semibold capitalize">{overview.source}</span>
        {overview.athleteName ? (
          <span className="ml-3 text-stone-400">for {overview.athleteName}</span>
        ) : null}
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current streak"
          value={`${stats.currentStreak}d`}
          hint="Consecutive active days ending today or yesterday."
        />
        <StatCard
          label="Longest streak"
          value={`${stats.longestStreak}d`}
          hint="Best run of consecutive workout days."
        />
        <StatCard
          label="Active days"
          value={stats.activeDays}
          hint="Days with at least one logged activity."
        />
        <StatCard
          label="Total time"
          value={`${Math.round(stats.totalDurationMinutes / 60)}h`}
          hint={`${stats.totalActivities} total sessions logged.`}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(59,130,246,0.14),_rgba(255,255,255,0.82))] p-6 shadow-[0_20px_70px_rgba(59,130,246,0.12)]">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            This week
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Sessions
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {stats.weekly.activities}
              </p>
            </div>
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Active days
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {stats.weekly.activeDays}
              </p>
            </div>
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Time
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {Math.round(stats.weekly.durationMinutes / 60)}h
              </p>
            </div>
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Distance
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {stats.weekly.distanceKm.toFixed(1)} km
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(249,115,22,0.16),_rgba(255,255,255,0.82))] p-6 shadow-[0_20px_70px_rgba(249,115,22,0.12)]">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            This month
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Sessions
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {stats.monthly.activities}
              </p>
            </div>
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Active days
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {stats.monthly.activeDays}
              </p>
            </div>
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Time
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {Math.round(stats.monthly.durationMinutes / 60)}h
              </p>
            </div>
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Distance
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {stats.monthly.distanceKm.toFixed(1)} km
              </p>
            </div>
          </div>
        </div>
      </section>

      <FitnessHeatmap heatmap={heatmap} />

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(16,185,129,0.14),_rgba(255,255,255,0.82))] p-6 shadow-[0_20px_70px_rgba(16,185,129,0.12)]">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Totals
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Distance
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {stats.totalDistanceKm.toFixed(1)} km
              </p>
            </div>
            <div className="rounded-3xl bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Sessions
              </p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">
                {stats.totalActivities}
              </p>
            </div>
          </div>

          <h3 className="mt-8 text-lg font-semibold text-stone-950">
            Activity mix
          </h3>
          {breakdown.length > 0 ? (
            <div className="mt-4 space-y-3">
              {breakdown.map((item) => (
                <div
                  key={item.type}
                  className="rounded-3xl bg-white/70 p-4 text-sm text-stone-700"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-stone-950">
                      {item.type}
                    </span>
                    <span>{item.count} sessions</span>
                  </div>
                  <p className="mt-2 text-stone-600">
                    {item.durationMinutes} minutes
                    {item.distanceKm > 0
                      ? ` • ${item.distanceKm.toFixed(1)} km`
                      : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-3xl bg-white/70 p-4 text-sm leading-7 text-stone-600">
              No activities logged yet. Add markdown files to `content/fitness`
              and this breakdown will populate automatically.
            </div>
          )}
        </div>

        <div className="space-y-4">
          <section>
            <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
              Recent activity
            </h2>
            <div className="mt-4 grid gap-4">
              {recentActivities.length > 0 ? (
                recentActivities.map((activity) => (
                  <FitnessActivityCard
                    key={`${activity.slug}-${activity.activityDate}`}
                    activity={activity}
                  />
                ))
              ) : (
                <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-12 text-center">
                  <h3 className="text-xl font-semibold text-stone-900">
                    No fitness logs yet
                  </h3>
                  <p className="mt-2 text-stone-600">
                    Start adding markdown workout logs under `content/fitness`
                    and the graph, streaks, and stats will populate.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
