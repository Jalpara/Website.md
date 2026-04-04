import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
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
} from "@/components/ui/card";
import SectionHeading from "@/components/SectionHeading";
import { getAllBirdSlugs, getBirdBySlug } from "@/lib/content";

export async function generateStaticParams() {
  return getAllBirdSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const bird = await getBirdBySlug(slug);

  return {
    title: bird ? bird.name : "Bird not found",
    description: bird?.description || `Bird note for ${bird?.name ?? "bird"}.`,
  };
}

function BirdMeta({ label, value }) {
  if (!value) {
    return null;
  }

  return (
    <Card className="gap-3 border-border/70 bg-background/90 py-4">
      <CardHeader className="px-4">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
        {label}
      </p>
      </CardHeader>
      <CardContent className="px-4 pt-0">
      <p className="mt-2 text-sm leading-7 text-stone-700">{value}</p>
      </CardContent>
    </Card>
  );
}

const CONSERVATION_LEVELS = [
  { code: "EX", label: "Extinct" },
  { code: "EW", label: "Extinct in the wild" },
  { code: "CR", label: "Critically endangered" },
  { code: "EN", label: "Endangered" },
  { code: "VU", label: "Vulnerable" },
  { code: "NT", label: "Near threatened" },
  { code: "LC", label: "Least concern" },
];

function getConservationMeta(status) {
  const normalized = status?.toLowerCase() ?? "";

  if (normalized.includes("least concern")) {
    return {
      code: "LC",
      label: "Least Concern",
      accent: "bg-teal-700 text-white border-teal-700",
      text: "text-teal-700",
    };
  }

  if (normalized.includes("near threatened")) {
    return {
      code: "NT",
      label: "Near Threatened",
      accent: "bg-lime-600 text-white border-lime-600",
      text: "text-lime-700",
    };
  }

  if (normalized.includes("vulnerable")) {
    return {
      code: "VU",
      label: "Vulnerable",
      accent: "bg-amber-500 text-white border-amber-500",
      text: "text-amber-700",
    };
  }

  if (normalized.includes("endangered")) {
    return {
      code: normalized.includes("critically") ? "CR" : "EN",
      label: normalized.includes("critically")
        ? "Critically Endangered"
        : "Endangered",
      accent: normalized.includes("critically")
        ? "bg-rose-700 text-white border-rose-700"
        : "bg-red-600 text-white border-red-600",
      text: normalized.includes("critically") ? "text-rose-700" : "text-red-700",
    };
  }

  if (normalized.includes("extinct in the wild")) {
    return {
      code: "EW",
      label: "Extinct in the Wild",
      accent: "bg-stone-700 text-white border-stone-700",
      text: "text-stone-700",
    };
  }

  if (normalized.includes("extinct")) {
    return {
      code: "EX",
      label: "Extinct",
      accent: "bg-stone-900 text-white border-stone-900",
      text: "text-stone-800",
    };
  }

  return null;
}

