import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { MongoClient } from "mongodb";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured" },
      { status: 503 }
    );
  }

  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("[Stripe Webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid" && process.env.MONGODB_URI) {
      const transactionId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.id;
      const amount = (session.amount_total || 0) / 100;

      const client = new MongoClient(process.env.MONGODB_URI);
      try {
        await client.connect();
        const db = client.db(process.env.DB_NAME || "blood_donation_db");
        const fundings = db.collection("fundings");

        const existing = await fundings.findOne({ transactionId });
        if (!existing && amount > 0) {
          const now = new Date();
          await fundings.insertOne({
            donorId: session.metadata?.userId || "",
            donorName:
              session.metadata?.donorName ||
              session.customer_details?.name ||
              "Donor",
            donorEmail:
              session.metadata?.donorEmail ||
              session.customer_details?.email ||
              "",
            donorAvatar: "",
            amount,
            currency: (session.currency || "usd").toLowerCase(),
            transactionId,
            fundedAt: now,
            createdAt: now,
          });
        }
      } finally {
        await client.close();
      }
    }
  }

  return NextResponse.json({ received: true });
}
