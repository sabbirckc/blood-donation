import Link from "next/link";
import { ArrowLeft, XCircle } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export default function PaymentCancelledPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-lg px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <XCircle className="size-9" />
          </span>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Payment Cancelled
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Your Stripe checkout session was cancelled and no charge was made.
            You can try again anytime from the funding page.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/funding">
              <Button size="lg" className="h-11 px-6 font-semibold">
                <ArrowLeft className="size-4" />
                Return to Funding
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="lg" className="h-11 px-6">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
