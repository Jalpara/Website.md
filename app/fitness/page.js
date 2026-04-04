import FitnessActivityCard from "@/components/FitnessActivityCard";
import FitnessHeatmap from "@/components/FitnessHeatmap";
import SectionHeading from "@/components/SectionHeading";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFitnessOverview } from "@/lib/content";

export const metadata = {
  title: "Fitness",
  description: "A Strava-backed fitness dashboard with streaks, rolling stats, and a contribution graph.",
};

function StatCard({ label, value, hint }) {
  return (
    <Card className="border-border/70 bg-background/90">
      <CardContent className="pt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-3 text-4xl font-semibold tracking-tight text-foreground">
          {value}
        </p>
        {hint ? <p className="mt-2 text-sm text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

export default async function FitnessPage() {
  const overview = await getFitnessOverview();
  const { stats, heatmap, breakdown, recentActivities } = overview;
  const isConnected = overview.source === "strava";

  return (
    <main className="flex w-full flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Fitness"
        title="Training, consistency, and momentum in one place"
        description="This dashboard pulls from Strava when configured and shows long-term consistency, rolling weekly and monthly trends, and your recent activity."
      />

      <Card className="border-border/70 bg-background/90">
        <CardContent className="pt-6 text-sm">
          {isConnected ? (
            <>
              Data source: <span className="font-semibold capitalize">{overview.source}</span>
              {overview.athleteName ? (
                <span className="ml-3 text-muted-foreground">for {overview.athleteName}</span>
              ) : null}
            </>
          ) : (
            <span className="text-muted-foreground">
              Strava is not connected. Connect it from the dashboard to load live activity data.
            </span>
          )}
        </CardContent>
      </Card>

      {!isConnected ? (
        <Card className="border-dashed border-border/70 bg-background/90">
          <CardContent className="px-6 py-12 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Strava not connected
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Connect Strava from the dashboard to populate the activity graph,
              streaks, totals, and recent sessions.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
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
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">
              This week
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Sessions
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {stats.weekly.activities}
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Active days
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {stats.weekly.activeDays}
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Time
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {Math.round(stats.weekly.durationMinutes / 60)}h
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Distance
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {stats.weekly.distanceKm.toFixed(1)} km
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">
              This month
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Sessions
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {stats.monthly.activities}
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Active days
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {stats.monthly.activeDays}
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Time
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {Math.round(stats.monthly.durationMinutes / 60)}h
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Distance
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {stats.monthly.distanceKm.toFixed(1)} km
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      <FitnessHeatmap heatmap={heatmap} />

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">
              Totals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Distance
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {stats.totalDistanceKm.toFixed(1)} km
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Sessions
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {stats.totalActivities}
              </p>
            </div>
          </div>

          <h3 className="mt-8 text-lg font-semibold text-foreground">
              Activity mix
            </h3>
          {breakdown.length > 0 ? (
            <div className="mt-4 space-y-3">
              {breakdown.map((item) => (
                <div
                  key={item.type}
                  className="rounded-3xl border border-border/70 bg-muted/40 p-4 text-sm text-muted-foreground"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-foreground">
                      {item.type}
                    </span>
                    <span>{item.count} sessions</span>
                  </div>
                  <p className="mt-2 text-muted-foreground">
                    {item.durationMinutes} minutes
                    {item.distanceKm > 0
                      ? ` • ${item.distanceKm.toFixed(1)} km`
                      : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-3xl border border-border/70 bg-muted/40 p-4 text-sm leading-7 text-muted-foreground">
              No Strava activity data is available yet.
            </div>
          )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <section>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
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
                <div className="rounded-[2rem] border border-dashed border-border/70 bg-muted/20 px-6 py-12 text-center">
                  <h3 className="text-xl font-semibold text-foreground">
                    Strava not connected
                  </h3>
                  <p className="mt-2 text-muted-foreground">
                    Connect Strava from the dashboard to populate recent activity,
                    streaks, and the activity graph.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </section>
        </>
      )}
    </main>
  );
}
