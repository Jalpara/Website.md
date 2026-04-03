export default function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="max-w-3xl space-y-4">
      <p className="text-sm font-semibold uppercase tracking-[0.32em] text-amber-700">
        {eyebrow}
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">
        {title}
      </h1>
      <p className="text-lg leading-8 text-stone-600">{description}</p>
    </div>
  );
}
