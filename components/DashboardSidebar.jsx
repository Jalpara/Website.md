"use client";

import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  ChevronsUpDown,
  FolderKanban,
  LayoutDashboard,
  PersonStanding,
  Trophy,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import SidebarAccountPanel from "@/components/SidebarAccountPanel";

const overviewLinks = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/status", label: "API Status", icon: Activity },
];

const contentGroups = [
  {
    label: "Knowledge",
    icon: BookOpen,
    items: [
      { href: "/dashboard/content/books", label: "Books" },
      { href: "/dashboard/content/writings", label: "Writing" },
      { href: "/dashboard/content/academia", label: "Academia" },
      { href: "/dashboard/content/company-handbooks", label: "Handbooks" },
    ],
  },
  {
    label: "Life",
    icon: Trophy,
    items: [
      { href: "/dashboard/content/fitness", label: "Fitness" },
      { href: "/dashboard/content/birds", label: "Birds" },
      { href: "/dashboard/content/art-pixel", label: "Pixel Art" },
      { href: "/dashboard/content/art-sketches", label: "Sketches" },
      { href: "/dashboard/content/rubiks-practice", label: "Rubik's Practice" },
      { href: "/dashboard/content/rubiks-competition", label: "Rubik's Competition" },
      { href: "/dashboard/content/rubiks-guide", label: "Rubik's Guide" },
      { href: "/dashboard/content/piano", label: "Piano" },
      { href: "/dashboard/content/flute", label: "Flute" },
      { href: "/dashboard/content/drums", label: "Drums" },
    ],
  },
  {
    label: "Network",
    icon: PersonStanding,
    items: [
      { href: "/dashboard/content/people", label: "Interesting People" },
      { href: "/dashboard/content/open-startups", label: "Open Startups" },
    ],
  },
];

function isRouteActive(pathname, href) {
  if (href === "/dashboard") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DashboardSidebar({ pathname }) {
  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border px-2 py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<SidebarMenuButton size="lg" variant="outline" className="h-12" />}
              >
                <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <FolderKanban className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Dashboard</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">
                    Owner workspace
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" sideOffset={8} className="w-64">
                {overviewLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <DropdownMenuItem key={link.href} render={<Link href={link.href} />}>
                      <Icon className="size-4" />
                      {link.label}
                    </DropdownMenuItem>
                  );
                })}
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/" />}>
                  <ArrowLeft className="size-4" />
                  Back to website
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {overviewLinks.map((item) => {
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

        <SidebarGroup>
          <SidebarGroupLabel>Content</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {contentGroups.map((group) => {
                const Icon = group.icon;
                return (
                  <SidebarMenuItem key={group.label}>
                    <SidebarMenuButton tooltip={group.label}>
                      <Icon />
                      <span>{group.label}</span>
                    </SidebarMenuButton>
                    <SidebarMenuSub>
                      {group.items.map((item) => (
                        <SidebarMenuSubItem key={item.href}>
                          <SidebarMenuSubButton
                            render={<Link href={item.href} />}
                            isActive={isRouteActive(pathname, item.href)}
                          >
                            <span>{item.label}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3 text-xs text-sidebar-foreground/70">
        <SidebarAccountPanel />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
