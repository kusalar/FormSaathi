"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Award, CheckCircle2, Clock, Bookmark, ArrowRight, CalendarClock, CalendarPlus, ExternalLink, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SCHOLARSHIPS } from "@/lib/scholarships";
import { NATIONAL_OFFICIAL_SCHOLARSHIPS } from "@/lib/scholarships/providers/national";
import { WEST_BENGAL_SCHOLARSHIPS } from "@/lib/scholarships/providers/westBengal";
import { CORPORATE_SCHOLARSHIPS } from "@/lib/scholarships/providers/corporate";
import { OFFICIAL_INDIAN_INTERNSHIP_SOURCES } from "@/lib/opportunities/providers/indianOfficialSources";
import { OFFICIAL_INDIAN_JOB_SOURCES } from "@/lib/opportunities/providers/indianOfficialJobs";
import { OFFICIAL_COMPETITION_DIRECTORIES } from "@/lib/opportunities/competitions/providers/officialDirectories";
import { UnifiedOpportunity } from "@/lib/opportunities/unified/types";
import { buildGoogleCalendarUrl, downloadIcsFile, isValidIsoDate } from "@/lib/calendar";
import { t, tf, UI_TEXT } from "@/lib/i18n";

function getRenewalDaysLeft(renewalDate?: string): number | null {
  if (!renewalDate) return null;
  const target = new Date(`${renewalDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export default function ProgressPage() {
  const {
    lang,
    overallProgress,
    profileCompleteness,
    docProgress,
    savedScholarships,
    toggleSaveScholarship,
    applicationTracking,
    updateOpportunityTracking,
    removeOpportunityTracking,
    activities,
    setSelectedScholarship,
  } = useApp();

  const [liveItemsById, setLiveItemsById] = useState<Record<string, UnifiedOpportunity>>({});

  useEffect(() => {
    const hasUnknownSaved = savedScholarships.some(
      (id) => !SCHOLARSHIPS.some((s) => s.id === id)
    );
    if (!hasUnknownSaved) return;
    let active = true;
    fetch("/api/recommendations")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.items)) return;
        const map: Record<string, UnifiedOpportunity> = {};
        for (const item of data.items as UnifiedOpportunity[]) {
          map[item.id] = item;
        }
        setLiveItemsById(map);
      })
      .catch(() => {
        // Static official catalogs remain available as immediate fallback
      });
    return () => {
      active = false;
    };
  }, [savedScholarships]);

  const savedItems = SCHOLARSHIPS.filter((s) => savedScholarships.includes(s.id));

  const savedOtherItems = useMemo(() => {
    const officialMap = new Map<string, { title: string; subtitle: string; url: string | null }>();
    for (const s of [...NATIONAL_OFFICIAL_SCHOLARSHIPS, ...WEST_BENGAL_SCHOLARSHIPS, ...CORPORATE_SCHOLARSHIPS]) {
      officialMap.set(s.id, {
        title: s.title,
        subtitle: `${s.provider} • ${s.amountLabel}`,
        url: s.applicationUrl || s.officialSourceUrl || null,
      });
    }
    for (const o of [
      ...OFFICIAL_INDIAN_INTERNSHIP_SOURCES,
      ...OFFICIAL_INDIAN_JOB_SOURCES,
      ...OFFICIAL_COMPETITION_DIRECTORIES,
    ]) {
      officialMap.set(o.id, {
        title: o.title,
        subtitle: `${o.organisation} • ${o.stipendOrSalary || o.category}`,
        url: o.applicationUrl || o.sourceUrl || null,
      });
    }

    return savedScholarships
      .filter((id) => !SCHOLARSHIPS.some((s) => s.id === id))
      .map((id) => {
        const live = liveItemsById[id];
        if (live) {
          return {
            id,
            title: live.title,
            subtitle: `${live.organisation} • ${live.stipendOrReward || live.category}`,
            url: live.applicationUrl || live.officialSourceUrl || null,
          };
        }
        const staticMeta = officialMap.get(id);
        if (staticMeta) {
          return { id, ...staticMeta };
        }
        return {
          id,
          title: id,
          subtitle: "Saved opportunity",
          url: null,
        };
      });
  }, [savedScholarships, liveItemsById]);

  const totalSavedCount = savedItems.length + savedOtherItems.length;
  const trackedItems = Object.values(applicationTracking).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50">
          {t(UI_TEXT.nav.progress, lang)}
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
          {t(UI_TEXT.progress.subtitle, lang)}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#141413] text-white p-5 shadow-md">
          <p className="text-xs text-zinc-300 font-medium">{t(UI_TEXT.progress.overallReadiness, lang)}</p>
          <p className="text-3xl font-extrabold mt-1">{overallProgress}%</p>
          <div className="mt-3 h-2 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-emerald-300 rounded-full"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-5 shadow-xs">
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">{t(UI_TEXT.progress.profileCompleteness, lang)}</p>
          <p className="text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 mt-1">
            {profileCompleteness}%
          </p>
          <Link
            href="/profile"
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline"
          >
            {t(UI_TEXT.progress.updateProfile, lang)} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-5 shadow-xs">
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">{t(UI_TEXT.progress.documentsReady, lang)}</p>
          <p className="text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 mt-1">
            {docProgress}%
          </p>
          <Link
            href="/documents"
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline"
          >
            {t(UI_TEXT.progress.openChecklist, lang)} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Application Status & Multi-Year Renewal Tracker */}
      <section className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              {tf(UI_TEXT.progress.trackerTitle, lang, { count: trackedItems.length })}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              {t(UI_TEXT.progress.trackerSubtitle, lang)}
            </p>
          </div>
          <Link
            href="/scholarships"
            className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline self-start sm:self-auto"
          >
            {t(UI_TEXT.progress.trackMore, lang)}
          </Link>
        </div>

        {trackedItems.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            {t(UI_TEXT.progress.noTracked, lang)}
          </p>
        ) : (
          <div className="space-y-3">
            {trackedItems.map((item) => {
              const daysLeft = getRenewalDaysLeft(item.renewalDate);
              return (
                <div
                  key={item.opportunityId}
                  className="rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-200/80 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-stone-100 dark:bg-zinc-800 text-teal-800 dark:text-teal-300">
                        {item.status}
                      </span>
                      {daysLeft !== null && (
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            daysLeft < 0
                              ? "bg-rose-100 text-rose-800 dark:text-rose-300"
                              : daysLeft <= 30
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800 dark:text-emerald-300"
                          }`}
                        >
                          {daysLeft < 0
                            ? tf(UI_TEXT.progress.renewalOverdue, lang, { days: Math.abs(daysLeft) })
                            : daysLeft === 0
                            ? t(UI_TEXT.progress.renewalDueToday, lang)
                            : tf(UI_TEXT.progress.renewalIn, lang, { days: daysLeft })}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 truncate">
                      {item.opportunityTitle}
                    </p>
                    {item.notes && (
                      <p className="text-xs text-slate-600 dark:text-zinc-400">{t(UI_TEXT.progress.notePrefix, lang)} {item.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label
                      htmlFor={`renewal-date-${item.opportunityId}`}
                      className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-400"
                    >
                      <span className="font-medium">{t(UI_TEXT.progress.renewalDueLabel, lang)}</span>
                      <input
                        id={`renewal-date-${item.opportunityId}`}
                        type="date"
                        value={item.renewalDate || ""}
                        onChange={(e) =>
                          updateOpportunityTracking(
                            item.opportunityId,
                            item.opportunityTitle,
                            item.status,
                            item.notes,
                            e.target.value
                          )
                        }
                        className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#131316] px-2.5 py-1 text-xs font-medium text-zinc-950 dark:text-zinc-50"
                      />
                    </label>
                    {isValidIsoDate(item.renewalDate) && (
                      <>
                        <a
                          href={
                            buildGoogleCalendarUrl({
                              title: `Scholarship Renewal: ${item.opportunityTitle}`,
                              dateIso: item.renewalDate,
                              description: item.notes || "Check renewal portal on FormSaathi",
                            }) || "#"
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl bg-teal-50 dark:bg-teal-950/50 hover:bg-stone-100 border border-stone-200 dark:border-zinc-800 px-2.5 py-1 text-xs font-semibold text-teal-800 dark:text-teal-300"
                          title="Add renewal reminder to Google Calendar"
                        >
                          GCal
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile({
                              title: `Scholarship Renewal: ${item.opportunityTitle}`,
                              dateIso: item.renewalDate!,
                              description: item.notes || "Check renewal portal on FormSaathi",
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-teal-50 dark:bg-teal-950/50 hover:bg-stone-100 border border-stone-200 dark:border-zinc-800 px-2.5 py-1 text-xs font-semibold text-teal-800 dark:text-teal-300 cursor-pointer"
                          title="Download .ics calendar file"
                        >
                          <CalendarPlus className="w-3 h-3" />
                          .ics
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => removeOpportunityTracking(item.opportunityId)}
                      aria-label={`Remove tracking for ${item.opportunityTitle}`}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Scholarships */}
        <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            {tf(UI_TEXT.progress.savedDemo, lang, { count: totalSavedCount })}
          </h2>

          {totalSavedCount === 0 ? (
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              {t(UI_TEXT.progress.noSaved, lang)}
            </p>
          ) : (
            <div className="space-y-3">
              {savedItems.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 truncate">
                      {t(s.name, lang)}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-zinc-400">{t(s.amountLabel, lang)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedScholarship(s)}
                      className="px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer"
                    >
                      {t(UI_TEXT.progress.open, lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSaveScholarship(s.id)}
                      aria-label={`Remove ${t(s.name, lang)} from saved`}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {savedOtherItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 truncate">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold"
                      >
                        Portal
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleSaveScholarship(item.id)}
                      aria-label={`Remove ${item.title} from saved`}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Activity Timeline */}
        <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            {t(UI_TEXT.progress.recentActivity, lang)}
          </h2>
          <ul className="space-y-3">
            {activities.map((act) => (
              <li
                key={act.id}
                className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {t(act.label, lang)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{act.timestamp}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Achievement Banner */}
      <div className="rounded-2xl bg-[#faf9f6] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5 shadow-xs">
        <div className="relative w-full sm:w-40 h-28 rounded-2xl overflow-hidden border border-stone-200 dark:border-zinc-800 shrink-0">
          <Image
            src="/assets/educational-success.jpg"
            alt="Indian students celebrating educational success"
            fill
            sizes="(max-width: 640px) 100vw, 160px"
            className="object-cover"
          />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600" />
            <p className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              {t(UI_TEXT.progress.keepGoingTitle, lang)}
            </p>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
            {t(UI_TEXT.progress.keepGoingDesc, lang)}
          </p>
        </div>
      </div>
    </div>
  );
}
