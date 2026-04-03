import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function StatCard({ label, value, hint }) {
  return (
    <Card size="sm">
      <CardHeader className="gap-2">
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
      {hint ? (
        <CardContent className="pt-0 text-sm text-muted-foreground">
          {hint}
        </CardContent>
      ) : null}
    </Card>
  );
}
