import Image from "next/image";
import Link from "next/link";

function CoverPlaceholder({ title }) {
  return (
    <div className="flex h-full min-h-64 items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.18),_transparent_55%),linear-gradient(135deg,_#3f3f46,_#18181b)] p-6 text-center text-lg font-semibold text-white">
      <span>{title}</span>
    </div>
  );
}

export default function BookCard({ book }) {
  return (
    <Link
      href={`/books/${book.slug}`}
      className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_20px_60px_rgba(15,23,42,0.18)] transition duration-300 hover:-translate-y-1 hover:border-amber-300/40 hover:shadow-[0_30px_70px_rgba(217,119,6,0.18)]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-stone-200">
        {book.coverUrl ? (
          <Image
            src={book.coverUrl}
            alt={`Cover for ${book.title}`}
            fill
            quality={100}
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <CoverPlaceholder title={book.title} />
        )}
      </div>
      <div className="space-y-2 p-5">
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-amber-700">
          {book.categories[0] ?? "Library"}
        </p>
        <h2 className="line-clamp-2 text-xl font-semibold tracking-tight text-stone-950">
          {book.title}
        </h2>
        <p className="line-clamp-1 text-sm text-stone-600">{book.author}</p>
      </div>
    </Link>
  );
}
