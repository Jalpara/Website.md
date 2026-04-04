"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderKanban,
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
import SidebarAccountPanel from "@/components/SidebarAccountPanel";
import DashboardSidebar from "@/components/DashboardSidebar";

const navigationGroups = [
  {
    label: "Overview",
    items: [
      { href: "/", label: "Home", icon: Home },
      { href: "/about", label: "About", icon: FolderKanban },
    ],
  },
  {
    label: "Knowledge",
    items: [
      { href: "/books", label: "Books", icon: BookOpen },
      { href: "/writing", label: "Writing", icon: NotebookPen },
      { href: "/academia", label: "Academia", icon: GraduationCap },
      { href: "/company-handbooks", label: "Handbooks", icon: Briefcase },
    ],
  },
  {
    label: "Life",
    items: [
      { href: "/fitness", label: "Fitness", icon: Trophy },
      { href: "/rubiks", label: "Rubiks Cube", icon: TimerReset },
      { href: "/birds", label: "Birds", icon: Bird },
      { href: "/instruments", label: "Instruments", icon: Music4 },
      { href: "/art", label: "Art", icon: Palette },
    ],
  },
  {
    label: "Network",
    items: [
      { href: "/people", label: "Interesting People", icon: PersonStanding },
      { href: "/open-startups", label: "Open Startups", icon: Rocket },
      { href: "/oss-friends", label: "OSS Friends", icon: Feather },
    ],
  },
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
  const isDashboardRoute = pathname.startsWith("/dashboard");

  return (
    <SidebarProvider defaultOpen>
      {isDashboardRoute ? (
        <DashboardSidebar pathname={pathname} />
      ) : (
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
            {navigationGroups.map((group) => (
              <SidebarGroup key={group.label}>
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => {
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
            ))}
          </SidebarContent>

          <SidebarFooter className="border-t border-sidebar-border p-3 text-xs text-sidebar-foreground/70">
            <SidebarAccountPanel />
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
      )}

      <div className="app-surface flex min-h-svh w-full flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur">
          <div className="flex w-full items-center gap-3 px-4 py-3 md:px-6">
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

      </div>
    </SidebarProvider>
  );
}
