import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export default function WritingCard({ writing }) {
  return (
    <Link href={`/writing/${writing.slug}`} className="block">
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap gap-2">
            {writing.status ? <Badge variant="secondary">{writing.status}</Badge> : null}
            {writing.series ? <Badge>{writing.series}</Badge> : null}
          </div>
          <CardTitle className="text-xl">{writing.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="flex flex-wrap gap-2">
            {writing.publishDate ? (
              <Badge variant="outline">{formatDate(writing.publishDate)}</Badge>
            ) : null}
            {writing.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          {writing.excerpt ? (
            <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
              {writing.excerpt}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}
