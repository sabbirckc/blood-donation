"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { useAuth } from "@/context/auth-context";
import { toast } from "sonner";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@crimsonpulse.org", password: "Admin@1234" },
  {
    label: "Volunteer",
    email: "volunteer@crimsonpulse.org",
    password: "Volunteer@1234",
  },
  { label: "Donor", email: "donor@crimsonpulse.org", password: "Donor@1234" },
];

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success("Logged in successfully");
      router.push(redirectTo);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Invalid email or password"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 uppercase">
          Welcome Back
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Sign in to CrimsonPulse
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Access your dashboard, manage donation requests, or respond to urgent
          needs.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
          <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Quick Fill Demo Accounts
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.label}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.password);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="h-11 w-full text-base font-semibold"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <LogIn className="size-4" />
              Login
            </>
          )}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium text-slate-500 uppercase">
          or continue with
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleAuthButton
        label="Continue with Google"
        callbackURL={redirectTo}
      />

      <p className="mt-6 text-center text-sm text-slate-600">
        New to CrimsonPulse?{" "}
        <Link
          href="/register"
          className="font-semibold text-rose-700 hover:underline"
        >
          Create a donor account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <Loader2 className="size-6 animate-spin text-rose-700" />
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </section>
    </SiteShell>
  );
}
