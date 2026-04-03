import Image from "next/image";

export default function OssFriendCard({ friend }) {
  return (
    <a
      href={friend.href}
      target="_blank"
      rel="noreferrer"
      className="group flex h-full flex-col rounded-[2rem] border border-white/10 bg-white/70 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:border-emerald-300/40 hover:shadow-[0_30px_70px_rgba(16,185,129,0.14)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="relative h-14 w-14 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          {friend.faviconUrl ? (
            <Image
              src={friend.faviconUrl}
              alt={`${friend.name} favicon`}
              fill
              sizes="56px"
              className="object-contain p-3"
            />
          ) : null}
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          OSS
        </span>
      </div>
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-stone-950">
        {friend.name}
      </h2>
      {friend.hostname ? (
        <p className="mt-2 text-sm font-medium text-emerald-700">
          {friend.hostname}
        </p>
      ) : null}
      <p className="mt-3 flex-1 text-sm leading-7 text-stone-600">
        {friend.description}
      </p>
    </a>
  );
}
