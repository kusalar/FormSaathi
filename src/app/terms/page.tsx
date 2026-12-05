import type { Metadata } from "next";
import Link from "next/link";
import { Scale, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Use — FormSaathi",
  description:
    "Guidance scope, indicative eligibility disclaimer, and official portal verification terms for FormSaathi.",
};

export default function TermsPage() {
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
            <Scale className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
              Terms of Use
            </h1>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Official verification notice &amp; responsible usage
            </p>
          </div>
        </div>

        <section className="space-y-2 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            1. Guidance Only — No Automatic Submissions
          </h2>
          <p>
            FormSaathi is an informational and document-preparation companion. We do not submit
            scholarship, internship, or job forms on your behalf and we are not affiliated with the
            Government of India, NSP, SVMCM, AICTE, or private employers listed in external feeds.
          </p>
        </section>

        <section className="space-y-2 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            2. Verify Deadlines on Official Portals
          </h2>
          <p>
            Eligibility match percentages are indicative only. Schemes marked{" "}
            <strong className="text-zinc-950 dark:text-zinc-100">DEMO</strong> are practice data,
            while{" "}
            <strong className="text-zinc-950 dark:text-zinc-100">OFFICIAL SOURCE</strong> and{" "}
            <strong className="text-zinc-950 dark:text-zinc-100">LIVE API</strong> listings link out
            to third-party portals. Always verify final dates, stipends, and document rules directly
            on the destination portal before applying.
          </p>
        </section>

        <section className="space-y-2 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            3. Acceptable Use
          </h2>
          <p>
            Automated scraping, abusive API bursts, or attempting to bypass request limits on{" "}
            <code className="text-xs">/api/*</code> endpoints is prohibited. Free accounts and Pro
            student tools are provided on an &ldquo;as-is&rdquo; basis.
          </p>
        </section>
      </div>
    </div>
  );
}
