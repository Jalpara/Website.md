import { Badge } from "@/components/ui/badge";

export default function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="flex max-w-3xl flex-col gap-3">
      {eyebrow ? <Badge variant="secondary" className="w-fit">{eyebrow}</Badge> : null}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="text-base text-muted-foreground md:text-lg">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
