"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { DollarSign, Heart, Loader2, ShieldCheck, X } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import type { FundingRecord, PaginationMeta } from "@/lib/types";
import { toast } from "sonner";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const PRESET_AMOUNTS = [10, 25, 50, 100];

function StripeCheckoutForm({
  amount,
  onSuccess,
  onCancel,
}: {
  amount: number;
  onSuccess: (transactionId: string) => Promise<void>;
  onCancel: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleConfirm = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    try {
      const result = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      if (result.error) {
        toast.error(result.error.message || "Payment could not be completed");
        return;
      }

      if (result.paymentIntent?.status === "succeeded") {
        await onSuccess(result.paymentIntent.id);
      } else {
        toast.info("Payment submitted — awaiting confirmation.");
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleConfirm} className="space-y-5">
      <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900">
        Contributing <span className="font-bold">${amount.toFixed(2)} USD</span>{" "}
        to CrimsonPulse Blood Drives
      </div>
      <PaymentElement />
      <div className="flex justify-end gap-2.5 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={processing}
        >
          Back
        </Button>
        <Button type="submit" disabled={!stripe || processing}>
          {processing ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Processing...
            </>
          ) : (
            `Pay $${amount.toFixed(2)}`
          )}
        </Button>
      </div>
    </form>
  );
}

function FundingContent() {
  const { user } = useAuth();
  const [funds, setFunds] = useState<FundingRecord[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [amountInput, setAmountInput] = useState("25");
  const [clientSecret, setClientSecret] = useState("");
  const [initializingPayment, setInitializingPayment] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{
      funds: FundingRecord[];
      totalAmount: number;
      pagination: PaginationMeta;
    }>(`/api/funding?page=${page}&limit=10`, { cache: "no-store" })
      .then((data) => {
        if (!active) return;
        setFunds(data.funds);
        setTotalAmount(data.totalAmount);
        setPagination(data.pagination);
      })
      .catch((error: unknown) => {
        if (!active) return;
        toast.error(
          error instanceof Error ? error.message : "Failed to load funding records"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, reloadKey]);

  const parsedAmount = useMemo(() => Number(amountInput) || 0, [amountInput]);

  const handleStartPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
      toast.error("Please enter an amount of at least $1.");
      return;
    }
    if (!stripePromise) {
      toast.error(
        "Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in frontend .env."
      );
      return;
    }

    setInitializingPayment(true);
    try {
      let secret = "";
      try {
        const backendIntent = await apiFetch<{ clientSecret: string }>(
          "/api/funding/create-payment-intent",
          {
            method: "POST",
            body: JSON.stringify({ amount: parsedAmount }),
          }
        );
        secret = backendIntent.clientSecret;
      } catch {
        // Fallback to Next.js Stripe route if STRIPE_SECRET_KEY is configured in frontend .env
        const localRes = await fetch("/api/stripe/create-payment-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: parsedAmount,
            donorEmail: user?.email,
            donorName: user?.name,
          }),
        });
        const localData = (await localRes.json()) as {
          clientSecret?: string;
          message?: string;
        };
        if (!localRes.ok || !localData.clientSecret) {
          throw new Error(
            localData.message || "Could not initialize Stripe payment"
          );
        }
        secret = localData.clientSecret;
      }

      setClientSecret(secret);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to initialize payment"
      );
    } finally {
      setInitializingPayment(false);
    }
  };

  const handlePaymentSuccess = async (transactionId: string) => {
    await apiFetch("/api/funding", {
      method: "POST",
      body: JSON.stringify({
        amount: parsedAmount,
        transactionId,
        currency: "usd",
      }),
    });
    toast.success("Thank you for supporting CrimsonPulse!");
    setClientSecret("");
    setModalOpen(false);
    setLoading(true);
    setPage(1);
    setReloadKey((k) => k + 1);
  };

  const closeModal = () => {
    setModalOpen(false);
    setClientSecret("");
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 uppercase">
            Community Funding
          </span>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
            Support Blood Donation Drives
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Total raised so far:{" "}
            <span className="font-bold text-rose-700">
              ${totalAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
          </p>
        </div>

        <Button
          size="lg"
          className="h-11 px-6 text-base font-semibold"
          onClick={() => setModalOpen(true)}
        >
          <Heart className="size-4" />
          Give Fund
        </Button>
      </div>

      {/* Funding Table */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
              <tr>
                <th className="px-6 py-4">Contributor Name</th>
                <th className="px-6 py-4">Fund Amount</th>
                <th className="px-6 py-4">Funding Date</th>
                <th className="px-6 py-4">Transaction ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center">
                    <Loader2 className="mx-auto size-6 animate-spin text-rose-700" />
                  </td>
                </tr>
              ) : funds.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No funding records yet. Be the first to contribute!
                  </td>
                </tr>
              ) : (
                funds.map((fund) => (
                  <tr key={fund.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">
                        {fund.donorName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {fund.donorEmail}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-700">
                      ${fund.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {fund.fundedAt
                        ? new Date(fund.fundedAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "—"}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {fund.transactionId || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
            <p className="text-xs text-slate-500">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Give Fund Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-rose-700" />
                <h2 className="text-lg font-bold text-slate-900">
                  Give Fund via Stripe
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                aria-label="Close funding modal"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5">
              {!clientSecret ? (
                <form onSubmit={handleStartPayment} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-800">
                      Choose an Amount (USD)
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {PRESET_AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setAmountInput(String(amt))}
                          className={`rounded-lg border py-2 text-sm font-semibold transition ${
                            Number(amountInput) === amt
                              ? "border-rose-700 bg-rose-50 text-rose-800"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          ${amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-fund-amount"
                      className="mb-1.5 block text-sm font-medium text-slate-800"
                    >
                      Or Enter Custom Amount
                    </label>
                    <div className="relative">
                      <DollarSign className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="custom-fund-amount"
                        type="number"
                        min={1}
                        step="1"
                        required
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={closeModal}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={initializingPayment}>
                      {initializingPayment ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Loading Stripe...
                        </>
                      ) : (
                        "Continue to Payment"
                      )}
                    </Button>
                  </div>
                </form>
              ) : (
                stripePromise && (
                  <Elements
                    stripe={stripePromise}
                    options={{ clientSecret }}
                  >
                    <StripeCheckoutForm
                      amount={parsedAmount}
                      onSuccess={handlePaymentSuccess}
                      onCancel={() => setClientSecret("")}
                    />
                  </Elements>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function FundingPage() {
  return (
    <SiteShell>
      <ProtectedRoute>
        <FundingContent />
      </ProtectedRoute>
    </SiteShell>
  );
}
