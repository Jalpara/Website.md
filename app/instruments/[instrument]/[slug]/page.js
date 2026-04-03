import Link from "next/link";
import { notFound } from "next/navigation";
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
    <div className="rounded-3xl border border-stone-200 bg-stone-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
        {label}
      </p>
      <p className="mt-2 text-sm leading-7 text-stone-700">{value}</p>
    </div>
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

      <section className="space-y-8 rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
        <SectionHeading
          eyebrow={song.instrumentLabel}
          title={song.title}
          description={song.description || "Personal practice notes and song guidance."}
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SongMeta label="Composer" value={song.composer} />
          <SongMeta label="Difficulty" value={song.difficulty} />
          <SongMeta label="Tempo" value={song.tempo} />
          <SongMeta label="Key" value={song.key} />
        </div>

        {song.recordingUrl ? (
          <div className="rounded-[2rem] border border-stone-200 bg-stone-50 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-stone-500">
              Recording
            </p>
            <audio controls className="mt-4 w-full">
              <source src={song.recordingUrl} />
            </audio>
          </div>
        ) : null}

        {song.instrument === "piano" ? (
          song.pianoEmbedUrl ? (
            <div className="rounded-[2rem] border border-stone-200 bg-stone-50 p-5">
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
            </div>
          ) : null
        ) : song.notes.length > 0 ? (
          <div className="rounded-[2rem] border border-white/10 bg-stone-950 p-6 text-stone-50 shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">
              Song notes
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {song.notes.map((note, index) => (
                <span
                  key={`${note}-${index}`}
                  className="rounded-full bg-white/10 px-3 py-2 text-sm"
                >
                  {note}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {song.contentHtml ? (
          <div
            className="prose prose-stone max-w-none prose-headings:font-semibold prose-a:text-amber-700"
            dangerouslySetInnerHTML={{ __html: song.contentHtml }}
          />
        ) : null}
      </section>
    </main>
  );
}
