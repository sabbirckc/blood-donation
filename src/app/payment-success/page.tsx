import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { CheckCircle2, Heart, Loader2 } from "lucide-react";
import { stripe } from "@/lib/stripe";
import { auth } from "@/lib/auth";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

async function PaymentSuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  if (!session_id) redirect("/funding");

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items", "payment_intent", "customer_details"],
    });
  } catch {
    redirect("/funding");
  }

  if (session.status !== "complete") {
    redirect("/funding");
  }

  const amountPaid = (session.amount_total || 0) / 100;
  const transactionId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || session.id;
  const donorEmail =
    session.customer_details?.email || session.metadata?.donorEmail || "";

  // Get BetterAuth JWT server-side and record the verified fund on Express API
  try {
    const reqHeaders = await headers();
    const tokenResult = await auth.api.getToken({ headers: reqHeaders });
    const token = tokenResult?.token;

    if (token) {
      const apiBase = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      ).replace(/\/$/, "");

      await fetch(`${apiBase}/api/funding`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: amountPaid,
          transactionId,
          currency: session.currency || "usd",
        }),
        cache: "no-store",
      });
    }
  } catch (err) {
    console.error("[PaymentSuccess] Failed to record fund on Express:", err);
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-9" />
        </span>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
          Payment Successful!
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Thank you for supporting CrimsonPulse blood donation drives. Your
          contribution has been verified and recorded.
        </p>

        <div className="mt-7 space-y-3 rounded-xl border border-slate-200/80 bg-slate-50 p-5 text-left text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Amount Paid</span>
            <span className="text-lg font-bold text-emerald-700">
              ${amountPaid.toFixed(2)} USD
            </span>
          </div>
          {donorEmail && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Receipt Email</span>
              <span className="font-medium text-slate-900">{donorEmail}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-4">
            <span className="shrink-0 text-slate-500">Transaction ID</span>
            <span className="truncate font-mono text-xs text-slate-700">
              {transactionId}
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/funding">
            <Button size="lg" className="h-11 px-6 font-semibold">
              <Heart className="size-4" />
              View Funding History
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="lg" className="h-11 px-6">
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
            <Loader2 className="size-8 animate-spin text-rose-700" />
            <p className="text-sm text-slate-600">
              Verifying your Stripe payment...
            </p>
          </div>
        }
      >
        <PaymentSuccessContent searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
