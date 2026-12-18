"use client";

import { Suspense, use, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  HeartHandshake,
  Loader2,
  Mail,
  MapPin,
  MessageSquareText,
  User,
  X,
} from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import {
  BloodGroupBadge,
  DonationStatusBadge,
} from "@/components/status-badge";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import type { DonationRequest } from "@/lib/types";
import { toast } from "sonner";

function DonationDetailsContent({ id }: { id: string }) {
  const { user } = useAuth();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ request: DonationRequest }>(`/api/donation-requests/${id}`, {
      cache: "no-store",
    })
      .then((data) => {
        if (!active) return;
        setRequest(data.request);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load donation request details"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleConfirmDonation = async (e: FormEvent) => {
    e.preventDefault();
    if (!request) return;
    setConfirming(true);
    try {
      const data = await apiFetch<{
        message: string;
        request: DonationRequest;
      }>(`/api/donation-requests/${request.id}/donate`, {
        method: "PATCH",
      });
      setRequest(data.request);
      setModalOpen(false);
      toast.success(data.message || "Donation confirmed!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not confirm donation"
      );
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-rose-700" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-base font-medium text-red-600">
          {error || "Donation request not found."}
        </p>
        <Link href="/donation-requests" className="mt-4 inline-block">
          <Button variant="outline">Back to Donation Requests</Button>
        </Link>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/donation-requests"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-rose-700"
      >
        <ArrowLeft className="size-4" />
        Back to Donation Requests
      </Link>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <DonationStatusBadge status={request.donationStatus} />
              <BloodGroupBadge group={request.bloodGroup} />
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Blood Needed for {request.recipientName}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Requested by {request.requesterName} ({request.requesterEmail})
            </p>
          </div>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <Building2 className="size-4 text-rose-600" />
              Hospital Name
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {request.hospitalName}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <MapPin className="size-4 text-rose-600" />
              Location (District &amp; Upazila)
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {request.recipientUpazila}, {request.recipientDistrict}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:col-span-2">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <MapPin className="size-4 text-rose-600" />
              Full Address Line
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {request.fullAddress}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <Calendar className="size-4 text-rose-600" />
              Donation Date
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {request.donationDate}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <Clock className="size-4 text-rose-600" />
              Donation Time
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {request.donationTime}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:col-span-2">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <MessageSquareText className="size-4 text-rose-600" />
              Request Message
            </p>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-800">
              {request.requestMessage}
            </p>
          </div>

          {request.donorName && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 sm:col-span-2">
              <p className="text-xs font-semibold tracking-wider text-sky-800 uppercase">
                Assigned Donor Information
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-5 text-sm text-sky-950">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <User className="size-4 text-sky-700" />
                  {request.donorName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-4 text-sky-700" />
                  {request.donorEmail}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
          {request.donationStatus === "pending" ? (
            <Button
              size="lg"
              className="h-11 px-7 text-base font-semibold"
              onClick={() => setModalOpen(true)}
              disabled={user?.status === "blocked"}
            >
              <HeartHandshake className="size-5" />
              {user?.status === "blocked"
                ? "Blocked Account Cannot Donate"
                : "Donate Now"}
            </Button>
          ) : (
            <p className="text-sm font-medium text-slate-600">
              This request is currently{" "}
              <span className="font-semibold capitalize text-slate-900">
                {request.donationStatus}
              </span>
              .
            </p>
          )}
        </div>
      </div>

      {/* Donate confirmation modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Confirm Blood Donation
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDonation} className="mt-5 space-y-4">
              <p className="text-sm text-slate-600">
                Confirming will assign you as the donor for{" "}
                <span className="font-semibold text-slate-900">
                  {request.recipientName}
                </span>{" "}
                and update the status to{" "}
                <span className="font-semibold text-sky-700">inprogress</span>.
              </p>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 uppercase">
                  Donor Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={user?.name || ""}
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-700"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 uppercase">
                  Donor Email
                </label>
                <input
                  type="email"
                  readOnly
                  value={user?.email || ""}
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-700"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  disabled={confirming}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={confirming}>
                  {confirming ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    "Confirm Donation"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function DonationRequestDetailsInner({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <DonationDetailsContent id={id} />;
}

export default function DonationRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <SiteShell>
      <ProtectedRoute>
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] items-center justify-center">
              <Loader2 className="size-8 animate-spin text-rose-700" />
            </div>
          }
        >
          <DonationRequestDetailsInner params={params} />
        </Suspense>
      </ProtectedRoute>
    </SiteShell>
  );
}
