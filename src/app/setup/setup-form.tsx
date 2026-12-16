"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";
import { api } from "@/lib/catalog-api";
import { ownerSetupToken, setupPasswordError } from "@/lib/owner-setup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import "../admin/admin.css";

export function SetupForm() {
  const captured = useRef(false);
  const submitting = useRef(false);
  const [token, setToken] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (captured.current) return;
    captured.current = true;
    const proof = ownerSetupToken(window.location.hash);
    window.history.replaceState(null, "", window.location.pathname);
    // Capture the URL proof once, then scrub browser history before requests.
    setToken(proof);
    setLoaded(true);
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || submitting.current) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const password = String(values.get("password"));
    const validation = setupPasswordError(
      password,
      String(values.get("confirmation")),
    );
    if (validation) {
      setError(validation);
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      await api("/api/v1/owner-setup/complete", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      form.reset();
      setShowPassword(false);
      setToken(null);
      setDone(true);
    } catch (cause) {
      setError(
        cause instanceof TypeError
          ? "We couldn’t reach the server. Try again. If setup already completed, sign in with your new password."
          : cause instanceof Error
            ? cause.message
            : "Setup failed. Please try again.",
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="admin-ui grid min-h-dvh place-items-center bg-secondary p-6 text-foreground">
      <section className="w-full max-w-md rounded-2xl border bg-background p-7 shadow-sm sm:p-10">
        <Image
          src="/brand/wearables-by-ashabi.png"
          alt="Wearables by Ashabi"
          width={160}
          height={67}
          className="mb-8 h-auto rounded-md bg-[#fafaf7] p-2"
          priority
        />
        {done ? (
          <div className="space-y-5" role="status">
            <CheckCircle2
              size={32}
              className="text-bronze"
              aria-hidden="true"
            />
            <h1 className="font-display text-2xl">Your atelier is ready.</h1>
            <p className="text-sm leading-6 text-muted-foreground">
              Your email is verified and your password is saved. Sign in with
              the email that received your invitation and your new password.
            </p>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
            >
              Go to sign in
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-bronze">
              Welcome to your store
            </p>
            <h1 className="font-display text-2xl">Make it yours.</h1>
            <p className="mb-7 mt-3 text-sm leading-6 text-muted-foreground">
              Choose a password to verify your email and activate your owner
              account. Keep it private; this is your key to the store.
            </p>
            {!loaded ? (
              <p role="status">Checking your invitation…</p>
            ) : !token ? (
              <p role="alert" className="text-sm text-destructive">
                Open the complete setup link from your invitation email again.
                If it has expired, ask your store operator for a new invitation.
              </p>
            ) : (
              <form onSubmit={submit} className="space-y-5" aria-busy={busy}>
                <div className="space-y-2">
                  <Label htmlFor="setup-password">Your new password</Label>
                  <div className="relative">
                    <Input
                      id="setup-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={128}
                      aria-describedby="setup-password-hint"
                      className="pr-12"
                      required
                      disabled={busy}
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? "Hide passwords" : "Show passwords"
                      }
                      aria-pressed={showPassword}
                      aria-controls="setup-password setup-confirmation"
                      onClick={() => setShowPassword((value) => !value)}
                      disabled={busy}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {showPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p
                    id="setup-password-hint"
                    className="text-xs text-muted-foreground"
                  >
                    Use 12–128 characters. A long, unique passphrase works well.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="setup-confirmation">Confirm password</Label>
                  <Input
                    id="setup-confirmation"
                    name="confirmation"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    required
                    disabled={busy}
                  />
                </div>
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
                <Button type="submit" disabled={busy} className="w-full">
                  {busy && (
                    <LoaderCircle
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  )}
                  {busy
                    ? "Setting up your account…"
                    : "Save password & activate account"}
                </Button>
              </form>
            )}
            <p className="mt-6 text-sm text-muted-foreground">
              Already completed setup?{" "}
              <Link href="/login" className="underline underline-offset-4">
                Sign in
              </Link>
            </p>
          </>
        )}
        <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
          <LockKeyhole size={14} aria-hidden="true" /> One-time setup. Your
          password stays yours.
        </p>
      </section>
    </main>
  );
}
