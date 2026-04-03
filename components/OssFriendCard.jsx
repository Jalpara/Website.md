import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function OssFriendCard({ friend }) {
  return (
    <a href={friend.href} target="_blank" rel="noreferrer" className="block">
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div className="relative h-14 w-14 overflow-hidden rounded-lg border bg-background">
            {friend.faviconUrl ? (
              <Image
                src={friend.faviconUrl}
                alt={`${friend.name} favicon`}
                fill
                sizes="56px"
                className="object-contain p-3"
              />
            ) : null}
          </div>
          <Badge>OSS</Badge>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          <CardTitle className="text-lg">{friend.name}</CardTitle>
          {friend.hostname ? (
            <p className="text-sm text-muted-foreground">{friend.hostname}</p>
          ) : null}
          <p className="text-sm leading-6 text-muted-foreground">
            {friend.description}
          </p>
        </CardContent>
      </Card>
    </a>
  );
}
