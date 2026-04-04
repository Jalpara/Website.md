import SectionHeading from "@/components/SectionHeading";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Contact",
  description: "Get in touch with Aditya Rao or book time directly.",
};

export default function ContactPage() {
  return (
    <main className="flex w-full flex-1 flex-col gap-8 px-6 py-16 sm:px-10 lg:px-12">
      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <SectionHeading
            eyebrow="Contact"
            title="Book time or reach out directly"
            description="Use the embedded calendar below to schedule a conversation."
          />
        </CardHeader>
      </Card>

      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle>Schedule a meeting</CardTitle>
          <CardDescription>
            Pick a time directly from the embedded calendar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[720px] overflow-hidden rounded-xl border border-border/70 bg-muted/20">
            <iframe
              src="https://cal.com/adityarawr/meet?overlayCalendar=true&amp;layout=column_view&amp;theme=light&amp;embed=static"
              className="h-full w-full"
              allow="fullscreen"
              title="Book time with Aditya Rao"
            />
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
