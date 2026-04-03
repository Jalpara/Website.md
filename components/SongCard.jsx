import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SongCard({ song }) {
  return (
    <Link href={`/instruments/${song.instrument}/${song.slug}`} className="block">
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap gap-2">
            <Badge>{song.instrumentLabel}</Badge>
            {song.difficulty ? <Badge variant="secondary">{song.difficulty}</Badge> : null}
          </div>
          <CardTitle className="text-xl">{song.title}</CardTitle>
          {song.composer ? (
            <p className="text-sm text-muted-foreground">{song.composer}</p>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="flex flex-wrap gap-2">
            {song.tempo ? <Badge variant="outline">{song.tempo}</Badge> : null}
            {song.key ? <Badge variant="outline">Key: {song.key}</Badge> : null}
            {song.notes.length ? (
              <Badge variant="outline">{song.notes.length} notes</Badge>
            ) : null}
            {song.recordingUrl ? <Badge variant="outline">Recording</Badge> : null}
          </div>
          {song.description ? (
            <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
              {song.description}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}
