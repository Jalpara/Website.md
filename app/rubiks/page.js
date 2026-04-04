import Link from "next/link";
import RubiksChart from "@/components/RubiksChart";
import RubiksTimerLauncher from "@/components/RubiksTimerLauncher";
import SectionHeading from "@/components/SectionHeading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getFirebaseSessionUser,
  getRubiksCompetitionState,
  getRubiksOverview,
} from "@/lib/content";

/* eslint-disable @next/next/no-img-element */

export const metadata = {
  title: "Rubik's Cube",
  description: "Practice logs, solve-time trends, and a compact beginner guide.",
};

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-[2rem] border border-border/70 bg-background/90 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-3 text-4xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {hint ? <p className="mt-2 text-sm text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function PracticeCard({ practice }) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            {practice.title}
          </h3>
          {practice.dateLabel ? (
            <p className="mt-2 text-sm text-muted-foreground">{practice.dateLabel}</p>
          ) : null}
        </div>
        <Badge variant="secondary">{practice.solveTime || "Pending"}</Badge>
      </div>
    </div>
  );
}

function Avatar({ name, photoUrl, tone = "blue" }) {
  const accentClass =
    tone === "amber"
      ? "bg-amber-100 text-amber-900"
      : "bg-blue-100 text-blue-900";

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className="h-10 w-10 rounded-full object-cover"
      />
    );
  }

  return (
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold ${accentClass}`}
    >
      {(name || "?").charAt(0).toUpperCase()}
    </div>
  );
}

export default async function RubiksPage({ searchParams }) {
  const overview = await getRubiksOverview();
  const currentUser = await getFirebaseSessionUser();
  const competition = await getRubiksCompetitionState();
  const resolvedSearchParams = await searchParams;
  const createdFile = resolvedSearchParams?.created ?? "";
  const competitionRecorded = resolvedSearchParams?.competition === "1";

  return (
    <main className="flex w-full flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Card className="border-border/70 bg-background/90">
        <CardContent className="space-y-6 pt-6">
          <SectionHeading
            eyebrow="Rubik's Cube"
            title="Practice faster solves and keep the method close"
            description="Track every solve in your existing `content/rubiks/Practice` format, watch your times trend downward, and keep the beginner method on the same page."
          />

          {createdFile ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-4 text-sm text-emerald-900">
              Created {createdFile}. Fill in the solve time in your practice note and refresh the page.
            </div>
          ) : null}

          {competitionRecorded ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-6 py-4 text-sm text-blue-900">
              That solve was also added to the competition leaderboard.
            </div>
          ) : null}

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Best time"
              value={overview.stats.bestTime}
              hint="Fastest solved practice so far."
            />
            <StatCard
              label="Latest time"
              value={overview.stats.latestTime}
              hint="Most recent solved practice."
            />
            <StatCard
              label="Average time"
              value={overview.stats.averageTime}
              hint="Average across solved sessions."
            />
            <StatCard
              label="Practice count"
              value={overview.stats.totalPractices}
              hint={`${overview.stats.solvedPractices} solves with recorded times.`}
            />
          </section>

          <div className="flex flex-wrap gap-3">
            <RubiksTimerLauncher
              mode="practice"
              currentUser={currentUser}
              disabled={!currentUser?.isOwner}
            />
            <RubiksTimerLauncher
              mode="competition"
              currentUser={currentUser}
              disabled={!currentUser}
            />
            <Link
              href="/rubiks"
              className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium shadow-xs transition hover:bg-muted"
            >
              Refresh page
            </Link>
          </div>
        </CardContent>
      </Card>

      <RubiksChart
        chart={{
          practice: overview.chart,
          competition: competition.chart,
        }}
      />

      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle>Leaderboard</CardTitle>
        </CardHeader>
        <CardContent>
          {competition.leaderboard.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {competition.leaderboard.slice(0, 8).map((entry, index) => (
                <div
                  key={entry.playerName}
                  className="rounded-xl border border-border/70 bg-muted/20 p-4 text-sm text-muted-foreground"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">
                        {index + 1}
                      </span>
                      <Avatar
                        name={entry.playerName}
                        photoUrl={entry.photoUrl}
                        tone="amber"
                      />
                      <span className="font-semibold text-foreground">
                        {entry.playerName}
                      </span>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-900">
                      {entry.bestTime}
                    </span>
                  </div>
                  <p className="mt-2 text-muted-foreground">
                    {entry.attemptCount} attempts • avg {entry.averageTime}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm leading-7 text-muted-foreground">
              No competitive solves yet. Sign in and record the
              first one.
            </p>
          )}
        </CardContent>
      </Card>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle>Beginner guide</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion defaultValue={overview.guide[0]?.slug} className="gap-3">
              {overview.guide.map((step, index) => (
                <AccordionItem
                  key={step.slug}
                  value={step.slug}
                  className="rounded-xl border border-border/70 bg-muted/20 px-4"
                >
                  <AccordionTrigger className="gap-4 py-4 text-base font-semibold no-underline hover:no-underline">
                    <span className="inline-flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-sm font-semibold text-amber-900">
                        {index + 1}
                      </span>
                      {step.title}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div
                      className="prose prose-stone max-w-none prose-headings:font-semibold prose-a:text-amber-700"
                      dangerouslySetInnerHTML={{ __html: step.contentHtml }}
                    />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle>Recent competition solves</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {competition.recentSolves.length > 0 ? (
              competition.recentSolves.slice(0, 6).map((solve) => (
                <div
                  key={solve.id}
                  className="rounded-xl border border-border/70 bg-muted/20 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Avatar
                        name={solve.playerName}
                        photoUrl={solve.photoUrl}
                      />
                      <div>
                        <h3 className="text-lg font-semibold tracking-tight text-foreground">
                          {solve.playerName}
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {solve.dateLabel ||
                            (solve.recordedAt
                              ? new Date(solve.recordedAt).toLocaleString("en", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "Unknown date")}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-900">
                      {solve.solveTime}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm leading-7 text-muted-foreground">
                No competition solves recorded yet.
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle>Personal practice log</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion defaultValue="practice-log" className="gap-3">
            <AccordionItem
              value="practice-log"
              className="rounded-xl border border-border/70 bg-muted/20 px-4"
            >
              <AccordionTrigger className="py-4 text-base font-semibold no-underline hover:no-underline">
                Open personal practices
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid gap-4">
                  {overview.practices.map((practice) => (
                    <PracticeCard key={practice.slug} practice={practice} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </main>
  );
}
