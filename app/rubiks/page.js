import Link from "next/link";
import RubiksAuthPanel from "@/components/RubiksAuthPanel";
import RubiksChart from "@/components/RubiksChart";
import RubiksTimerLauncher from "@/components/RubiksTimerLauncher";
import SectionHeading from "@/components/SectionHeading";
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

function PracticeCard({ practice }) {
  return (
    <article className="rounded-[2rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-stone-950">
            {practice.title}
          </h3>
          {practice.dateLabel ? (
            <p className="mt-2 text-sm text-stone-600">{practice.dateLabel}</p>
          ) : null}
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-900">
          {practice.solveTime || "Pending"}
        </span>
      </div>
    </article>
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
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="Rubik's Cube"
        title="Practice faster solves and keep the method close"
        description="Track every solve in your existing `content/rubiks/Practice` format, watch your times trend downward, and keep the beginner method on the same page."
      />

      {createdFile ? (
        <div className="rounded-[2rem] border border-emerald-200 bg-emerald-50 px-6 py-4 text-sm text-emerald-900">
          Created {createdFile}. Fill in the solve time in your practice note and refresh the page.
        </div>
      ) : null}

      {competitionRecorded ? (
        <div className="rounded-[2rem] border border-blue-200 bg-blue-50 px-6 py-4 text-sm text-blue-900">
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
          className="inline-flex rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950"
        >
          Refresh page
        </Link>
      </div>

      <RubiksChart
        chart={{
          practice: overview.chart,
          competition: competition.chart,
        }}
      />

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <RubiksAuthPanel
          currentUser={currentUser}
          ownerEmail={process.env.RUBIKS_OWNER_EMAIL ?? ""}
        />

        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(14,165,233,0.14),_rgba(255,255,255,0.82))] p-6 shadow-[0_20px_70px_rgba(14,165,233,0.12)]">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Leaderboard
          </h2>
          {competition.leaderboard.length > 0 ? (
            <div className="mt-5 space-y-3">
              {competition.leaderboard.slice(0, 8).map((entry, index) => (
                <div
                  key={entry.playerName}
                  className="rounded-3xl bg-white/75 p-4 text-sm text-stone-700"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-950 text-xs font-semibold text-stone-50">
                        {index + 1}
                      </span>
                      <Avatar
                        name={entry.playerName}
                        photoUrl={entry.photoUrl}
                        tone="amber"
                      />
                      <span className="font-semibold text-stone-950">
                        {entry.playerName}
                      </span>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-900">
                      {entry.bestTime}
                    </span>
                  </div>
                  <p className="mt-2 text-stone-600">
                    {entry.attemptCount} attempts • avg {entry.averageTime}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-7 text-stone-600">
              No competitive solves yet. Sign in and record the
              first one.
            </p>
          )}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Beginner guide
          </h2>
          {overview.guide.map((step, index) => (
            <details
              key={step.slug}
              className="group rounded-[1.75rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]"
            >
              <summary className="cursor-pointer list-none text-lg font-semibold tracking-tight text-stone-950">
                <span className="inline-flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-sm font-semibold text-amber-900">
                    {index + 1}
                  </span>
                  {step.title}
                </span>
              </summary>
              <div
                className="prose prose-stone mt-5 max-w-none prose-headings:font-semibold prose-a:text-amber-700"
                dangerouslySetInnerHTML={{ __html: step.contentHtml }}
              />
            </details>
          ))}
        </div>

        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Personal practice log
          </h2>
          <div className="mt-4 grid gap-4">
            {overview.practices.map((practice) => (
              <PracticeCard key={practice.slug} practice={practice} />
            ))}
          </div>

          <h2 className="mt-10 text-2xl font-semibold tracking-tight text-stone-950">
            Recent competition solves
          </h2>
          <div className="mt-4 grid gap-4">
            {competition.recentSolves.length > 0 ? (
              competition.recentSolves.slice(0, 6).map((solve) => (
                <article
                  key={solve.id}
                  className="rounded-[2rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Avatar
                        name={solve.playerName}
                        photoUrl={solve.photoUrl}
                      />
                      <div>
                        <h3 className="text-lg font-semibold tracking-tight text-stone-950">
                          {solve.playerName}
                        </h3>
                        <p className="mt-2 text-sm text-stone-600">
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
                </article>
              ))
            ) : (
              <p className="text-sm leading-7 text-stone-600">
                No competition solves recorded yet.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
