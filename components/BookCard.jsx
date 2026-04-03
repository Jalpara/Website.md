import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function CoverPlaceholder({ title }) {
  return (
    <div className="flex h-full min-h-64 items-center justify-center bg-muted p-6 text-center text-lg font-medium text-muted-foreground">
      <span>{title}</span>
    </div>
  );
}

export default function BookCard({ book }) {
  return (
    <Link href={`/books/${book.slug}`} className="block">
      <Card className="h-full gap-0 overflow-hidden transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          {book.coverUrl ? (
            <Image
              src={book.coverUrl}
              alt={`Cover for ${book.title}`}
              fill
              quality={100}
              sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <CoverPlaceholder title={book.title} />
          )}
        </div>
        <CardHeader className="gap-3">
          <Badge variant="secondary" className="w-fit">
            {book.categories[0] ?? "Library"}
          </Badge>
          <CardTitle className="line-clamp-2 text-lg">{book.title}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 text-sm text-muted-foreground">
          {book.author}
        </CardContent>
      </Card>
    </Link>
  );
}
