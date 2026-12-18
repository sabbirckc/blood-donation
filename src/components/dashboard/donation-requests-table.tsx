"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Eye,
  Loader2,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BloodGroupBadge,
  DonationStatusBadge,
} from "@/components/status-badge";
import { apiFetch } from "@/lib/api";
import type { DonationRequest, DonationStatus } from "@/lib/types";
import { toast } from "sonner";

interface DonationRequestsTableProps {
  requests: DonationRequest[];
  onRefresh: () => void;
  statusOnlyMode?: boolean;
  allowFullStatusSelect?: boolean;
}

const ALL_STATUSES: DonationStatus[] = [
  "pending",
  "inprogress",
  "done",
  "canceled",
];

export function DonationRequestsTable({
  requests,
  onRefresh,
  statusOnlyMode = false,
  allowFullStatusSelect = false,
}: DonationRequestsTableProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const handleStatusChange = async (id: string, nextStatus: DonationStatus) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ donationStatus: nextStatus }),
      });
      toast.success(`Status updated to ${nextStatus}`);
      onRefresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/donation-requests/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success("Donation request deleted");
      setDeleteTarget(null);
      onRefresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete request"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3.5">Recipient</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Date &amp; Time</th>
                <th className="px-4 py-3.5">Blood</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Donor Info</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((req) => {
                const isBusy = busyId === req.id;
                const isInProgress = req.donationStatus === "inprogress";

                return (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-900">
                        {req.recipientName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {req.hospitalName}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-slate-700">
                      {req.recipientDistrict}, {req.recipientUpazila}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-700">
                      <p className="font-medium">{req.donationDate}</p>
                      <p className="text-xs text-slate-500">
                        {req.donationTime}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <BloodGroupBadge group={req.bloodGroup} />
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-col items-start gap-2">
                        <DonationStatusBadge status={req.donationStatus} />
                        {isInProgress && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(req.id, "done")}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <Check className="size-3" />
                              Done
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(req.id, "canceled")
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                              <X className="size-3" />
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs">
                      {req.donationStatus === "inprogress" || req.donorName ? (
                        <div>
                          <p className="font-semibold text-slate-900">
                            {req.donorName || "Assigned"}
                          </p>
                          <p className="text-slate-500">{req.donorEmail}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {allowFullStatusSelect && (
                          <select
                            aria-label="Update donation status"
                            disabled={isBusy}
                            value={req.donationStatus}
                            onChange={(e) =>
                              handleStatusChange(
                                req.id,
                                e.target.value as DonationStatus
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-rose-600"
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        )}

                        {!statusOnlyMode && (
                          <>
                            <Link
                              href={`/donation-requests/${req.id}`}
                              title="View details"
                            >
                              <Button variant="outline" size="xs">
                                <Eye className="size-3.5" />
                                View
                              </Button>
                            </Link>
                            <Link
                              href={`/dashboard/edit-donation-request/${req.id}`}
                              title="Edit request"
                            >
                              <Button variant="outline" size="xs">
                                <Pencil className="size-3.5" />
                                Edit
                              </Button>
                            </Link>
                            <Button
                              variant="destructive"
                              size="xs"
                              onClick={() => setDeleteTarget(req)}
                              title="Delete request"
                            >
                              <Trash2 className="size-3.5" />
                              Delete
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <AlertTriangle className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Delete Donation Request?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Are you sure you want to permanently delete the blood request
                  for{" "}
                  <span className="font-semibold text-slate-900">
                    {deleteTarget.recipientName}
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <Button
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Yes, Delete"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
