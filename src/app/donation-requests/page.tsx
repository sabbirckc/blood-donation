"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Eye, Loader2, MapPin, Droplets } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { BloodGroupBadge } from "@/components/status-badge";
import { apiFetch } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/locations";
import type { DonationRequest, PaginationMeta } from "@/lib/types";

export default function PublicDonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [bloodGroup, setBloodGroup] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      limit: "9",
    });
    if (bloodGroup) params.set("bloodGroup", bloodGroup);

    apiFetch<{ requests: DonationRequest[]; pagination: PaginationMeta }>(
      `/api/donation-requests/public?${params.toString()}`,
      { cache: "no-store" }
    )
      .then((data) => {
        if (!active) return;
        setRequests(data.requests);
        setPagination(data.pagination);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load pending donation requests"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, bloodGroup]);

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 uppercase">
              Pending Requests
            </span>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Blood Donation Requests
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              All currently pending blood requests waiting for a donor. Click
              View to inspect full hospital details and confirm donation.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="filter-blood-group"
              className="text-xs font-semibold text-slate-600 uppercase"
            >
              Blood Group:
            </label>
            <select
              id="filter-blood-group"
              value={bloodGroup}
              onChange={(e) => {
                setLoading(true);
                setBloodGroup(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-rose-600"
            >
              <option value="">All Groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="size-8 animate-spin text-rose-700" />
          </div>
        ) : error ? (
          <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {error}
          </div>
        ) : requests.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <Droplets className="size-10 text-rose-300" />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              No pending donation requests found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {bloodGroup
                ? `No pending requests for blood group ${bloodGroup} right now.`
                : "There are currently no pending requests."}
            </p>
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {requests.map((req) => (
                <article
                  key={req.id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-slate-900">
                        {req.recipientName}
                      </h2>
                      <BloodGroupBadge group={req.bloodGroup} />
                    </div>

                    <div className="mt-4 space-y-2.5 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 shrink-0 text-rose-600" />
                        <span>
                          {req.recipientUpazila}, {req.recipientDistrict}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="size-4 shrink-0 text-rose-600" />
                        <span>{req.donationDate}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="size-4 shrink-0 text-rose-600" />
                        <span>{req.donationTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <Link
                      href={`/donation-requests/${req.id}`}
                      className="block"
                    >
                      <Button className="w-full" size="lg">
                        <Eye className="size-4" />
                        View Details
                      </Button>
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p - 1);
                  }}
                >
                  Previous
                </Button>
                <span className="text-sm font-medium text-slate-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={page >= pagination.totalPages}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </SiteShell>
  );
}
