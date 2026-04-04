import SectionHeading from "@/components/SectionHeading";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "About",
  description: "Current roles, previous work, and future direction for Aditya Rao.",
};

const timelineSections = [
  {
    title: "Now",
    description: "What I am actively building and contributing to right now.",
    items: [
      {
        title: "Cindral",
        badge: "Managing Director",
        detail:
          "Currently serving as Managing Director of Cindral and focused on leadership, direction, and execution.",
      },
      {
        title: "YGPT",
        badge: "Active Volunteer",
        detail:
          "Actively volunteering with Youth for Global Peace and Transformation.",
      },
    ],
  },
  {
    title: "Then",
    description: "Work and service that shaped the path here.",
    items: [
      {
        title: "MrVibe",
        badge: "Web Developer",
        detail:
          "Previously worked as a web developer under the name MrVibe, building client websites and freelance product work.",
      },
      {
        title: "Robin Hood Army",
        badge: "Active Volunteer",
        detail:
          "Previously volunteered with Robin Hood Army in community support and service efforts.",
      },
    ],
  },
  {
    title: "Someday",
    description: "A placeholder for the work and roles that come next.",
    items: [
      {
        title: "Still thinking",
        badge: "Open Section",
        detail:
          "This section is intentionally open for the next long-term direction, experiment, or mission.",
      },
    ],
  },
];

export default function AboutPage() {
  return (
    <main className="flex w-full flex-1 flex-col gap-8 px-6 py-16 sm:px-10 lg:px-12">
      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <SectionHeading
            eyebrow="About"
            title="Work, volunteering, and direction"
            description="A clearer split between what is current, what came before, and what still needs to be defined."
          />
        </CardHeader>
      </Card>

      {timelineSections.map((section, index) => (
        <section key={section.title} className="space-y-4">
          {index > 0 ? <Separator /> : null}
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {section.title}
            </h2>
            <p className="text-sm text-muted-foreground">{section.description}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {section.items.map((item) => (
              <Card key={item.title} className="border-border/70 bg-background/90">
                <CardHeader className="gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{item.badge}</Badge>
                  </div>
                  <CardTitle className="text-xl">{item.title}</CardTitle>
                  <CardDescription>{item.detail}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-7 text-muted-foreground">
                    This block is ready for links, testimonials, milestones, or deeper notes later.
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
