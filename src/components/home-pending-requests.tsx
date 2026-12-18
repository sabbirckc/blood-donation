"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  Droplets,
  Eye,
  Loader2,
  MapPin,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { BloodGroupBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { DonationRequest } from "@/lib/types";

export function HomePendingRequests() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ requests: DonationRequest[] }>(
      "/api/donation-requests/public?page=1&limit=50",
      { cache: "no-store" }
    )
      .then((data) => {
        if (!active) return;
        setRequests(data.requests || []);
      })
      .catch(() => {
        if (!active) return;
        setRequests([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-b border-slate-200/80 bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full bg-rose-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-rose-700 uppercase">
              Urgent Needs
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Pending Blood Donation Requests
            </h2>
            <p className="mt-2 max-w-2xl text-base text-slate-600">
              Patients currently waiting for a blood donor. Click View Details
              to see full hospital information and confirm your donation.
            </p>
          </div>

          <Link href="/donation-requests">
            <Button variant="outline" size="lg">
              All Requests Page
              <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 flex min-h-[200px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/50">
            <Loader2 className="size-7 animate-spin text-rose-700" />
          </div>
        ) : requests.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-12 text-center">
            <Droplets className="size-10 text-rose-300" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              No pending blood requests right now
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Need blood urgently? Log in and post a donation request from your
              dashboard.
            </p>
            <Link href="/dashboard/create-donation-request" className="mt-4">
              <Button>Create Donation Request</Button>
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((req) => (
              <article
                key={req.id}
                className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-slate-900">
                      {req.recipientName}
                    </h3>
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
                  <Link href={`/donation-requests/${req.id}`} className="block">
                    <Button className="w-full" size="lg">
                      <Eye className="size-4" />
                      View Details
                    </Button>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
