import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Droplets,
  HeartHandshake,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { ContactSection } from "@/components/contact-section";
import { HomePendingRequests } from "@/components/home-pending-requests";
import { Button } from "@/components/ui/button";

const FEATURED_PILLARS = [
  {
    icon: MapPin,
    title: "64-District Geo Matching",
    description:
      "Search verified blood donors down to the exact district and upazila so patients get help fast without frantic phone chains.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Verified Coordination",
    description:
      "Dedicated donor, volunteer, and admin dashboards ensure every blood request is tracked from pending to completion.",
  },
  {
    icon: HeartHandshake,
    title: "Community Funding & Support",
    description:
      "Transparent Stripe-powered micro-funding helps organize rural blood drives, screening kits, and emergency transport.",
  },
];

const BLOOD_COMPATIBILITY = [
  { group: "O-", role: "Universal Donor", canGiveTo: "All blood groups" },
  { group: "O+", role: "High Demand", canGiveTo: "O+, A+, B+, AB+" },
  { group: "A-", role: "Rare Negative", canGiveTo: "A-, A+, AB-, AB+" },
  { group: "A+", role: "Common Positive", canGiveTo: "A+, AB+" },
  { group: "B-", role: "Rare Negative", canGiveTo: "B-, B+, AB-, AB+" },
  { group: "B+", role: "Common Positive", canGiveTo: "B+, AB+" },
  { group: "AB-", role: "Universal Plasma", canGiveTo: "AB-, AB+" },
  { group: "AB+", role: "Universal Recipient", canGiveTo: "AB+ only" },
];

export default function HomePage() {
  return (
    <SiteShell>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-rose-50/70 via-white to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-800">
              <Droplets className="size-3.5 text-rose-600" />
              Nationwide Voluntary Blood Donation Network
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl lg:leading-[1.1]">
              One Donation Can Save{" "}
              <span className="text-rose-700">Three Lives</span> Today.
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
              CrimsonPulse connects willing blood donors with patients and
              hospitals in real time across every district and upazila. Register
              in minutes, respond to urgent requests, and track your life-saving
              impact.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/register">
                <Button size="lg" className="h-12 px-6 text-base font-semibold">
                  Join as a donor
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
              <Link href="/search">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 px-6 text-base font-semibold"
                >
                  <Search className="size-4" />
                  Search Donors
                </Button>
              </Link>
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-3 gap-6 border-t border-slate-200 pt-7">
              <div>
                <p className="text-2xl font-bold text-slate-900">64</p>
                <p className="text-xs font-medium text-slate-500">
                  Districts Covered
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">8</p>
                <p className="text-xs font-medium text-slate-500">
                  Blood Groups
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">24/7</p>
                <p className="text-xs font-medium text-slate-500">
                  Request Coordination
                </p>
              </div>
            </div>
          </div>

          {/* Right visual card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-rose-950/5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-rose-700 uppercase">
                    Live Readiness
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    How Donation Works
                  </h2>
                </div>
                <span className="flex size-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                  <Users className="size-5" />
                </span>
              </div>

              <ol className="mt-6 space-y-5">
                <li className="flex items-start gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-700 text-xs font-bold text-white">
                    1
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Create Your Donor Profile
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Add your blood group, district, and upazila so nearby
                      patients can find you quickly.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-700 text-xs font-bold text-white">
                    2
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Respond to Pending Requests
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Browse verified hospital requests and confirm your
                      donation with one click.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-700 text-xs font-bold text-white">
                    3
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Track &amp; Complete Safely
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Coordinate directly with the hospital and update request
                      status from in-progress to done.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="mt-6 flex items-center justify-between rounded-2xl bg-rose-50 px-4 py-3.5 text-sm">
                <div className="flex items-center gap-2 font-medium text-rose-900">
                  <Clock className="size-4 text-rose-700" />
                  <span>Takes under 45 minutes</span>
                </div>
                <Link
                  href="/donation-requests"
                  className="font-semibold text-rose-700 hover:underline"
                >
                  View requests &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pending Blood Donation Requests Section */}
      <HomePendingRequests />

      {/* Featured Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-rose-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-rose-700 uppercase">
              Why CrimsonPulse
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Built for Speed, Trust, and Community Impact
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Every feature is designed to shorten the time between a hospital
              blood request and a confirmed donor arrival.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {FEATURED_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-xs transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blood Group Compatibility Quick Reference */}
      <section className="border-t border-slate-200/80 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center rounded-full bg-rose-100 px-3.5 py-1 text-xs font-semibold tracking-wide text-rose-800 uppercase">
                Blood Compatibility
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                Know Your Blood Group Impact
              </h2>
            </div>
            <Link href="/search">
              <Button variant="outline" size="lg">
                Find Donors by Blood Group
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BLOOD_COMPATIBILITY.map((item) => (
              <div
                key={item.group}
                className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-rose-700 text-lg font-extrabold text-white">
                    {item.group}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {item.role}
                  </span>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-xs font-medium text-slate-500 uppercase">
                    Can donate red cells to
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {item.canGiveTo}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <ContactSection />
    </SiteShell>
  );
}
