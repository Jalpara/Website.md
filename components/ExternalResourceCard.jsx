import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function ResourcePlaceholder({ name }) {
  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted text-lg font-medium text-muted-foreground">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function ExternalResourceCard({ item, ctaLabel = "Open" }) {
  return (
    <a href={item.url} target="_blank" rel="noreferrer" className="block">
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="grid grid-cols-[64px_1fr] gap-4">
          <div className="relative h-16 w-16 overflow-hidden rounded-lg border bg-background">
            {item.faviconUrl ? (
              <Image
                src={item.faviconUrl}
                alt={`${item.name} favicon`}
                fill
                sizes="64px"
                className="object-contain p-3"
              />
            ) : (
              <ResourcePlaceholder name={item.name} />
            )}
          </div>
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{ctaLabel}</Badge>
              {item.hostname ? <Badge variant="outline">{item.hostname}</Badge> : null}
              {item.base ? (
                <Badge variant="secondary">
                  {item.base.replace(/\[\[|\]\]/g, "")}
                </Badge>
              ) : null}
            </div>
            <CardTitle className="text-lg">{item.name}</CardTitle>
            {item.title ? (
              <p className="text-sm text-muted-foreground">{item.title}</p>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="flex flex-wrap gap-2">
            {item.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          {item.description ? (
            <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
              {item.description}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </a>
  );
}
