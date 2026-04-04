import FitnessActivityCard from "@/components/FitnessActivityCard";
import FitnessHeatmap from "@/components/FitnessHeatmap";
import SectionHeading from "@/components/SectionHeading";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getFitnessOverview } from "@/lib/content";

export const metadata = {
  title: "Fitness",
  description: "A Strava-backed fitness dashboard with streaks, rolling stats, and a contribution graph.",
};

function MetricTile({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-foreground">{value}</p>
      {hint ? <p className="mt-2 text-sm text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export default async function FitnessPage() {
  const overview = await getFitnessOverview();
  const { stats, heatmap, breakdown, recentActivities, activities } = overview;
  const isConnected = overview.source === "strava";

  if (!isConnected) {
    return (
      <main className="flex w-full flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
        <SectionHeading
          eyebrow="Fitness"
          title="Training, consistency, and momentum in one place"
          description="This dashboard uses Strava for activity data."
        />

        <Card className="border-dashed border-border/70 bg-background/90">
          <CardContent className="px-6 py-12 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Strava not connected
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Connect Strava from the dashboard to populate the activity graph,
              totals, stats tabs, and recent activity grid.
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  const totalStats = [
    {
      label: "Current streak",
      value: `${stats.currentStreak}d`,
      hint: "Consecutive active days ending today or yesterday.",
    },
    {
      label: "Longest streak",
      value: `${stats.longestStreak}d`,
      hint: "Best run of consecutive workout days.",
    },
    {
      label: "Active days",
      value: stats.activeDays,
      hint: "Days with at least one logged activity.",
    },
    {
      label: "Total time",
      value: `${Math.round(stats.totalDurationMinutes / 60)}h`,
      hint: `${stats.totalActivities} sessions logged.`,
    },
  ];

  const weeklyStats = [
    {
      label: "Sessions",
      value: stats.weekly.activities,
      hint: "Sessions recorded this week.",
    },
    {
      label: "Active days",
      value: stats.weekly.activeDays,
      hint: "Distinct active days this week.",
    },
    {
      label: "Time",
      value: `${Math.round(stats.weekly.durationMinutes / 60)}h`,
      hint: "Training time this week.",
    },
    {
      label: "Distance",
      value: `${stats.weekly.distanceKm.toFixed(1)} km`,
      hint: "Distance covered this week.",
    },
  ];

  const monthlyStats = [
    {
      label: "Sessions",
      value: stats.monthly.activities,
      hint: "Sessions recorded this month.",
    },
    {
      label: "Active days",
      value: stats.monthly.activeDays,
      hint: "Distinct active days this month.",
    },
    {
      label: "Time",
      value: `${Math.round(stats.monthly.durationMinutes / 60)}h`,
      hint: "Training time this month.",
    },
    {
      label: "Distance",
      value: `${stats.monthly.distanceKm.toFixed(1)} km`,
      hint: "Distance covered this month.",
    },
  ];

  const currentYear = new Date().getFullYear();
  const annualActivities = activities.filter((activity) => {
    if (!activity.activityDate) {
      return false;
    }

    return new Date(activity.activityDate).getFullYear() === currentYear;
  });
  const annualActiveDays = new Set(
    annualActivities.map((activity) => activity.activityDate).filter(Boolean),
  ).size;
  const annualStats = [
    {
      label: "Sessions",
      value: annualActivities.length,
      hint: `Sessions recorded in ${currentYear}.`,
    },
    {
      label: "Active days",
      value: annualActiveDays,
      hint: `Distinct active days in ${currentYear}.`,
    },
    {
      label: "Time",
      value: `${Math.round(
        annualActivities.reduce(
          (total, activity) => total + activity.durationMinutes,
          0,
        ) / 60,
      )}h`,
      hint: `Training time in ${currentYear}.`,
    },
    {
      label: "Distance",
      value: `${annualActivities
        .reduce((total, activity) => total + activity.distanceKm, 0)
        .toFixed(1)} km`,
      hint: `Distance covered in ${currentYear}.`,
    },
  ];

  return (
    <main className="flex w-full flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Fitness"
        title="Training, consistency, and momentum in one place"
        description="Strava activity shown through a year-long graph, summary tabs, and recent sessions."
      />

      <section className="grid gap-6 xl:grid-cols-[max-content_minmax(320px,1fr)] xl:items-start">
        <div className="space-y-6">
          <FitnessHeatmap heatmap={heatmap} className="w-fit max-w-full" />

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Recent activity
              </h2>
              <p className="text-sm text-muted-foreground">
                {recentActivities.length} recent sessions
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {recentActivities.map((activity) => (
                <FitnessActivityCard
                  key={`${activity.slug}-${activity.activityDate}`}
                  activity={activity}
                />
              ))}
            </div>
          </section>
        </div>

        <Card className="border-border/70 bg-background/90 xl:sticky xl:top-24">
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="weekly" className="space-y-4">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="weekly">Weekly</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="annual">Annual</TabsTrigger>
                <TabsTrigger value="total">Total</TabsTrigger>
              </TabsList>
              <TabsContent value="weekly">
                <div className="grid gap-4">
                  {weeklyStats.map((item) => (
                    <MetricTile
                      key={item.label}
                      label={item.label}
                      value={item.value}
                      hint={item.hint}
                    />
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="monthly">
                <div className="grid gap-4">
                  {monthlyStats.map((item) => (
                    <MetricTile
                      key={item.label}
                      label={item.label}
                      value={item.value}
                      hint={item.hint}
                    />
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="annual">
                <div className="grid gap-4">
                  {annualStats.map((item) => (
                    <MetricTile
                      key={item.label}
                      label={item.label}
                      value={item.value}
                      hint={item.hint}
                    />
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="total">
                <div className="grid gap-4">
                  {totalStats.map((item) => (
                    <MetricTile
                      key={item.label}
                      label={item.label}
                      value={item.value}
                      hint={item.hint}
                    />
                  ))}
                  <MetricTile
                    label="Distance"
                    value={`${stats.totalDistanceKm.toFixed(1)} km`}
                    hint="Total recorded distance."
                  />
                  <MetricTile
                    label="Sessions"
                    value={stats.totalActivities}
                    hint="All recorded sessions so far."
                  />
                  <MetricTile
                    label="Activity mix"
                    value={breakdown.length}
                    hint="Different activity types tracked."
                  />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