function ConservationStatus({ status }) {
  const meta = getConservationMeta(status);

  if (!status) {
    return null;
  }

  return (
    <Card className="border-border/70 bg-background/90">
      <CardHeader className="space-y-3">
        <p className="rounded-md bg-muted px-3 py-2 text-center text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
          Conservation Status
        </p>
        <p
          className={`text-center text-xl font-semibold ${
            meta?.text ?? "text-foreground"
          }`}
        >
          {meta?.label ?? status}
        </p>
      </CardHeader>
      <CardContent className="grid grid-cols-4 gap-3 pt-0 sm:grid-cols-7">
        {CONSERVATION_LEVELS.map((level) => {
          const isActive = meta?.code === level.code;
          return (
            <div key={level.code} className="text-center">
              <div
                className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full border text-sm font-semibold ${
                  isActive
                    ? meta.accent
                    : "border-border bg-muted/40 text-muted-foreground"
                }`}
              >
                {level.code}
              </div>
              <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                {level.label}
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function ClassificationRow({ label, value, italic = false }) {
  if (!value) {
    return null;
  }

  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-stone-200/80 py-2 last:border-none">
      <p className="text-base text-stone-800">{label}</p>
      <p
        className={`text-right text-base text-sky-700 ${italic ? "italic" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

export default async function BirdDetailPage({ params }) {
  const { slug } = await params;
  const bird = await getBirdBySlug(slug);

  if (!bird) {
    notFound();
  }

  return (
    <main className="flex w-full flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/birds"
        className="text-sm font-medium text-stone-600 transition hover:text-stone-950"
      >
        Back to birds
      </Link>

      <section className="grid gap-10 lg:grid-cols-[380px_1fr] lg:items-start">
        <div className="space-y-6">
          <Card className="gap-0 overflow-hidden border-border/70 bg-background/90">
            {bird.api?.imageUrl ? (
              <Image
                src={bird.api.imageUrl}
                alt={bird.name}
                width={760}
                height={570}
                sizes="(min-width: 1024px) 380px, 100vw"
                className="aspect-[4/3] h-full w-full object-cover"
                style={{ objectPosition: bird.api?.imagePosition || "center" }}
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.18),_transparent_55%),linear-gradient(135deg,_#14532d,_#052e16)] p-8 text-center text-3xl font-semibold text-white">
                {bird.name}
              </div>
            )}
          </Card>

          {bird.api?.structured?.scientificName ? (
            <Card className="border-border/70 bg-background/90 text-center">
              <CardContent className="space-y-4 pt-6">
              <p className="rounded-md bg-muted px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
                Binomial Name
              </p>
              <p className="mt-4 text-3xl font-semibold italic text-stone-950">
                {bird.api.structured.scientificName}
              </p>
              </CardContent>
            </Card>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <BirdMeta label="Common name" value={bird.api?.apiName || bird.name} />
            <BirdMeta
              label="Scientific name"
              value={bird.api?.structured?.scientificName}
            />
            <BirdMeta label="Wikipedia blurb" value={bird.api?.description} />
            <BirdMeta label="Seen on" value={bird.seenDate} />
            <BirdMeta label="Taxon rank" value={bird.api?.structured?.taxonRank} />
            <BirdMeta
              label="Parent taxon"
              value={bird.api?.structured?.parentTaxon}
            />
          </div>

          <ConservationStatus status={bird.api?.structured?.conservationStatus} />

          <Card className="border-border/70 bg-background/90">
            <CardContent className="pt-6">
            <p className="rounded-md bg-muted px-3 py-2 text-center text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
              Scientific Classification
            </p>
            <div className="mt-4">
              <ClassificationRow
                label="Kingdom"
                value={bird.api?.structured?.classification?.kingdom}
              />
              <ClassificationRow
                label="Phylum"
                value={bird.api?.structured?.classification?.phylum}
              />
              <ClassificationRow
                label="Class"
                value={bird.api?.structured?.classification?.class}
              />
              <ClassificationRow
                label="Order"
                value={bird.api?.structured?.classification?.order}
              />
              <ClassificationRow
                label="Family"
                value={bird.api?.structured?.classification?.family}
              />
              <ClassificationRow
                label="Genus"
                value={bird.api?.structured?.classification?.genus}
                italic
              />
              <ClassificationRow
                label="Species"
                value={bird.api?.structured?.classification?.species}
                italic
              />
            </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/70 bg-background/90">
          <CardContent className="space-y-8 pt-6">
          <SectionHeading
            eyebrow="Bird Detail"
            title={bird.name}
            description={
              bird.description ||
              bird.notes ||
              bird.api?.summary ||
              "Personal sighting note enriched with Wikipedia information and optional audio."
            }
          />

          {bird.audio?.audioUrl ? (
            <Card className="border-border/70 bg-muted/20">
              <CardContent className="pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Listen
              </p>
              <p className="mt-2 text-sm text-stone-700">
                Audio from Wikipedia Commons or the Macaulay Library when a
                recording is available.
              </p>
              <audio controls preload="none" className="mt-4 w-full">
                <source
                  src={bird.audio.audioUrl}
                  type={bird.audio.mimeType || "audio/mpeg"}
                />
              </audio>
              {bird.audio.recordist ? (
                <p className="mt-3 text-xs text-stone-500">
                  Recording by {bird.audio.recordist}
                </p>
              ) : null}
              </CardContent>
            </Card>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {bird.library?.referenceUrl ? <Badge variant="outline">Wikipedia linked</Badge> : null}
            {bird.audio?.assetUrl ? <Badge variant="secondary">Recording linked</Badge> : null}
          </div>

          <Accordion defaultValue={bird.api?.summary ? "overview" : bird.api?.sections?.[0]?.key}>
            {bird.api?.summary ? (
              <AccordionItem value="overview" className="rounded-xl border border-border/70 bg-muted/20 px-4">
                <AccordionTrigger className="py-4 text-sm font-semibold uppercase tracking-[0.18em] no-underline hover:no-underline">
                  Overview
                </AccordionTrigger>
                <AccordionContent className="text-[15px] leading-8 text-stone-700">
                  {bird.api.summary}
                </AccordionContent>
              </AccordionItem>
            ) : null}
            {bird.api?.sections?.map((section) => (
              <AccordionItem key={section.key} value={section.key} className="mt-3 rounded-xl border border-border/70 bg-muted/20 px-4">
                <AccordionTrigger className="py-4 text-sm font-semibold uppercase tracking-[0.18em] no-underline hover:no-underline">
                  {section.label}
                </AccordionTrigger>
                <AccordionContent className="text-[15px] leading-8 text-stone-700">
                  {section.text}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {bird.contentHtml ? (
            <div
              className="prose prose-stone max-w-none prose-headings:font-semibold prose-a:text-amber-700"
              dangerouslySetInnerHTML={{ __html: bird.contentHtml }}
            />
          ) : null}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
