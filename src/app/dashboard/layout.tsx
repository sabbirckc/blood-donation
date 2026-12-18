"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Droplets,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { ProtectedRoute } from "@/components/protected-route";
import { BrandLogo } from "@/components/brand-logo";
import { RoleBadge, UserStatusBadge } from "@/components/status-badge";
import { useAuth } from "@/context/auth-context";
import { toast } from "sonner";

function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) return null;

  const isAdmin = user.role === "admin";
  const isVolunteer = user.role === "volunteer";

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard Home",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/dashboard/profile",
      label: "My Profile",
      icon: UserCircle,
      exact: false,
    },
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      icon: Droplets,
      exact: false,
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: PlusCircle,
      exact: false,
    },
    ...(isAdmin
      ? [
          {
            href: "/dashboard/all-users",
            label: "All Users",
            icon: Users,
            exact: false,
          },
        ]
      : []),
    ...(isAdmin || isVolunteer
      ? [
          {
            href: "/dashboard/all-blood-donation-request",
            label: "All Donation Requests",
            icon: ClipboardList,
            exact: false,
          },
        ]
      : []),
  ];

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname?.startsWith(`${href}/`);

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logout();
    toast.success("Logged out successfully");
    router.push("/");
  };

  const initials = (user.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
        <BrandLogo />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* User profile card */}
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          {user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar}
              alt={user.name}
              className="size-11 rounded-full object-cover ring-2 ring-rose-100"
            />
          ) : (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rose-700 text-sm font-bold text-white">
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {user.name}
            </p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <RoleBadge role={user.role} />
          <UserStatusBadge status={user.status} />
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-rose-700 text-white shadow-xs"
                  : "text-slate-700 hover:bg-rose-50 hover:text-rose-800"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer links */}
      <div className="space-y-1 border-t border-slate-100 p-3">
        <Link
          href="/funding"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Heart className="size-4 text-rose-600" />
          Funding
        </Link>
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Home className="size-4" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main full-width content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile sidebar trigger (only on small/tablet screens, no top navbar on desktop) */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <BrandLogo />
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            aria-label="Open dashboard sidebar"
          >
            <Menu className="size-4" />
            Menu
          </button>
        </div>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedRoute>
  );
}
