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
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-6 py-16 sm:px-10 lg:px-12">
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
            <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-12 text-center text-stone-600">
              Add markdown songs under `content/instruments/{instrument.instrument}`.
            </div>
          )}
        </section>
      ))}
    </main>
  );
}
