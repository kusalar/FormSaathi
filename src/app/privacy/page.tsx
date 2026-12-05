import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — FormSaathi",
  description:
    "How FormSaathi handles student education profiles, local browser storage, optional Supabase cloud sync, and document preparation.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/help"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Help &amp; Guides
      </Link>

      <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
              Privacy Policy
            </h1>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Privacy-first architecture for students across India
            </p>
          </div>
        </div>

        <section className="space-y-2 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            1. Data We Never Collect
          </h2>
          <p>
            FormSaathi never asks for, stores, or transmits your Aadhaar number, PAN, bank account
            numbers, IFSC codes, OTPs, or scanned identity documents. Document size checks and image
            compression in the Document Optimizer run 100% locally inside your browser.
          </p>
        </section>

        <section className="space-y-2 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            2. Local Mode vs. Optional Cloud Sync
          </h2>
          <p>
            When browsing as a Guest, your preferences, checklist progress, and saved practice
            schemes remain inside your browser&apos;s <code className="text-xs">localStorage</code>.
            When you choose to sign in via Supabase Authentication, only your education preferences
            (course, year, income band, state, category), saved opportunity IDs, and checklist
            statuses sync under per-user Row Level Security (RLS).
          </p>
        </section>

        <section className="space-y-2 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            3. Voice &amp; Chat Processing
          </h2>
          <p>
            Voice recognition relies on your browser&apos;s Web Speech API. Chat queries sent to the
            assistant are processed strictly to retrieve relevant opportunity guidance and never train
            external advertising profiles.
          </p>
        </section>

        <section className="space-y-2 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            4. Your Control
          </h2>
          <p>
            You may clear your local profile or document checklist at any time from{" "}
            <Link href="/profile" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
              Profile
            </Link>{" "}
            and{" "}
            <Link href="/documents" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
              Documents
            </Link>
            , or contact the FormSaathi maintainer for account deletion requests.
          </p>
        </section>
      </div>
    </div>
  );
}
