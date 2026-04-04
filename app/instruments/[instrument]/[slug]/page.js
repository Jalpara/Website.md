import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import SectionHeading from "@/components/SectionHeading";
import {
  getAllSongParams,
  getSongBySlug,
} from "@/lib/content";

export async function generateStaticParams() {
  return getAllSongParams();
}

export async function generateMetadata({ params }) {
  const { instrument, slug } = await params;
  const song = await getSongBySlug(instrument, slug);

  return {
    title: song ? `${song.title} (${song.instrumentLabel})` : "Song not found",
    description: song?.description || "Song notes and recordings.",
  };
}

function SongMeta({ label, value }) {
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

export default async function SongDetailPage({ params }) {
  const { instrument, slug } = await params;
  const song = await getSongBySlug(instrument, slug);

  if (!song) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <Link
        href="/instruments"
        className="text-sm font-medium text-stone-600 transition hover:text-stone-950"
      >
        Back to instruments
      </Link>

      <Card className="border-border/70 bg-background/90">
        <CardContent className="space-y-8 pt-6">
        <SectionHeading
          eyebrow={song.instrumentLabel}
          title={song.title}
          description={song.description || "Personal practice notes and song guidance."}
        />

        <div className="flex flex-wrap gap-2">
          <Badge>{song.instrumentLabel}</Badge>
          {song.difficulty ? <Badge variant="secondary">{song.difficulty}</Badge> : null}
          {song.tempo ? <Badge variant="outline">{song.tempo}</Badge> : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SongMeta label="Composer" value={song.composer} />
          <SongMeta label="Difficulty" value={song.difficulty} />
          <SongMeta label="Tempo" value={song.tempo} />
          <SongMeta label="Key" value={song.key} />
        </div>

        {song.recordingUrl ? (
          <Card className="border-border/70 bg-muted/20">
            <CardContent className="pt-6">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-stone-500">
              Recording
            </p>
            <audio controls className="mt-4 w-full">
              <source src={song.recordingUrl} />
            </audio>
            </CardContent>
          </Card>
        ) : null}

        {song.instrument === "piano" ? (
          song.pianoEmbedUrl ? (
            <Card className="border-border/70 bg-muted/20">
              <CardContent className="pt-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-stone-500">
                    4four Piano Embed
                  </p>
                </div>
                <a
                  href={song.pianoEmbedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-900 hover:text-stone-950"
                >
                  Open in new tab
                </a>
              </div>
              <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-stone-200 bg-white">
                <iframe
                  src={song.pianoEmbedUrl}
                  title={`${song.title} piano embed`}
                  width="100%"
                  height="420"
                  frameBorder="0"
                  className="w-full"
                />
              </div>
              </CardContent>
            </Card>
          ) : null
        ) : song.notes.length > 0 ? (
          <Card className="border-border/70 bg-background/90">
            <CardContent className="pt-6">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">
              Song notes
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {song.notes.map((note, index) => (
                <Badge
                  key={`${note}-${index}`}
                  variant="outline"
                >
                  {note}
                </Badge>
              ))}
            </div>
            </CardContent>
          </Card>
        ) : null}

        {song.contentHtml ? (
          <div
            className="prose prose-stone max-w-none prose-headings:font-semibold prose-a:text-amber-700"
            dangerouslySetInnerHTML={{ __html: song.contentHtml }}
          />
        ) : null}
        </CardContent>
      </Card>
    </main>
  );
}
