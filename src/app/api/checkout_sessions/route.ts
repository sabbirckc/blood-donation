import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured in .env" },
        { status: 503 }
      );
    }

    const reqHeaders = await headers();
    const origin =
      reqHeaders.get("origin") ||
      process.env.BETTER_AUTH_URL ||
      "http://localhost:3000";

    const body = (await req.json()) as {
      amount?: number;
      userId?: string;
      donorName?: string;
      email?: string;
    };

    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount < 1) {
      return NextResponse.json(
        { error: "Please enter a valid funding amount ($1 minimum)." },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: Math.round(amount * 100), // Stripe expects cents
            product_data: {
              name: "CrimsonPulse Blood Donation Fund",
              description:
                "Community contribution supporting voluntary blood donation drives across Bangladesh.",
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId: body.userId || "",
        donorName: body.donorName || "",
        donorEmail: body.email || "",
        amount: String(amount),
      },
      customer_email: body.email || undefined,
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment-cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[Stripe Checkout Error]", err);
    const message =
      err instanceof Error ? err.message : "Failed to create checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
