import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { message: "Stripe secret key is not configured in .env" },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      amount?: number;
      donorEmail?: string;
      donorName?: string;
    };
    const amount = Number(body.amount);

    if (!Number.isFinite(amount) || amount < 1) {
      return NextResponse.json(
        { message: "Please enter a valid funding amount ($1 minimum)" },
        { status: 400 }
      );
    }

    const params = new URLSearchParams();
    params.append("amount", String(Math.round(amount * 100)));
    params.append("currency", "usd");
    params.append("automatic_payment_methods[enabled]", "true");
    if (body.donorEmail) params.append("metadata[donorEmail]", body.donorEmail);
    if (body.donorName) params.append("metadata[donorName]", body.donorName);

    const stripeRes = await fetch("https://api.stripe.com/v1/payment_intents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = (await stripeRes.json()) as {
      id?: string;
      client_secret?: string;
      error?: { message?: string };
    };

    if (!stripeRes.ok || !data.client_secret) {
      return NextResponse.json(
        { message: data.error?.message || "Failed to initialize Stripe payment" },
        { status: stripeRes.status || 500 }
      );
    }

    return NextResponse.json({
      clientSecret: data.client_secret,
      paymentIntentId: data.id,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Stripe initialization failed",
      },
      { status: 500 }
    );
  }
}
