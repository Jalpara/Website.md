import CourseCard from "@/components/CourseCard";
import EmptyState from "@/components/EmptyState";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAcademiaOverview } from "@/lib/content";

export const metadata = {
  title: "Academia",
  description: "Formal education, online programs, and courses tracked from markdown notes.",
};

function AcademiaSection({ title, entries, emptyTitle }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
        {title}
      </h2>
      {entries.length > 0 ? (
        <div className="grid gap-4">
          {entries.map((entry) => (
            <CourseCard key={entry.slug} course={entry} />
          ))}
        </div>
      ) : (
        <EmptyState title={emptyTitle} description="Add a note in `content/academia` to populate this section." />
      )}
    </section>
  );
}

export default function AcademiaPage() {
  const overview = getAcademiaOverview();

  return (
    <PageShell>
      <SectionHeading
        eyebrow="Academia"
        title="A running record of formal study and self-directed learning"
        description="Track degrees, ongoing education, and the online programs shaping how you think about business, mathematics, cities, and social impact."
      />

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total" value={overview.stats.total} />
        <StatCard label="Dropped" value={overview.stats.dropped} />
        <StatCard label="Doing" value={overview.stats.ongoing} />
        <StatCard label="Interested" value={overview.stats.interested} />
      </section>

      <Tabs defaultValue="doing" className="space-y-6">
        <TabsList>
          <TabsTrigger value="doing">Doing</TabsTrigger>
          <TabsTrigger value="dropped">Dropped</TabsTrigger>
          <TabsTrigger value="interested">Interested</TabsTrigger>
        </TabsList>
        <TabsContent value="doing">
          <AcademiaSection
            title="Currently doing"
            entries={overview.ongoing}
            emptyTitle="No ongoing academia entries yet"
          />
        </TabsContent>
        <TabsContent value="dropped">
          <AcademiaSection
            title="Dropped"
            entries={overview.dropped}
            emptyTitle="No dropped academia entries yet"
          />
        </TabsContent>
        <TabsContent value="interested">
          <AcademiaSection
            title="Interested"
            entries={overview.interested}
            emptyTitle="No interested academia entries yet"
          />
        </TabsContent>
      </Tabs>

      <section className="grid gap-6 lg:grid-cols-2">
        <AcademiaSection
          title="Formal Education"
          entries={overview.formalEducation}
          emptyTitle="No formal education entries yet"
        />
        <AcademiaSection
          title="Online Courses & Programs"
          entries={overview.onlinePrograms}
          emptyTitle="No online courses or programs yet"
        />
      </section>
    </PageShell>
  );
}
