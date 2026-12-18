"use client";

import { Suspense, use, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BLOOD_GROUPS,
  DISTRICTS,
  getUpazilasByDistrictName,
} from "@/lib/locations";
import { apiFetch } from "@/lib/api";
import type { DonationRequest } from "@/lib/types";
import { toast } from "sonner";

function EditDonationRequestInner({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [requesterName, setRequesterName] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("");
  const [recipientUpazila, setRecipientUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ request: DonationRequest }>(`/api/donation-requests/${id}`, {
      cache: "no-store",
    })
      .then((data) => {
        if (!active) return;
        const r = data.request;
        setRequesterName(r.requesterName);
        setRequesterEmail(r.requesterEmail);
        setRecipientName(r.recipientName);
        setRecipientDistrict(r.recipientDistrict);
        setRecipientUpazila(r.recipientUpazila);
        setHospitalName(r.hospitalName);
        setFullAddress(r.fullAddress);
        setBloodGroup(r.bloodGroup);
        setDonationDate(r.donationDate);
        setDonationTime(r.donationTime);
        setRequestMessage(r.requestMessage);
      })
      .catch((err: unknown) => {
        if (!active) return;
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not load donation request"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const upazilas = getUpazilasByDistrictName(recipientDistrict);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch(`/api/donation-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          recipientName,
          recipientDistrict,
          recipientUpazila,
          hospitalName,
          fullAddress,
          bloodGroup,
          donationDate,
          donationTime,
          requestMessage,
        }),
      });
      toast.success("Donation request updated successfully!");
      router.push("/dashboard/my-donation-requests");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update donation request"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-rose-700" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard/my-donation-requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-rose-700"
        >
          <ArrowLeft className="size-4" />
          Back to Donation Requests
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Edit Donation Request
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">
              Requester Name
            </label>
            <input
              type="text"
              readOnly
              disabled
              value={requesterName}
              className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">
              Requester Email
            </label>
            <input
              type="email"
              readOnly
              disabled
              value={requesterEmail}
              className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600"
            />
          </div>

          <div>
            <label
              htmlFor="edit-recipient-name"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Recipient Name
            </label>
            <input
              id="edit-recipient-name"
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="edit-blood-group"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Blood Group
            </label>
            <select
              id="edit-blood-group"
              required
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-district"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Recipient District
            </label>
            <select
              id="edit-district"
              required
              value={recipientDistrict}
              onChange={(e) => {
                setRecipientDistrict(e.target.value);
                setRecipientUpazila("");
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            >
              <option value="">Select district</option>
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-upazila"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Recipient Upazila
            </label>
            <select
              id="edit-upazila"
              required
              value={recipientUpazila}
              onChange={(e) => setRecipientUpazila(e.target.value)}
              disabled={!recipientDistrict}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            >
              <option value="">Select upazila</option>
              {upazilas.map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-hospital"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Hospital Name
            </label>
            <input
              id="edit-hospital"
              type="text"
              required
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="edit-address"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Full Address Line
            </label>
            <input
              id="edit-address"
              type="text"
              required
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="edit-date"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Donation Date
            </label>
            <input
              id="edit-date"
              type="date"
              required
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="edit-time"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Donation Time
            </label>
            <input
              id="edit-time"
              type="time"
              required
              value={donationTime}
              onChange={(e) => setDonationTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="edit-message"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Request Message
            </label>
            <textarea
              id="edit-message"
              rows={4}
              required
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>
        </div>

        <div className="mt-7 flex justify-end gap-2.5">
          <Link href="/dashboard/my-donation-requests">
            <Button type="button" variant="outline" size="lg">
              Cancel
            </Button>
          </Link>
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save className="size-4" />
                Update Donation Request
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function EditDonationRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-rose-700" />
        </div>
      }
    >
      <EditDonationRequestInner params={params} />
    </Suspense>
  );
}
