import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ArtCard({ artwork }) {
  return (
    <Card className="overflow-hidden">
      {artwork.imageUrl ? (
        <div className="relative aspect-[4/3] bg-muted">
          <Image
            src={artwork.imageUrl}
            alt={artwork.title}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center bg-muted p-6 text-center text-lg font-medium text-muted-foreground">
          {artwork.title}
        </div>
      )}
      <CardHeader className="gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge>{artwork.medium}</Badge>
          <Badge variant="secondary">{artwork.status}</Badge>
          {artwork.dateLabel ? <Badge variant="outline">{artwork.dateLabel}</Badge> : null}
        </div>
        <CardTitle className="text-xl">{artwork.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        {artwork.description ? (
          <p className="text-sm leading-6 text-muted-foreground">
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
