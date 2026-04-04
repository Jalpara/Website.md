"use client";

import { useEffect, useState } from "react";
import { GoogleAuthProvider, onIdTokenChanged, signInWithPopup, signOut } from "firebase/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getFirebaseClientAuth,
  hasFirebaseClientConfig,
} from "@/lib/firebase-client";

/* eslint-disable @next/next/no-img-element */

export default function DashboardAuthPanel({ currentUser }) {
  const [isLoading, setIsLoading] = useState(false);
  const enabled = hasFirebaseClientConfig();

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
    if (!enabled) {
      return;
    }

    let unsubscribe = () => {};

    async function setup() {
      const auth = await getFirebaseClientAuth();

      unsubscribe = onIdTokenChanged(auth, async (user) => {
        if (!user) {
          await fetch("/api/firebase/session", { method: "DELETE" });
          return;
        }

        const idToken = await user.getIdToken();
        await syncSession(idToken);
      });
    }

    setup();

    return () => unsubscribe();
  }, [enabled]);

  async function handleLogin() {
    if (!enabled) {
      return;
    }

    setIsLoading(true);

    try {
      const auth = await getFirebaseClientAuth();
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken(true);
      await syncSession(idToken);
      window.location.reload();
    } catch (error) {
      setIsLoading(false);
      alert(error instanceof Error ? error.message : "Failed to sign in.");
    }
  }

  async function handleLogout() {
    setIsLoading(true);

    try {
      const auth = await getFirebaseClientAuth();
      await signOut(auth);
      await fetch("/api/firebase/session", { method: "DELETE" });
      window.location.reload();
    } catch (error) {
      setIsLoading(false);
      alert(error instanceof Error ? error.message : "Failed to sign out.");
    }
  }

  return (
    <Card className="border-border/70 bg-background/90">
      <CardHeader>
        <CardTitle>Dashboard access</CardTitle>
        <CardDescription>
          Sign in with the owner Google account to manage content and Strava settings.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentUser ? (
          <div className="rounded-xl border border-border/70 bg-muted/40 p-4 text-sm">
            <div className="flex items-center gap-3">
              {currentUser.picture ? (
                <img
                  src={currentUser.picture}
                  alt={currentUser.name}
                  className="size-12 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  {(currentUser.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-medium text-foreground">{currentUser.name}</p>
                <p className="text-muted-foreground">{currentUser.email}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Owner-only actions stay off the public pages. Use this dashboard to sign in.
          </p>
        )}
        {!enabled ? (
          <p className="text-sm text-amber-700">
            Add the Firebase web environment variables to enable Google sign-in.
          </p>
        ) : null}
      </CardContent>
      <CardFooter>
        {currentUser ? (
          <Button variant="outline" onClick={handleLogout} disabled={isLoading}>
            Sign out
          </Button>
        ) : (
          <Button onClick={handleLogin} disabled={isLoading || !enabled}>
            Sign in with Google
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
