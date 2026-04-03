import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function PersonPlaceholder({ name }) {
  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted text-lg font-medium text-muted-foreground">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function PersonCard({ person }) {
  const href = person.url || `/people/${person.slug}`;

  return (
    <a
      href={href}
      target={person.url ? "_blank" : undefined}
      rel={person.url ? "noreferrer" : undefined}
      className="block"
    >
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="grid grid-cols-[64px_1fr] gap-4">
          <div className="relative h-16 w-16 overflow-hidden rounded-lg border bg-background">
            {person.faviconUrl ? (
              <Image
                src={person.faviconUrl}
                alt={`${person.name} favicon`}
                fill
                sizes="64px"
                className="object-contain p-3"
              />
            ) : (
              <PersonPlaceholder name={person.name} />
            )}
          </div>
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Visit</Badge>
              {person.hostname ? <Badge variant="outline">{person.hostname}</Badge> : null}
            </div>
            <CardTitle className="text-lg">{person.name}</CardTitle>
            {person.role || person.company ? (
              <p className="text-sm text-muted-foreground">
                {[person.role, person.company].filter(Boolean).join(" at ")}
              </p>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="flex flex-wrap gap-2">
            {person.location ? <Badge variant="outline">{person.location}</Badge> : null}
            {person.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
          {person.description ? (
            <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
              {person.description}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </a>
  );
}
