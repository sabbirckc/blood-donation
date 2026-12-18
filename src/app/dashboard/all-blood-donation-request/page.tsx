"use client";

import { useEffect, useState } from "react";
import { Droplets, Loader2 } from "lucide-react";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { DonationRequestsTable } from "@/components/dashboard/donation-requests-table";
import { useAuth } from "@/context/auth-context";
import { apiFetch } from "@/lib/api";
import type {
  DonationRequest,
  DonationStatus,
  PaginationMeta,
} from "@/lib/types";
import { toast } from "sonner";

const STATUS_FILTERS: Array<{ value: "" | DonationStatus; label: string }> = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

function AllDonationRequestsContent() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<"" | DonationStatus>("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const isVolunteer = user?.role === "volunteer";

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      limit: "8",
    });
    if (statusFilter) params.set("status", statusFilter);

    apiFetch<{ requests: DonationRequest[]; pagination: PaginationMeta }>(
      `/api/donation-requests?${params.toString()}`,
      { cache: "no-store" }
    )
      .then((data) => {
        if (!active) return;
        setRequests(data.requests);
        setPagination(data.pagination);
      })
      .catch((err: unknown) => {
        if (!active) return;
        toast.error(
          err instanceof Error
            ? err.message
            : "Failed to load donation requests"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, statusFilter, reloadKey]);

  const handleRefresh = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          All Blood Donation Requests
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isVolunteer
            ? "Volunteer view: filter all blood donation requests and update their donation status."
            : "Admin view: manage, edit, delete, or update the status of all donation requests."}
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.label}
            type="button"
            onClick={() => {
              setLoading(true);
              setStatusFilter(filter.value);
              setPage(1);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              statusFilter === filter.value
                ? "bg-rose-700 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="size-7 animate-spin text-rose-700" />
        </div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <Droplets className="size-10 text-rose-300" />
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No donation requests found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            No requests match the selected status filter.
          </p>
        </div>
      ) : (
        <>
          <DonationRequestsTable
            requests={requests}
            onRefresh={handleRefresh}
            statusOnlyMode={isVolunteer}
            allowFullStatusSelect={true}
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3.5">
              <p className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} total)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p - 1);
                  }}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function AllBloodDonationRequestPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "volunteer"]}>
      <AllDonationRequestsContent />
    </ProtectedRoute>
  );
}
