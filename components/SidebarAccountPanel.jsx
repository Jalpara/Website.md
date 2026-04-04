"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, LogIn, LogOut, Mail, PanelTop } from "lucide-react";
import { onIdTokenChanged, signInWithPopup, signOut } from "firebase/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarMenu, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import {
  getFirebaseClientAuth,
  getFirebaseGoogleProvider,
  hasFirebaseClientConfig,
} from "@/lib/firebase-client";
import { cn } from "@/lib/utils";

function UserSkeleton() {
  return (
    <div className="rounded-xl border border-sidebar-border/70 bg-sidebar-accent/40 p-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-36" />
        </div>
      </div>
    </div>
  );
}

function getFallbackLabel(user) {
  return (user?.name || user?.email || "Guest").charAt(0).toUpperCase();
}

export default function SidebarAccountPanel() {
  const router = useRouter();
  const { state } = useSidebar();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const enabled = hasFirebaseClientConfig();
  const panelRef = useRef(null);

  async function fetchSessionUser() {
    const response = await fetch("/api/session/me", { cache: "no-store" });
    const payload = await response.json();
    const nextUser = payload.user ?? null;
    setUser(nextUser);
    return nextUser;
  }

  async function syncSession(idToken) {
    await fetch("/api/firebase/session", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ idToken }),
    });
  }

  useEffect(() => {
    let isMounted = true;
    let unsubscribe = () => {};

    async function setup() {
      try {
        await fetchSessionUser();

        if (!enabled) {
          return;
        }

        const auth = await getFirebaseClientAuth();
        unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
          if (!isMounted) {
            return;
          }

          if (!firebaseUser) {
            await fetch("/api/firebase/session", { method: "DELETE" });
            if (isMounted) {
              setUser(null);
              router.refresh();
            }
            return;
          }

          const idToken = await firebaseUser.getIdToken();
          await syncSession(idToken);

          if (isMounted) {
            await fetchSessionUser();
            router.refresh();
          }
        });
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    setup();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [enabled, router]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!panelRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleLogin() {
    if (!enabled) {
      return;
    }

    setIsPending(true);

    try {
      const auth = await getFirebaseClientAuth();
      const provider = getFirebaseGoogleProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken(true);
      await syncSession(idToken);
      await fetchSessionUser();
      setIsOpen(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to sign in.");
    } finally {
      setIsPending(false);
    }
  }

  async function handleLogout() {
    if (!enabled) {
      return;
    }

    setIsPending(true);

    try {
      const auth = await getFirebaseClientAuth();
      await signOut(auth);
      await fetch("/api/firebase/session", { method: "DELETE" });
      setUser(null);
      setIsOpen(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to sign out.");
    } finally {
      setIsPending(false);
    }
  }

  function navigate(href) {
    setIsOpen(false);
    router.push(href);
  }

  if (isLoading) {
    return <UserSkeleton />;
  }

  return (
    <div className="space-y-3">
      <SidebarMenu>
        <SidebarMenuItem>
          <button
            type="button"
            onClick={() => navigate("/contact")}
            className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-sm text-sidebar-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <Mail className="size-4" />
            {state !== "collapsed" ? <span>Contact</span> : null}
          </button>
        </SidebarMenuItem>
      </SidebarMenu>

      <div className="relative" ref={panelRef}>
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl border border-sidebar-border/70 bg-sidebar-accent/30 px-3 py-3 text-left outline-none transition hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring",
            state === "collapsed" ? "justify-center px-2" : "",
          )}
        >
          <Avatar className="size-9 rounded-lg">
            <AvatarImage src={user?.picture ?? ""} alt={user?.name ?? "Guest"} />
            <AvatarFallback className="rounded-lg">
              {getFallbackLabel(user)}
            </AvatarFallback>
          </Avatar>
          {state !== "collapsed" ? (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-sidebar-foreground">
                  {user?.name || "Guest"}
                </p>
                <p className="truncate text-xs text-sidebar-foreground/70">
                  {user?.email || "Sign in with Google"}
                </p>
              </div>
              <ChevronsUpDown className="size-4 text-sidebar-foreground/60" />
            </>
          ) : null}
        </button>

        {isOpen ? (
          <div className="absolute bottom-full left-0 z-50 mb-2 w-72 rounded-xl border border-border/70 bg-popover shadow-xl">
            <div className="flex items-center gap-3 border-b border-border/70 px-3 py-3">
              <Avatar className="size-10 rounded-lg">
                <AvatarImage src={user?.picture ?? ""} alt={user?.name ?? "Guest"} />
                <AvatarFallback className="rounded-lg">
                  {getFallbackLabel(user)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {user?.name || "Guest"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email || "Not signed in"}
                </p>
              </div>
            </div>

            <div className="p-1">
              <button
                type="button"
                onClick={() => navigate("/contact")}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition hover:bg-accent hover:text-accent-foreground"
              >
                <Mail className="size-4" />
                Contact
              </button>
              {user?.isAdmin ? (
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition hover:bg-accent hover:text-accent-foreground"
                >
                  <PanelTop className="size-4" />
                  Dashboard
                </button>
              ) : null}
            </div>

            <div className="border-t border-border/70 p-1">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isPending}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                >
                  <LogOut className="size-4" />
                  Log out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={!enabled || isPending}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
                >
                  <LogIn className="size-4" />
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
