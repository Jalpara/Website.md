import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ArtCard({ artwork }) {
  return (
    <Card className="overflow-hidden border-border/70 bg-background/90">
      {artwork.imageUrl ? (
        <div className="relative aspect-[16/10] bg-muted">
          <Image
            src={artwork.imageUrl}
            alt={artwork.title}
            fill
            sizes="(min-width: 1280px) 20rem, (min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center bg-muted p-6 text-center text-lg font-medium text-muted-foreground">
          {artwork.title}
        </div>
      )}
      <CardHeader className="gap-2">
        <div className="flex flex-wrap gap-2">
          <Badge>{artwork.medium}</Badge>
          <Badge variant="secondary">{artwork.status}</Badge>
          {artwork.dateLabel ? <Badge variant="outline">{artwork.dateLabel}</Badge> : null}
        </div>
        <CardTitle className="text-lg">{artwork.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {artwork.description ? (
          <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
            {artwork.description}
          </p>
        ) : null}
        {artwork.tools.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {artwork.tools.map((tool) => (
              <Badge key={tool} variant="outline">
                {tool}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
