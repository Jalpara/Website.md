"use client";

import { useEffect, useState } from "react";
import { GoogleAuthProvider, onIdTokenChanged, signInWithPopup, signOut } from "firebase/auth";
import {
  getFirebaseClientAuth,
  hasFirebaseClientConfig,
} from "@/lib/firebase-client";

/* eslint-disable @next/next/no-img-element */

export default function RubiksAuthPanel({ currentUser, ownerEmail = "" }) {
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
          await fetch("/api/firebase/session", {
            method: "DELETE",
          });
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
      await fetch("/api/firebase/session", {
        method: "DELETE",
      });
      window.location.reload();
    } catch (error) {
      setIsLoading(false);
      alert(error instanceof Error ? error.message : "Failed to sign out.");
    }
  }

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/75 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
      <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
        Firebase auth
      </h2>
      <p className="mt-3 text-sm leading-7 text-stone-600">
        Sign in with Google. The owner account can write personal practice
        notes, and signed-in users can submit competitive solves.
      </p>

      {currentUser ? (
        <div className="mt-5 space-y-3">
          <div className="rounded-3xl bg-stone-100 p-4 text-sm text-stone-700">
            <div className="flex items-center gap-3">
              {currentUser.picture ? (
                <img
                  src={currentUser.picture}
                  alt={currentUser.name}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-900 text-sm font-semibold text-stone-50">
                  {(currentUser.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-semibold text-stone-950">{currentUser.name}</p>
                <p className="mt-1">{currentUser.email}</p>
              </div>
            </div>
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-stone-500">
              {currentUser.isOwner ? "Owner account" : "Competitor account"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoading}
            className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950 disabled:opacity-50"
          >
            Sign out
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          <button
            type="button"
            onClick={handleLogin}
            disabled={isLoading || !enabled}
            className="rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:bg-stone-800 disabled:opacity-50"
          >
            Sign in with Google
          </button>
          {ownerEmail ? (
            <p className="text-sm text-stone-500">
              Practice note creation is restricted to `{ownerEmail}`.
            </p>
          ) : null}
          {!enabled ? (
            <p className="text-sm text-amber-700">
              Add the Firebase web env vars to enable sign-in.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
