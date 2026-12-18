"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import type { UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

function ProtectedRouteInner({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      const nextUrl = pathname ? `?redirect=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${nextUrl}`);
    }
  }, [isLoading, user, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="size-8 animate-spin text-rose-700" />
        <p className="text-sm font-medium text-slate-600">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="size-7 animate-spin text-rose-700" />
        <p className="text-sm text-slate-600">Redirecting to login...</p>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
          <ShieldAlert className="size-7" />
        </span>
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-sm text-slate-600">
          Your current role (<span className="font-semibold capitalize">{user.role}</span>) does
          not have permission to view this page.
        </p>
        <Link href="/dashboard">
          <Button>Return to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}

export function ProtectedRoute(props: ProtectedRouteProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
          <Loader2 className="size-8 animate-spin text-rose-700" />
          <p className="text-sm font-medium text-slate-600">Loading...</p>
        </div>
      }
    >
      <ProtectedRouteInner {...props} />
    </Suspense>
  );
}
