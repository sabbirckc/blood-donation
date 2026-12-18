"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PlusCircle, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import {
  BLOOD_GROUPS,
  DISTRICTS,
  getUpazilasByDistrictName,
} from "@/lib/locations";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export default function CreateDonationRequestPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("");
  const [recipientUpazila, setRecipientUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;

  const isBlocked = user.status === "blocked";
  const upazilas = getUpazilasByDistrictName(recipientDistrict);

  const handleDistrictChange = (value: string) => {
    setRecipientDistrict(value);
    setRecipientUpazila("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isBlocked) {
      toast.error("Blocked users cannot create donation requests.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/donation-requests", {
        method: "POST",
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
      toast.success("Donation request created successfully!");
      router.push("/dashboard/my-donation-requests");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create donation request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Create Donation Request
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide accurate hospital and recipient details so nearby donors can
          respond promptly.
        </p>
      </div>

      {isBlocked && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Your account is currently blocked</p>
            <p className="mt-0.5 text-red-700">
              Only active users can create blood donation requests. Please
              contact an administrator to unblock your account.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">
              Requester Name (Read-only)
            </label>
            <input
              type="text"
              readOnly
              disabled
              value={user.name}
              className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">
              Requester Email (Read-only)
            </label>
            <input
              type="email"
              readOnly
              disabled
              value={user.email}
              className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600"
            />
          </div>

          <div>
            <label
              htmlFor="req-recipient-name"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Recipient Name
            </label>
            <input
              id="req-recipient-name"
              type="text"
              required
              disabled={isBlocked}
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Patient's full name"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="req-blood-group"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Blood Group
            </label>
            <select
              id="req-blood-group"
              required
              disabled={isBlocked}
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            >
              <option value="">Select blood group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="req-district"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Recipient District
            </label>
            <select
              id="req-district"
              required
              disabled={isBlocked}
              value={recipientDistrict}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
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
              htmlFor="req-upazila"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Recipient Upazila
            </label>
            <select
              id="req-upazila"
              required
              disabled={isBlocked || !recipientDistrict}
              value={recipientUpazila}
              onChange={(e) => setRecipientUpazila(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            >
              <option value="">
                {recipientDistrict ? "Select upazila" : "Select district first"}
              </option>
              {upazilas.map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="req-hospital"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Hospital Name
            </label>
            <input
              id="req-hospital"
              type="text"
              required
              disabled={isBlocked}
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              placeholder="e.g. Dhaka Medical College Hospital"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="req-address"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Full Address Line
            </label>
            <input
              id="req-address"
              type="text"
              required
              disabled={isBlocked}
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="e.g. Zahir Raihan Rd, Dhaka"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="req-date"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Donation Date
            </label>
            <input
              id="req-date"
              type="date"
              required
              disabled={isBlocked}
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="req-time"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Donation Time
            </label>
            <input
              id="req-time"
              type="time"
              required
              disabled={isBlocked}
              value={donationTime}
              onChange={(e) => setDonationTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="req-message"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Request Message
            </label>
            <textarea
              id="req-message"
              rows={4}
              required
              disabled={isBlocked}
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Explain why blood is needed, ward/bed number, and any special instructions..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>
        </div>

        <div className="mt-7 flex justify-end">
          <Button
            type="submit"
            size="lg"
            disabled={isBlocked || submitting}
            className="h-11 px-7 font-semibold"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Submitting Request...
              </>
            ) : (
              <>
                <PlusCircle className="size-4" />
                Request Blood
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
