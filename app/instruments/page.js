import EmptyState from "@/components/EmptyState";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import SongCard from "@/components/SongCard";
import { getInstrumentSummary } from "@/lib/content";

export const metadata = {
  title: "Musical Instruments",
  description: "Songs, notes, and recordings for flute, piano, and drums.",
};

export default function InstrumentsPage() {
  const instruments = getInstrumentSummary();

  return (
    <PageShell className="gap-12">
      <SectionHeading
        eyebrow="Music"
        title="Your instruments, songs, and practice notes"
        description="This section organizes songs by instrument. Each song can include notes, a recording URL, and markdown notes. Piano songs also get an in-browser keyboard player."
      />

      {instruments.map((instrument) => (
        <section key={instrument.instrument} className="space-y-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl font-semibold tracking-tight text-stone-950">
              {instrument.label}
            </h2>
            <p className="max-w-3xl text-stone-600">{instrument.description}</p>
          </div>

          {instrument.songs.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {instrument.songs.map((song) => (
                <SongCard key={`${song.instrument}-${song.slug}`} song={song} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={`No ${instrument.label} songs yet`}
              description={`Add markdown songs under content/instruments/${instrument.instrument}.`}
            />
          )}
        </section>
      ))}
    </PageShell>
  );
}
