"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export interface InquiryServiceOption {
  id: string;
  title: string;
}

const BUDGET_OPTIONS = [
  "Under ₹15,000",
  "₹15,000 – ₹40,000",
  "₹40,000 – ₹1,00,000",
  "₹1,00,000+",
];

export function InquiryForm({
  services = [],
  defaultServiceId = "",
  locale = "en",
}: {
  services?: InquiryServiceOption[];
  defaultServiceId?: string;
  locale?: Locale;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceId, setServiceId] = useState(defaultServiceId);
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          service_id: serviceId || null,
          budget,
          message,
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to submit inquiry");
      }
      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setBudget("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="card-surface border border-emerald-200 bg-emerald-50/70 p-6 text-center">
        <p className="font-display text-lg font-bold text-emerald-800">
          {locale === "hi"
            ? "Dhanyavaad! Aapki inquiry mil gayi hai."
            : "Thank you! Your inquiry has been received."}
        </p>
        <p className="mt-1 text-sm text-emerald-700">
          {locale === "hi"
            ? "Hamari team 24 ghante ke andar aapse contact karegi."
            : "Our team will get back to you within 24 hours."}
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 rounded-full bg-[#C2004F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8A0030]"
        >
          {locale === "hi" ? "Nayi Inquiry Bhejein" : "Send Another Inquiry"}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="card-surface space-y-4 border border-[#FFB89A]/50 p-6"
    >
      {/* Honeypot field hidden from real users */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            {locale === "hi" ? "Aapka Naam" : "Your Name"}
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Sachin Kumar"
            className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            {locale === "hi" ? "Phone / WhatsApp" : "Phone / WhatsApp"}
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            {locale === "hi" ? "Budget Range" : "Budget Range"}
          </label>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C2004F]"
          >
            <option value="">
              {locale === "hi" ? "Select budget..." : "Select budget..."}
            </option>
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {services.length > 0 && (
        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            Service
          </label>
          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C2004F]"
          >
            <option value="">
              {locale === "hi" ? "General Inquiry" : "General Inquiry"}
            </option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
          {locale === "hi" ? "Project Details" : "Project Details"}
        </label>
        <textarea
          required
          rows={4}
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            locale === "hi"
              ? "Apne project, timeline aur goals ke baare mein batayein..."
              : "Tell us about your project, timeline, and goals..."
          }
          className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C2004F]"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-[#C2004F]/10 px-3 py-2 text-xs font-medium text-[#C2004F]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8A0030] disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {submitting
          ? locale === "hi"
            ? "Bhej rahe hain..."
            : "Sending..."
          : locale === "hi"
            ? "Inquiry Bhejein"
            : "Send Inquiry"}
      </button>
    </form>
  );
}
