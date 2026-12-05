"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Circle, FileText, ShieldCheck, RotateCcw } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SCHOLARSHIPS } from "@/lib/scholarships";
import { ProDocOptimizer } from "@/components/ProDocOptimizer";
import { SelectMenu } from "@/components/ui/Primitives";
import { t, tf, UI_TEXT } from "@/lib/i18n";

export default function DocumentsPage() {
  const {
    lang,
    checkedDocs,
    toggleDoc,
    resetChecklist,
    docProgress,
    showToast,
    logActivity,
  } = useApp();
  const [selectedId, setSelectedId] = useState<string>(SCHOLARSHIPS[0].id);

  const currentScholarship =
    SCHOLARSHIPS.find((s) => s.id === selectedId) || SCHOLARSHIPS[0];

  const totalCount = currentScholarship.requiredDocuments.length;
  const completedCount = currentScholarship.requiredDocuments.filter(
    (d) => checkedDocs[d.id]
  ).length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggle = (docId: string, label: string) => {
    const willCheck = !checkedDocs[docId];
    toggleDoc(docId);
    if (willCheck) {
      logActivity(
        {
          en: `Marked "${label}" as ready`,
          hi: `"${label}" को तैयार चिह्नित किया`,
          bn: `"${label}" প্রস্তুত হিসেবে চিহ্নিত করেছেন`,
        },
        "/documents"
      );
      showToast(t(UI_TEXT.documents.toastMarkedReady, lang), label, "success");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#faf9f6] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xs">
        <div className="space-y-2 flex-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50">
            {t(UI_TEXT.nav.documents, lang)}
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            {t(UI_TEXT.documents.subtitle, lang)}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 px-4 py-2 text-xs font-bold text-zinc-950 dark:text-zinc-50 shadow-xs">
              {t(UI_TEXT.documents.overallReadiness, lang)}{" "}
              <span className="text-teal-700 dark:text-teal-400 text-sm">{docProgress}%</span>
            </div>
            <button
              type="button"
              onClick={resetChecklist}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#131316] hover:bg-slate-50 border border-stone-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t(UI_TEXT.documents.resetChecklist, lang)}
            </button>
          </div>
        </div>

        <div className="relative w-full sm:w-44 h-28 rounded-2xl overflow-hidden border border-stone-200 dark:border-zinc-800 shrink-0">
          <Image
            src="/assets/document-prep.jpg"
            alt="Organized scholarship documents and checklist"
            fill
            sizes="(max-width: 640px) 100vw, 176px"
            className="object-cover"
          />
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-4 py-3 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p>
          {t(UI_TEXT.documents.privacyNotice, lang)}
        </p>
      </div>

      {/* Scholarship Selector */}
      <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-5 shadow-xs space-y-3">
        <label
          htmlFor="doc-scholarship-select"
          className="block text-xs font-bold text-zinc-950 dark:text-zinc-50"
        >
          {t(UI_TEXT.documents.selectScholarship, lang)}
        </label>
        <SelectMenu
          id="doc-scholarship-select"
          fullWidth
          size="md"
          ariaLabel={t(UI_TEXT.documents.selectScholarship, lang)}
          value={selectedId}
          onChange={(next) => setSelectedId(next)}
          options={SCHOLARSHIPS.map((s) => ({
            value: s.id,
            label: t(s.name, lang),
          }))}
        />

        {/* Progress Bar */}
        <div className="pt-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-zinc-400 mb-1.5">
            <span>
              {tf(UI_TEXT.documents.docsReadyOfTotal, lang, { completed: completedCount, total: totalCount })}
            </span>
            <span className="text-teal-700 dark:text-teal-400 font-bold">{pct}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-stone-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-3">
        {currentScholarship.requiredDocuments.map((doc) => {
          const isDone = Boolean(checkedDocs[doc.id]);
          const label = t(doc.label, lang);
          return (
            <button
              key={doc.id}
              type="button"
              onClick={() => handleToggle(doc.id, label)}
              className={`w-full text-left rounded-2xl border p-4 sm:p-5 transition flex items-start gap-4 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                isDone
                  ? "bg-emerald-50/60 border-emerald-200 dark:border-emerald-800/60"
                  : "bg-white dark:bg-[#131316] border-stone-200 dark:border-zinc-800 hover:border-stone-200 shadow-xs"
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-6 h-6 text-slate-300 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-bold text-sm sm:text-base ${
                      isDone ? "line-through text-emerald-900 dark:text-emerald-200" : "text-zinc-950 dark:text-zinc-50"
                    }`}
                  >
                    {label}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      doc.required
                        ? "bg-stone-100 dark:bg-zinc-800 text-teal-800 dark:text-teal-300"
                        : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400"
                    }`}
                  >
                    {doc.required ? t(UI_TEXT.documents.required, lang) : t(UI_TEXT.documents.recommended, lang)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 flex items-start gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                  <span>{t(doc.tip, lang)}</span>
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Pro-Only Document Size & Photo Optimizer */}
      <ProDocOptimizer />
    </div>
  );
}
