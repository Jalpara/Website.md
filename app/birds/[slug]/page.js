import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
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
    <div className="rounded-3xl border border-stone-200 bg-stone-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
        {label}
      </p>
      <p className="mt-2 text-sm leading-7 text-stone-700">{value}</p>
    </div>
  );
}

function InfoSection({ title, text }) {
  if (!text) {
    return null;
  }

  return (
    <details className="group rounded-[1.5rem] border border-stone-200 bg-stone-50/70 p-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold uppercase tracking-[0.24em] text-stone-500 marker:content-none">
        <span>{title}</span>
        <span className="text-lg leading-none text-stone-400 transition group-open:rotate-45">
          +
        </span>
      </summary>
      <p className="mt-4 text-[15px] leading-8 text-stone-700">{text}</p>
    </details>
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
    <section className="rounded-[1.75rem] border border-amber-100 bg-[linear-gradient(135deg,_rgba(251,191,36,0.08),_rgba(255,255,255,0.98))] p-5">
      <p className="bg-amber-50 px-3 py-2 text-center text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
        Conservation Status
      </p>
      <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-7">
        {CONSERVATION_LEVELS.map((level) => {
          const isActive = meta?.code === level.code;
          return (
            <div key={level.code} className="text-center">
              <div
                className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full border text-sm font-semibold ${
                  isActive
                    ? meta.accent
                    : "border-stone-300 bg-white text-stone-500"
                }`}
              >
                {level.code}
              </div>
              <p className="mt-2 text-[11px] leading-4 text-stone-500">
                {level.label}
              </p>
            </div>
          );
        })}
      </div>
      <p
        className={`mt-5 text-center text-xl font-semibold ${
          meta?.text ?? "text-stone-900"
        }`}
      >
        {meta?.label ?? status}
      </p>
    </section>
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

function BirdLink({ href, children, tone = "stone" }) {
  if (!href) {
    return null;
  }

  const toneClasses =
    tone === "emerald"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-300 hover:bg-emerald-100"
      : tone === "sky"
        ? "border-sky-200 bg-sky-50 text-sky-900 hover:border-sky-300 hover:bg-sky-100"
        : "border-stone-200 bg-stone-50 text-stone-900 hover:border-stone-300 hover:bg-stone-100";

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex rounded-full border px-4 py-2 text-sm font-medium transition ${toneClasses}`}
    >
      {children}
    </a>
  );
}

export default async function BirdDetailPage({ params }) {
  const { slug } = await params;
  const bird = await getBirdBySlug(slug);

  if (!bird) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/birds"
        className="text-sm font-medium text-stone-600 transition hover:text-stone-950"
      >
        Back to birds
      </Link>

      <section className="grid gap-10 lg:grid-cols-[380px_1fr] lg:items-start">
        <div className="space-y-6">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-emerald-100 shadow-[0_30px_90px_rgba(15,23,42,0.16)]">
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
          </div>

          {bird.api?.structured?.scientificName ? (
            <section className="rounded-[1.75rem] border border-stone-200 bg-stone-50 p-5 text-center">
              <p className="bg-stone-200/80 px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
                Binomial Name
              </p>
              <p className="mt-4 text-3xl font-semibold italic text-stone-950">
                {bird.api.structured.scientificName}
              </p>
            </section>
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

          <section className="rounded-[1.75rem] border border-sky-100 bg-[linear-gradient(135deg,_rgba(14,165,233,0.08),_rgba(255,255,255,0.95))] p-5">
            <p className="bg-sky-50 px-3 py-2 text-center text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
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
          </section>
        </div>

        <article className="space-y-8 rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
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
            <section className="rounded-[1.75rem] border border-emerald-100 bg-[linear-gradient(135deg,_rgba(16,185,129,0.1),_rgba(255,255,255,0.95))] p-5">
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
            </section>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <BirdLink href={bird.library?.referenceUrl} tone="sky">
              Open on Wikipedia
            </BirdLink>
            <BirdLink href={bird.audio?.assetUrl} tone="emerald">
              Open recording
            </BirdLink>
          </div>

          {bird.api?.summary ? (
            <InfoSection title="Overview" text={bird.api.summary} />
          ) : null}

          {bird.api?.sections?.map((section) => (
            <InfoSection
              key={section.key}
              title={section.label}
              text={section.text}
            />
          ))}

          {bird.contentHtml ? (
            <div
              className="prose prose-stone max-w-none prose-headings:font-semibold prose-a:text-amber-700"
              dangerouslySetInnerHTML={{ __html: bird.contentHtml }}
            />
          ) : null}
        </article>
      </section>
    </main>
  );
}
