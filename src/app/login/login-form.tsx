"use client";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/catalog-api";
import { isAdminSession, safeAdminNext } from "@/lib/admin-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { storefrontHref } from "@/lib/storefront-url";
import "../admin/admin.css";

export function LoginForm({
  next,
  initialError = "",
}: {
  next: string;
  initialError?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("password")).length < 12) {
      setError("Your password must be at least 12 characters.");
      form.querySelector<HTMLInputElement>("#admin-password")?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/api/admin-auth/sign-in/email", {
        method: "POST",
        body: JSON.stringify({
          email: String(data.get("email")).trim(),
          password: String(data.get("password")),
        }),
      });
      const session = await api<unknown>("/api/admin-auth/get-session");
      if (!isAdminSession(session))
        throw new Error(
          "This account does not have administrator access. Sign in with an administrator account.",
        );
      form.reset();
      setShowPassword(false);
      router.replace(safeAdminNext(next));
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof ApiError && cause.status === 401
          ? "Email or password is incorrect."
          : cause instanceof Error
            ? cause.message
            : "Sign-in failed.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="admin-ui grid min-h-dvh bg-background text-foreground lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#30372b] p-12 text-[#fafaf7] lg:flex xl:p-16">
        <p className="text-xs font-medium tracking-[0.25em] text-[#d2bd7d]">
          WEARABLES BY ASHABI
        </p>
        <svg
          viewBox="0 0 520 420"
          className="mx-auto my-8 w-full max-w-lg"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="260" cy="392" rx="157" ry="12" fill="#20261d" />
          <path d="M119 367V151a141 141 0 0 1 282 0v216" stroke="#657057" />
          <path d="M147 367V151a113 113 0 0 1 226 0v216" stroke="#657057" />
          <path
            d="M260 65v22m-12-10a12 12 0 1 1 24 0c0 13-12 10-12 25l99 56a9 9 0 0 1-4 17H165a9 9 0 0 1-4-17l99-56"
            stroke="#d2bd7d"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m219 141-51 28-37 72 49 24 17-31-12 132q75 36 150 0l-12-132 17 31 49-24-37-72-51-28c-7 28-75 28-82 0Z"
            fill="#899676"
            stroke="#d2bd7d"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M219 141c7 28 75 28 82 0M197 234l10-40m116 40-10-40M193 292q67 27 134 0M189 333q71 29 142 0M233 173l-11 197m65-197 11 197"
            stroke="#d2bd7d"
            strokeWidth="2"
          />
          <path
            d="m93 101 5 13 13 5-13 5-5 13-5-13-13-5 13-5ZM418 291l5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"
            fill="#d2bd7d"
          />
          <circle cx="407" cy="87" r="3" fill="#d2bd7d" />
          <circle cx="103" cy="305" r="3" fill="#d2bd7d" />
        </svg>
        <div className="max-w-md">
          <p className="mb-4 text-xs tracking-[0.2em] text-[#d2bd7d]">
            BEHIND EVERY BEAUTIFUL PIECE
          </p>
          <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            A little care.
            <br />A lot of possibility.
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-[#c9cebf]">
            Your collections, orders and everyday details, all in one place.
          </p>
        </div>
      </aside>
      <section className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Link
          href={storefrontHref("/")}
          className="w-fit text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to storefront
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <Image
            src="/brand/wearables-by-ashabi.png"
            alt="Wearables by Ashabi"
            width={180}
            height={75}
            className="mb-10 h-auto rounded-md bg-[#fafaf7] p-2"
            priority
          />
          <div className="mb-8 space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-bronze">
              The admin atelier
            </p>
            <h1 className="font-display text-3xl">Welcome back.</h1>
            <p className="text-sm text-muted-foreground">
              Sign in to take care of your store.
            </p>
          </div>
          <form onSubmit={submit} className="space-y-5" aria-busy={busy}>
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <Input
                id="admin-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="username"
                required
                disabled={busy}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  minLength={12}
                  aria-describedby="admin-password-hint"
                  className="pr-12"
                  autoComplete="current-password"
                  required
                  disabled={busy}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-controls="admin-password"
                  aria-pressed={showPassword}
                  disabled={busy}
                  onClick={() => setShowPassword((shown) => !shown)}
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
              <p
                id="admin-password-hint"
                className="text-xs text-muted-foreground"
              >
                Use your password of at least 12 characters.
              </p>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />{" "}
                  Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight aria-hidden="true" />
                </>
              )}
            </Button>
          </form>
          <Link
            href={storefrontHref("/account/forgot-password")}
            className="mt-5 w-fit text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Forgot your password?
          </Link>
          <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
            <LockKeyhole size={14} aria-hidden="true" /> Private access for your
            store team.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Wearables by Ashabi · Culture. Luxury. Elegance.
        </p>
      </section>
    </main>
  );
}
