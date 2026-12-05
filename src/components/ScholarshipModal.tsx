"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  X,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useDialogFocusTrap } from "@/lib/a11y";
import { evaluateEligibility } from "@/lib/scholarships";
import {
  evaluateDemoDocumentReadiness,
  getDemoPlainLanguageSummary,
  PRE_APPLICATION_MISTAKES,
} from "@/lib/scholarships/guidance";
import { t, tf, UI_TEXT } from "@/lib/i18n";
import { SPRING_SNAPPY } from "./ui/Primitives";

export function ScholarshipModal() {
  const {
    selectedScholarship,
    setSelectedScholarship,
    lang,
    profile,
    checkedDocs,
    savedScholarships,
    toggleSaveScholarship,
  } = useApp();
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useDialogFocusTrap(Boolean(selectedScholarship), dialogRef, () =>
    setSelectedScholarship(null)
  );

  const eligibility = selectedScholarship
    ? evaluateEligibility(profile, selectedScholarship, lang)
    : null;
  const isSaved = selectedScholarship
    ? savedScholarships.includes(selectedScholarship.id)
    : false;
  const summary3 = selectedScholarship
    ? getDemoPlainLanguageSummary(selectedScholarship, lang)
    : null;
  const docReadiness = selectedScholarship
    ? evaluateDemoDocumentReadiness(
        selectedScholarship.requiredDocuments.map((d) => ({
          id: d.id,
          label: t(d.label, lang),
        })),
        checkedDocs
      )
    : null;

  return (
    <AnimatePresence>
      {selectedScholarship && eligibility && summary3 && docReadiness && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-scholarship-title"
          onClick={() => setSelectedScholarship(null)}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={SPRING_SNAPPY}
            className="bg-white dark:bg-[#131316] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 dark:border-zinc-800 p-6 sm:p-8 focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    {t(UI_TEXT.common.demoTag, lang)} • SIMULATED
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-stone-200 dark:border-zinc-700">
                    {selectedScholarship.category}
                  </span>
                </div>
                <h2
                  id="modal-scholarship-title"
                  className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
                >
                  {t(selectedScholarship.name, lang)}
                </h2>
                <p className="text-sm text-stone-600 dark:text-zinc-400 mt-0.5">
                  {t(selectedScholarship.provider, lang)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedScholarship(null)}
                aria-label={t(UI_TEXT.modal.closeModal, lang)}
                className="p-2 rounded-xl text-stone-500 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200">
              <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <p>{t(selectedScholarship.verifiedPortalNote, lang)}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
              <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800">
                <p className="text-xs font-medium text-stone-600 dark:text-zinc-400">
                  {t(UI_TEXT.modal.estimatedSupport, lang)}
                </p>
                <p className="text-base font-bold text-zinc-950 dark:text-zinc-50 mt-0.5 tabular-nums">
                  {t(selectedScholarship.amountLabel, lang)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/60">
                <p className="text-xs font-medium text-teal-800 dark:text-teal-300">
                  {t(UI_TEXT.modal.yourMatch, lang)}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  {eligibility.status === "eligible" ? (
                    <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  )}
                  <span className="text-base font-bold text-zinc-950 dark:text-zinc-50">
                    {eligibility.status === "eligible"
                      ? t(UI_TEXT.modal.indicativeMatch, lang)
                      : eligibility.status === "partial"
                      ? t(UI_TEXT.modal.completeProfile, lang)
                      : t(UI_TEXT.modal.criteriaMismatch, lang)}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-5 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
              {t(selectedScholarship.summary, lang)}
            </p>

            {/* 3-Bullet Plain-Language Summary */}
            <div className="mt-4 rounded-xl bg-[#faf9f6] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider text-[11px]">
                  {t(UI_TEXT.modal.plainSummary, lang)}
                </h3>
                {docReadiness.totalCount > 0 && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      docReadiness.isReady
                        ? "bg-teal-100 dark:bg-teal-950/70 text-teal-900 dark:text-teal-300"
                        : "bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300"
                    }`}
                  >
                    {docReadiness.isReady
                      ? tf(UI_TEXT.modal.readyToApply, lang, {
                          ready: docReadiness.readyCount,
                          total: docReadiness.totalCount,
                        })
                      : tf(UI_TEXT.modal.docsReady, lang, {
                          ready: docReadiness.readyCount,
                          total: docReadiness.totalCount,
                        })}
                  </span>
                )}
              </div>
              <ul className="space-y-1 text-stone-700 dark:text-zinc-300">
                <li>
                  <strong className="text-zinc-950 dark:text-white">{t(UI_TEXT.eligibility.howMuch, lang)}</strong>{" "}
                  {summary3.howMuch}
                </li>
                <li>
                  <strong className="text-zinc-950 dark:text-white">{t(UI_TEXT.eligibility.whoQualifies, lang)}</strong>{" "}
                  {summary3.whoQualifies}
                </li>
                <li>
                  <strong className="text-zinc-950 dark:text-white">{t(UI_TEXT.eligibility.exactDocs, lang)}</strong>{" "}
                  {summary3.exactDocs.join(", ")}
                </li>
              </ul>
            </div>

            {eligibility.reasons.length > 0 && (
              <div className="mt-5">
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 mb-2">
                  {t(UI_TEXT.modal.eligibilityBreakdown, lang)}
                </h3>
                <ul className="space-y-1.5">
                  {eligibility.reasons.map((r, idx) => (
                    <li key={idx} className="text-xs text-stone-700 dark:text-zinc-300 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5">
              <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 mb-2 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                {t(UI_TEXT.modal.requiredDocuments, lang)}
              </h3>
              <ul className="space-y-2">
                {selectedScholarship.requiredDocuments.map((doc) => (
                  <li
                    key={doc.id}
                    className="p-2.5 rounded-xl bg-stone-50 dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 text-xs"
                  >
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{t(doc.label, lang)}</span>
                    <p className="text-stone-600 dark:text-zinc-400 mt-0.5">{t(doc.tip, lang)}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 mb-2">
                {t(UI_TEXT.modal.guidedSteps, lang)}
              </h3>
              <ol className="space-y-2">
                {selectedScholarship.applicationSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-stone-700 dark:text-zinc-300">
                    <span className="w-5 h-5 rounded-full bg-zinc-900 dark:bg-teal-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px] tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{t(step, lang)}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Pre-Application Rejection Shield */}
            <div className="mt-5 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-4 space-y-2">
              <h3 className="text-xs font-bold text-rose-900 dark:text-rose-300 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                {t(UI_TEXT.modal.commonMistakes, lang)}
              </h3>
              <ul className="space-y-1.5 text-xs text-rose-900/90 dark:text-rose-200/90">
                {PRE_APPLICATION_MISTAKES.slice(0, 3).map((m) => (
                  <li key={m.id}>
                    <strong>{m.title[lang]}:</strong> {m.detail[lang]}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => toggleSaveScholarship(selectedScholarship.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer ${
                  isSaved
                    ? "bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-300 border-teal-200 dark:border-teal-700"
                    : "bg-stone-100 dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 border-stone-200 dark:border-zinc-700 hover:bg-stone-200 dark:hover:bg-zinc-800"
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? "fill-teal-700 dark:fill-teal-400 text-teal-700 dark:text-teal-400" : ""}`} />
                {isSaved ? t(UI_TEXT.common.saved, lang) : t(UI_TEXT.common.save, lang)}
              </motion.button>

              <Link
                href="/documents"
                onClick={() => setSelectedScholarship(null)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white dark:text-zinc-950 bg-zinc-900 dark:bg-zinc-100 hover:bg-teal-800 dark:hover:bg-teal-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-teal-600 transition"
              >
                {t(UI_TEXT.modal.prepareDocuments, lang)}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
