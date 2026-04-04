import { Activity, AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import DashboardAuthPanel from "@/components/DashboardAuthPanel";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDashboardApiStatus } from "@/lib/dashboard";

export const metadata = {
  title: "Dashboard Status",
  description: "Configuration and integration health for the admin dashboard.",
};

function getStatusBadgeVariant(status) {
  switch (status) {
    case "healthy":
      return "secondary";
    case "error":
      return "destructive";
    default:
      return "outline";
  }
}

function getStatusLabel(status) {
  switch (status) {
    case "healthy":
      return "Healthy";
    case "error":
      return "Missing";
    case "warning":
      return "Needs attention";
    default:
      return "Inactive";
  }
}

export default async function DashboardStatusPage() {
  const status = await getDashboardApiStatus();

  if (!status.currentUser || !status.currentUser.isAdmin) {
    return (
      <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-6 px-4 py-8 md:px-6">
        <Card className="border-border/70 bg-background/90">
          <CardHeader>
            <CardTitle>Owner-only status page</CardTitle>
            <CardDescription>
              Sign in with the owner account to inspect auth and integration health.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardAuthPanel currentUser={status.currentUser} />
          </CardContent>
        </Card>

        {status.currentUser && !status.currentUser.isAdmin ? (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
                <AlertTriangle className="size-4" />
                Access denied
              </CardTitle>
              <CardDescription className="text-amber-800 dark:text-amber-200/80">
                This status view is locked to the site owner.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-6 px-4 py-8 md:px-6">
      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5" />
            API and integration status
          </CardTitle>
          <CardDescription>
            Auth, runtime, content, and external service health for the website.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-6">Service</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead className="px-6">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {status.services.map((service) => (
                <TableRow key={service.key}>
                  <TableCell className="px-6 font-medium">{service.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {service.category}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={getStatusBadgeVariant(service.status)}
                      className={
                        service.status === "healthy"
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : service.status === "error"
                            ? "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                            : "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      }
                    >
                      {service.status === "healthy" ? (
                        <CheckCircle2 className="size-3.5" />
                      ) : null}
                      {getStatusLabel(service.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{service.summary}</TableCell>
                  <TableCell className="px-6 text-sm text-muted-foreground">
                    {service.details}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="size-4" />
            Owner session
          </CardTitle>
          <CardDescription>{status.currentUser.email}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
