import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatMetric(label, value) {
  if (!value) {
    return null;
  }

  return `${value} ${label}`;
}

export default function FitnessActivityCard({ activity }) {
  const metrics = [
    formatMetric("min", activity.durationMinutes),
    activity.distanceKm ? `${activity.distanceKm.toFixed(1)} km` : null,
    formatMetric("m gain", activity.elevationGainM),
    activity.steps ? `${activity.steps.toLocaleString()} steps` : null,
  ].filter(Boolean);

  const content = (
    <Card className="h-full transition-shadow hover:shadow-md">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge>{activity.type}</Badge>
          <Badge variant="outline">{activity.activityDate}</Badge>
        </div>
        <CardTitle className="text-lg">{activity.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        {metrics.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {metrics.map((metric) => (
              <Badge key={metric} variant="outline">
                {metric}
              </Badge>
            ))}
          </div>
        ) : null}
        {activity.description ? (
          <p className="text-sm leading-6 text-muted-foreground">
            {activity.description}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );

  if (activity.externalUrl) {
    return (
      <a href={activity.externalUrl} target="_blank" rel="noreferrer">
        {content}
      </a>
    );
  }

  return content;
}
