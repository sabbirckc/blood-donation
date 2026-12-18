"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  DollarSign,
  Droplets,
  Loader2,
  PlusCircle,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { DonationRequestsTable } from "@/components/dashboard/donation-requests-table";
import { DonationCharts } from "@/components/dashboard/donation-charts";
import { apiFetch } from "@/lib/api";
import type { ChartStats, DashboardStats, DonationRequest } from "@/lib/types";
import { toast } from "sonner";

export default function DashboardHomePage() {
  const { user } = useAuth();
  const [recentRequests, setRecentRequests] = useState<DonationRequest[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<ChartStats | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const isPrivileged = user?.role === "admin" || user?.role === "volunteer";

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadDashboard() {
      try {
        if (isPrivileged) {
          const [summaryData, chartData] = await Promise.all([
            apiFetch<DashboardStats>("/api/stats/summary", {
              cache: "no-store",
            }),
            apiFetch<ChartStats>("/api/stats/charts", { cache: "no-store" }),
          ]);
          if (!active) return;
          setStats(summaryData);
          setCharts(chartData);
        } else {
          const data = await apiFetch<{ requests: DonationRequest[] }>(
            "/api/donation-requests/mine?page=1&limit=3",
            { cache: "no-store" }
          );
          if (!active) return;
          setRecentRequests(data.requests);
        }
      } catch (error) {
        if (!active) return;
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard data"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [user, isPrivileged, reloadKey]);

  if (!user) return null;

  const handleRefresh = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950 p-7 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-wider text-rose-300 uppercase">
            {user.role} Dashboard
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {user.name}!
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            {isPrivileged
              ? "Monitor platform activity, manage donation requests, and track funding impact."
              : "Thank you for being part of CrimsonPulse. Manage your blood donation requests below."}
          </p>
        </div>

        <Link href="/dashboard/create-donation-request">
          <Button
            size="lg"
            className="bg-rose-600 text-white hover:bg-rose-500 font-semibold"
          >
            <PlusCircle className="size-4" />
            New Donation Request
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="size-8 animate-spin text-rose-700" />
        </div>
      ) : isPrivileged ? (
        <>
          {/* 3 Featured Statistics Cards for Admin & Volunteer */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
                <Users className="size-7" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Total Users (Donors)
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {(stats?.totalUsers ?? 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <DollarSign className="size-7" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Total Funding
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  $
                  {(stats?.totalFunding ?? 0).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:col-span-2 lg:col-span-1">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Droplets className="size-7" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Total Blood Donation Requests
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {(stats?.totalRequests ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Daily / Weekly / Monthly Chart */}
          {charts && <DonationCharts data={charts} />}
        </>
      ) : (
        /* Donor Dashboard: Show max 3 recent requests ONLY if the donor has created at least 1 */
        recentRequests.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Donation Requests
                </h2>
                <p className="text-sm text-slate-500">
                  Your 3 most recent blood donation requests.
                </p>
              </div>
            </div>

            <DonationRequestsTable
              requests={recentRequests}
              onRefresh={handleRefresh}
            />

            <div className="flex justify-end pt-1">
              <Link href="/dashboard/my-donation-requests">
                <Button variant="outline" size="lg">
                  View My All Request
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            </div>
          </section>
        )
      )}
    </div>
  );
}
