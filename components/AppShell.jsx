"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bird,
  BookOpen,
  Briefcase,
  Feather,
  GraduationCap,
  Home,
  Music4,
  NotebookPen,
  Palette,
  PersonStanding,
  Rocket,
  TimerReset,
  Trophy,
} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

const navigationItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/books", label: "Books", icon: BookOpen },
  { href: "/writing", label: "Writing", icon: NotebookPen },
  { href: "/fitness", label: "Fitness", icon: Trophy },
  { href: "/rubiks", label: "Rubik's", icon: TimerReset },
  { href: "/art", label: "Art", icon: Palette },
  { href: "/academia", label: "Academia", icon: GraduationCap },
  { href: "/people", label: "People", icon: PersonStanding },
  { href: "/open-startups", label: "Startups", icon: Rocket },
  { href: "/company-handbooks", label: "Handbooks", icon: Briefcase },
  { href: "/oss-friends", label: "OSS Friends", icon: Feather },
  { href: "/birds", label: "Birds", icon: Bird },
  { href: "/instruments", label: "Instruments", icon: Music4 },
];

function formatSegment(value) {
  return decodeURIComponent(value)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getBreadcrumbs(pathname) {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return [{ href: "/", label: "Home", current: true }];
  }

  return [
    { href: "/", label: "Home", current: false },
    ...segments.map((segment, index) => ({
      href: `/${segments.slice(0, index + 1).join("/")}`,
      label: formatSegment(segment),
      current: index === segments.length - 1,
    })),
  ];
}

function isRouteActive(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppShell({ children }) {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <SidebarProvider defaultOpen>
      <Sidebar variant="inset" collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border px-2 py-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={<Link href="/" />}
                size="lg"
                tooltip="Aditya Rao"
                className="h-12"
              >
                <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <BookOpen className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Aditya Rao</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">
                    Personal website
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigate</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        tooltip={item.label}
                        isActive={isRouteActive(pathname, item.href)}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border p-3 text-xs text-sidebar-foreground/70">
          <p className="group-data-[collapsible=icon]:hidden">
            Cmd/Ctrl + B toggles the sidebar.
          </p>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <div className="flex min-h-svh w-full flex-1 flex-col bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.85),_rgba(244,244,245,0.92)_45%,_rgba(228,228,231,0.96))] dark:bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.18),_rgba(15,23,42,0.96)_42%,_rgba(2,6,23,1))]">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur">
          <div className="mx-auto flex w-full max-w-[1600px] items-center gap-3 px-4 py-3 md:px-6">
            <SidebarTrigger />
            <div className="min-w-0 flex-1">
              <Breadcrumb>
                <BreadcrumbList>
                  {breadcrumbs.map((crumb, index) => (
                    <Fragment key={crumb.href}>
                      <BreadcrumbItem>
                        {crumb.current ? (
                          <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink render={<Link href={crumb.href} />}>
                            {crumb.label}
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                      {index < breadcrumbs.length - 1 ? <BreadcrumbSeparator /> : null}
                    </Fragment>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-1 flex-col">{children}</div>

        <footer className="border-t border-border/70 bg-background/90">
          <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 py-4 md:px-6">
            <p className="text-xs text-muted-foreground">
              Markdown stays the source of truth.
            </p>
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-xs text-muted-foreground opacity-70 hover:opacity-100",
              )}
            >
              Admin
            </Link>
          </div>
        </footer>
      </div>
    </SidebarProvider>
  );
}
