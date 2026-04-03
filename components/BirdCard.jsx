import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function BirdPlaceholder({ name }) {
  return (
    <div className="flex h-full min-h-56 items-center justify-center bg-muted p-6 text-center text-lg font-medium text-muted-foreground">
      <span>{name}</span>
    </div>
  );
}

export default function BirdCard({ bird }) {
  return (
    <Link href={`/birds/${bird.slug}`} className="block">
      <Card className="h-full gap-0 overflow-hidden transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {bird.api?.imageUrl ? (
            <Image
              src={bird.api.imageUrl}
              alt={bird.name}
              fill
              sizes="(min-width: 1280px) 24rem, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
              style={{ objectPosition: bird.api?.imagePosition || "center" }}
            />
          ) : (
            <BirdPlaceholder name={bird.name} />
          )}
        </div>
        <CardHeader className="gap-3">
          <div className="flex flex-wrap gap-2">
            {bird.seenDate ? <Badge variant="outline">{bird.seenDate}</Badge> : null}
            {bird.audio?.audioUrl ? <Badge variant="secondary">Listen available</Badge> : null}
          </div>
          <CardTitle className="text-xl">{bird.name}</CardTitle>
          {bird.api?.structured?.scientificName ? (
            <p className="text-sm italic text-muted-foreground">
              {bird.api.structured.scientificName}
            </p>
          ) : null}
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 pt-0">
          {bird.api?.structured?.conservationStatus ? (
            <Badge variant="outline">{bird.api.structured.conservationStatus}</Badge>
          ) : null}
          {bird.library?.referenceUrl ? <Badge variant="outline">Wikipedia</Badge> : null}
        </CardContent>
      </Card>
    </Link>
  );
}
