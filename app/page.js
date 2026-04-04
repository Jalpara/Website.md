import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getAcademiaOverview,
  getArtOverview,
  getAllBirds,
  getAllBooks,
  getAllFitnessActivities,
  getAllPeople,
  getAllRubiksPractices,
  getAllWritings,
} from "@/lib/content";

const featuredSections = [
  {
    href: "/writing",
    title: "Writing",
    description: "Notes, essays, and drafts published directly from markdown.",
  },
  {
    href: "/fitness",
    title: "Fitness",
    description: "Training history, consistency, and long-term activity trends.",
  },
  {
    href: "/rubiks",
    title: "Rubik's Cube",
    description: "Practice logs, solve trends, and competition entries.",
  },
  {
    href: "/birds",
    title: "Birding",
    description: "Field notes enriched with species details, media, and references.",
  },
  {
    href: "/art",
    title: "Art",
    description: "Pixel studies, sketches, and visual experiments.",
  },
  {
    href: "/academia",
    title: "Academia",
    description: "Courses, learning tracks, and study references.",
  },
  {
    href: "/about",
    title: "Background",
    description: "Past work, volunteering, leadership roles, and the path so far.",
  },
];

export default async function HomePage() {
  const [books, people, writings, fitnessActivities, rubiksPractices, art, academia, birds] =
    await Promise.all([
      getAllBooks(),
      getAllPeople(),
      getAllWritings(),
      getAllFitnessActivities(),
      getAllRubiksPractices(),
      getArtOverview(),
      getAcademiaOverview(),
      getAllBirds(),
    ]);

  return (
    <main className="flex w-full flex-1 flex-col gap-12 px-6 py-16 sm:px-10 lg:px-12">
      <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="space-y-6">
          <SectionHeading
            eyebrow="Personal Website"
            title="Aditya Rao's corner of the internet"
            description="A personal website for writing, books, learning, fitness, birding, Rubik's practice, and everything else that ends up in the vault."
          />
          <div className="flex flex-wrap gap-3">
            <Link
              href="/writing"
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/80"
            >
              Read writing
            </Link>
            <Link
              href="/books"
              className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium shadow-xs transition hover:bg-muted"
            >
              Browse library
            </Link>
          </div>
        </div>

        <Card className="border-border/70 bg-background/90 ring-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-[0.26em] text-primary">
              Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <div>
              <p className="text-4xl font-semibold">{books.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Books</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{writings.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Writings</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{birds.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Bird notes</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{fitnessActivities.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Fitness logs</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{rubiksPractices.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Cube practices</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{people.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">People</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{art.stats.total}</p>
              <p className="mt-1 text-sm text-muted-foreground">Art pieces</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{academia.stats.total}</p>
              <p className="mt-1 text-sm text-muted-foreground">Learning entries</p>
            </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {featuredSections.map((section) => (
          <Card
            key={section.href}
            className="border-border/70 bg-background/85 shadow-[0_20px_70px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5"
          >
            <CardHeader>
              <CardTitle className="text-xl tracking-tight">
                {section.title}
              </CardTitle>
              <CardDescription>{section.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link
                href={section.href}
                className="inline-flex h-8 items-center justify-center rounded-md border border-border bg-background px-3 py-2 text-sm font-medium shadow-xs transition hover:bg-muted"
              >
                Open {section.title}
              </Link>
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
