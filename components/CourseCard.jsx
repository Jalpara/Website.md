import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CourseCard({ course }) {
  return (
    <Card className="h-full">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{course.status}</Badge>
          {course.section ? <Badge variant="outline">{course.section}</Badge> : null}
        </div>
        <CardTitle className="text-xl">{course.title}</CardTitle>
        {course.provider ? (
          <p className="text-sm text-muted-foreground">{course.provider}</p>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        {course.description ? (
          <p className="text-sm leading-6 text-muted-foreground">
            {course.description}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {course.progress ? <Badge variant="outline">{course.progress}</Badge> : null}
          {course.dateLabel ? <Badge variant="outline">{course.dateLabel}</Badge> : null}
          {course.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
        {course.url ? (
          <a
            href={course.url}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Open course
          </a>
        ) : null}
      </CardContent>
    </Card>
  );
}
