"use client";

import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, Send, Clock } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/contact", {
        method: "POST",
        body: JSON.stringify({ name, email, phone, message }),
      });
      toast.success(res.message || "Message sent successfully!");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send message"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-white py-20 border-t border-slate-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-rose-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-rose-700 uppercase">
            Contact Us
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Need Urgent Blood Coordination?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Reach our 24/7 donor support desk or send us a direct message for
            hospital partnerships, emergency drives, or technical help.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-5">
          {/* Contact info cards */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl bg-slate-950 p-8 text-white lg:col-span-2">
            <div>
              <h3 className="text-xl font-bold">Direct Helpline &amp; Desk</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Our volunteers monitor urgent requests across all 64 districts
                around the clock.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-700/20 text-rose-400">
                    <Phone className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                      Emergency Hotline
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-white">
                      +880 1700-999111
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-700/20 text-rose-400">
                    <Mail className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                      Email Support
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-white">
                      support@crimsonpulse.org
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-700/20 text-rose-400">
                    <MapPin className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                      Central Coordination Office
                    </p>
                    <p className="mt-0.5 text-sm text-slate-200">
                      Panthapath, Dhanmondi, Dhaka 1205, Bangladesh
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-700/20 text-rose-400">
                    <Clock className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                      Operating Hours
                    </p>
                    <p className="mt-0.5 text-sm text-slate-200">
                      24 Hours / 7 Days a Week
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-xs leading-relaxed text-slate-400">
              For life-threatening emergencies, always contact your nearest
              hospital emergency unit alongside posting a blood request.
            </div>
          </div>

          {/* Contact form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8 lg:col-span-3"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                />
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-phone"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Phone Number (Optional)
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
              />
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can assist you..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
              />
            </div>

            <div className="mt-6">
              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="h-11 w-full sm:w-auto px-6"
              >
                <Send className="size-4" />
                {submitting ? "Sending..." : "Send Message"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
