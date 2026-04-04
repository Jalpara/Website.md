import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  ShieldCheck,
} from "lucide-react";
import DashboardAuthPanel from "@/components/DashboardAuthPanel";
import DashboardAnalyticsChart from "@/components/DashboardAnalyticsChart";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getDashboardAnalyticsOverview,
  getDashboardApiStatus,
  getDashboardOverview,
} from "@/lib/dashboard";

export const metadata = {
  title: "Dashboard",
  description: "Owner-only dashboard overview for content, analytics, and API health.",
};

export default async function DashboardPage() {
  const overview = await getDashboardOverview();
  const apiStatus = await getDashboardApiStatus();
  const analytics = await getDashboardAnalyticsOverview();

  if (!overview.currentUser || !overview.currentUser.isAdmin) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-10 md:px-6">
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle>Owner-only dashboard</CardTitle>
            <CardDescription>
              Sign in with the owner account to manage content and integrations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardAuthPanel currentUser={overview.currentUser} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-6 px-4 py-8 md:px-6">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="size-5" />
              Overview
            </CardTitle>
            <CardDescription>
              Website signals, integration health, and the current content footprint.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Google Analytics
              </p>
              <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-foreground">
                {analytics.available ? (
                  <CheckCircle2 className="size-4 text-emerald-500" />
                ) : (
                  <AlertTriangle className="size-4 text-amber-500" />
                )}
                {analytics.available ? "Connected" : "Needs setup"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {analytics.available
                  ? process.env.GOOGLE_ANALYTICS_PROPERTY_ID
                  : analytics.reason || "Measurement tag is installed, but dashboard data access is not configured."}
              </p>
            </div>
            <div className="rounded-xl border border-sky-500/20 bg-sky-500/8 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                API Health
              </p>
              <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-foreground">
                <Activity className="size-4 text-primary" />
                {apiStatus.healthyCount} healthy
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {apiStatus.issueCount} items need attention.
              </p>
            </div>
            <div className="rounded-xl border border-violet-500/20 bg-violet-500/8 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Content Library
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">
                {overview.totalEntries} markdown entries
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Across {overview.collections.length} editable sections.
              </p>
            </div>
            <div
              className={`rounded-xl border p-4 ${
                overview.strava.connected
                  ? "border-emerald-500/20 bg-emerald-500/8"
                  : "border-amber-500/20 bg-amber-500/8"
              }`}
            >
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Strava
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">
                {overview.strava.connected ? "Connected" : "Disconnected"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {overview.strava.connected
                  ? overview.strava.athleteName || "Owner account linked"
                  : "Reconnect from the dashboard API flow."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {overview.strava.connected ? (
                  <a
                    href="/api/strava/disconnect"
                    className="inline-flex h-8 items-center gap-1 rounded-[min(var(--radius-md),10px)] border border-border bg-background px-2.5 text-sm shadow-xs transition hover:bg-muted hover:text-foreground"
                  >
                    Disconnect Strava
                  </a>
                ) : (
                  <a
                    href="/api/strava/connect"
                    className="inline-flex h-8 items-center gap-1 rounded-[min(var(--radius-md),10px)] bg-primary px-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/80"
                  >
                    Connect Strava
                  </a>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderKanban className="size-5" />
              Content Sections
            </CardTitle>
            <CardDescription>
              Quick snapshot of what is currently populated.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {overview.collections.map((collection) => (
              <div
                key={collection.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-foreground">{collection.label}</p>
                  <p className="text-sm text-muted-foreground">{collection.route}</p>
                </div>
                <Badge variant="secondary">{collection.count}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="size-5" />
            Analytics Graph
          </CardTitle>
          <CardDescription>
            Last 30 days of active users and page views from Google Analytics.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.available && analytics.series.length > 0 ? (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                    Active users
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {analytics.totals?.activeUsers ?? 0}
                  </p>
                </div>
                <div className="rounded-xl border border-sky-500/20 bg-sky-500/8 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                    Page views
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {analytics.totals?.pageViews ?? 0}
                  </p>
                </div>
              </div>
              <DashboardAnalyticsChart data={analytics.series} />
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/8 p-4 text-sm text-muted-foreground">
              {analytics.reason ||
                "Google Analytics dashboard data is not configured yet."}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="size-5" />
            API Status Summary
          </CardTitle>
          <CardDescription>
            The full diagnostics stay on the API Status page. This is the quick read.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {apiStatus.services.slice(0, 6).map((service) => (
            <div
              key={service.key}
              className={`rounded-xl border p-4 ${
                service.status === "healthy"
                  ? "border-emerald-500/20 bg-emerald-500/8"
                  : service.status === "error"
                    ? "border-rose-500/20 bg-rose-500/8"
                    : "border-amber-500/20 bg-amber-500/8"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-foreground">{service.name}</p>
                <Badge
                  variant={
                    service.status === "healthy"
                      ? "secondary"
                      : service.status === "error"
                        ? "destructive"
                        : "outline"
                  }
                >
                  {service.status === "healthy"
                    ? "Healthy"
                    : service.status === "error"
                      ? "Missing"
                      : "Needs attention"}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{service.summary}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
