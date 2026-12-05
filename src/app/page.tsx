"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Mic,
  ArrowRight,
  CheckCircle2,
  Circle,
  Lightbulb,
  Landmark,
  FileText,
  BadgeCheck,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Radio,
  Bookmark,
  Layers,
  AudioLines,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SCHOLARSHIPS, evaluateEligibility } from "@/lib/scholarships";
import { NATIONAL_OFFICIAL_SCHOLARSHIPS } from "@/lib/scholarships/providers/national";
import { WEST_BENGAL_SCHOLARSHIPS } from "@/lib/scholarships/providers/westBengal";
import { CORPORATE_SCHOLARSHIPS } from "@/lib/scholarships/providers/corporate";
import { matchNormalizedScholarship } from "@/lib/scholarships/matcher";
import { OFFICIAL_INDIAN_INTERNSHIP_SOURCES } from "@/lib/opportunities/providers/indianOfficialSources";
import { OFFICIAL_INDIAN_JOB_SOURCES } from "@/lib/opportunities/providers/indianOfficialJobs";
import { OFFICIAL_COMPETITION_DIRECTORIES } from "@/lib/opportunities/competitions/providers/officialDirectories";
import { matchCompetition } from "@/lib/opportunities/competitions/matcher";
import { matchOpportunity } from "@/lib/opportunities/matcher";
import {
  getDiversifiedDashboardFeed,
  rankUnifiedOpportunities,
} from "@/lib/opportunities/unified/rank";
import {
  RankedUnifiedOpportunity,
  UnifiedRecommendationsResponse,
} from "@/lib/opportunities/unified/types";
import { Opportunity } from "@/types";
import { t, UI_TEXT } from "@/lib/i18n";
import {
  ActionButton,
  AnimatedProgressBar,
  SPRING_GENTLE,
  SPRING_SNAPPY,
  SurfaceCard,
} from "@/components/ui/Primitives";

export default function HomePage() {
  const {
    lang,
    user,
    profile,
    overallProgress,
    profileCompleteness,
    docProgress,
    savedScholarships,
    toggleSaveScholarship,
    applicationTracking,
    activities,
    setSelectedScholarship,
    sendMessage,
    setIsChatOpen,
    showToast,
  } = useApp();

  const [tipIndex, setTipIndex] = useState(0);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [recommendationsState, setRecommendationsState] = useState<{
    payload: UnifiedRecommendationsResponse | null;
    loading: boolean;
    error: string | null;
  }>({
    payload: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/recommendations")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        const payload = data as UnifiedRecommendationsResponse;
        if (!ok || !payload.ok || !Array.isArray(payload.items)) {
          setRecommendationsState({
            payload: null,
            loading: false,
            error: "Unable to load personalised recommendations right now.",
          });
          return;
        }
        setRecommendationsState({
          payload,
          loading: false,
          error: null,
        });
      })
      .catch(() => {
        if (!active) return;
        setRecommendationsState({
          payload: null,
          loading: false,
          error: "Unable to load personalised recommendations right now.",
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const unifiedFeed = useMemo<{
    items: RankedUnifiedOpportunity[];
    loading: boolean;
    error: string | null;
  }>(() => {
    const { payload, loading, error } = recommendationsState;
    if (loading) return { items: [], loading: true, error: null };
    if (error || !payload) {
      return {
        items: [],
        loading: false,
        error: error || "Unable to load personalised recommendations right now.",
      };
    }
    const scoped = payload.items.filter((i) => (user ? !i.isDemo : i.isDemo));
    const ranked = rankUnifiedOpportunities(scoped, profile, payload.todayIso);
    return {
      items: getDiversifiedDashboardFeed(ranked, 5),
      loading: false,
      error: null,
    };
  }, [recommendationsState, profile, user]);

  const liveInternship = useMemo<{
    opp: Opportunity | null;
    isLive: boolean;
    loading: boolean;
    error: string | null;
    fetchedAt: string | null;
  }>(() => {
    const { payload, loading, error } = recommendationsState;
    if (loading) {
      return { opp: null, isLive: false, loading: true, error: null, fetchedAt: null };
    }
    if (error || !payload) {
      return {
        opp: null,
        isLive: false,
        loading: false,
        error: "Live internship feed temporarily unavailable.",
        fetchedAt: null,
      };
    }
    const liveOnly = payload.items
      .filter((i) => i.category === "internship" && i.dataSourceType === "LIVE API" && i.originalOpportunity)
      .map((i) => i.originalOpportunity as Opportunity);
    const best = liveOnly
      .map((o) => ({ opp: o, match: matchOpportunity(profile, o) }))
      .sort((a, b) => b.match.percentage - a.match.percentage)[0];
    return {
      opp: best?.opp || liveOnly[0] || null,
      isLive: liveOnly.length > 0,
      loading: false,
      error: liveOnly.length === 0 ? "No live remote internships matched." : null,
      fetchedAt: payload.fetchedAt || null,
    };
  }, [recommendationsState, profile]);

  const liveJob = useMemo<{
    opp: Opportunity | null;
    isLive: boolean;
    loading: boolean;
    error: string | null;
  }>(() => {
    const { payload, loading, error } = recommendationsState;
    if (loading) {
      return { opp: null, isLive: false, loading: true, error: null };
    }
    if (error || !payload) {
      return {
        opp: null,
        isLive: false,
        loading: false,
        error: "Live job feed temporarily unavailable.",
      };
    }
    const liveOnly = payload.items
      .filter((i) => i.category === "job" && i.dataSourceType === "LIVE API" && i.originalOpportunity)
      .map((i) => i.originalOpportunity as Opportunity);
    const best = liveOnly
      .map((o) => ({ opp: o, match: matchOpportunity(profile, o) }))
      .sort((a, b) => b.match.percentage - a.match.percentage)[0];
    return {
      opp: best?.opp || liveOnly[0] || null,
      isLive: liveOnly.length > 0,
      loading: false,
      error: liveOnly.length === 0 ? "No live entry roles matched." : null,
    };
  }, [recommendationsState, profile]);

  const liveComp = useMemo<{
    opp: Opportunity | null;
    isLive: boolean;
    loading: boolean;
    error: string | null;
  }>(() => {
    const { payload, loading, error } = recommendationsState;
    if (loading) {
      return { opp: null, isLive: false, loading: true, error: null };
    }
    if (error || !payload) {
      return {
        opp: null,
        isLive: false,
        loading: false,
        error: "Live competition feed temporarily unavailable.",
      };
    }
    const liveOnly = payload.items
      .filter(
        (i) =>
          (i.category === "hackathon" || i.category === "competition") &&
          i.dataSourceType === "LIVE API" &&
          i.originalOpportunity
      )
      .map((i) => i.originalOpportunity as Opportunity);
    const best = liveOnly
      .map((o) => ({ opp: o, match: matchCompetition(profile, o) }))
      .sort((a, b) => b.match.percentage - a.match.percentage)[0];
    return {
      opp: best?.opp || liveOnly[0] || null,
      isLive: liveOnly.length > 0,
      loading: false,
      error: liveOnly.length === 0 ? "No live hackathons available right now." : null,
    };
  }, [recommendationsState, profile]);

  const topInternshipMatch = liveInternship.opp
    ? matchOpportunity(profile, liveInternship.opp)
    : null;
  const topLiveJobMatch = liveJob.opp ? matchOpportunity(profile, liveJob.opp) : null;

  const topIndianResearch = OFFICIAL_INDIAN_INTERNSHIP_SOURCES.map((o) => ({
    opp: o,
    match: matchOpportunity(profile, o),
  })).sort((a, b) => b.match.percentage - a.match.percentage)[0];

  const officialScholarshipsPool = [
    ...NATIONAL_OFFICIAL_SCHOLARSHIPS,
    ...WEST_BENGAL_SCHOLARSHIPS,
    ...CORPORATE_SCHOLARSHIPS,
  ]
    .map((sch) => ({
      sch,
      match: matchNormalizedScholarship(profile, sch),
    }))
    .filter((x) => x.match.status !== "NOT_ELIGIBLE" && x.match.status !== "CLOSED")
    .sort((a, b) => b.match.percentage - a.match.percentage)
    .slice(0, 3);

  const topOfficialComp = OFFICIAL_COMPETITION_DIRECTORIES.map((o) => ({
    opp: o,
    match: matchCompetition(profile, o),
  })).sort((a, b) => b.match.percentage - a.match.percentage)[0];

  const topAmbassador = OFFICIAL_COMPETITION_DIRECTORIES.filter(
    (o) => o.competitionSubCategory === "student_ambassador"
  )
    .map((o) => ({ opp: o, match: matchCompetition(profile, o) }))
    .sort((a, b) => b.match.percentage - a.match.percentage)[0];

  const topJob = OFFICIAL_INDIAN_JOB_SOURCES.map((o) => ({
    opp: o,
    match: matchOpportunity(profile, o),
  })).sort((a, b) => b.match.percentage - a.match.percentage)[0];

  const trackedCount = Object.keys(applicationTracking).length;

  const recommendedScholarships = [...SCHOLARSHIPS]
    .sort((a, b) => {
      const scoreA = evaluateEligibility(profile, a, lang).score;
      const scoreB = evaluateEligibility(profile, b, lang).score;
      return scoreB - scoreA;
    })
    .slice(0, 3);

  const progressSteps = [
    {
      label: { en: "Profile Created", hi: "प्रोफ़ाइल बनाई गई", bn: "প্রোফাইল তৈরি" },
      done: profileCompleteness >= 50,
    },
    {
      label: { en: "Eligibility Check", hi: "पात्रता जांच", bn: "যোগ্যতা যাচাই" },
      done: profileCompleteness === 100,
    },
    {
      label: { en: "Find Scholarships", hi: "छात्रवृत्ति खोजें", bn: "বৃত্তি খুঁজুন" },
      done: savedScholarships.length > 0,
    },
    {
      label: { en: "Prepare Documents", hi: "दस्तावेज़ तैयार करें", bn: "নথিপত্র প্রস্তুত" },
      done: docProgress >= 50,
    },
    {
      label: { en: "Ready to Apply", hi: "आवेदन के लिए तैयार", bn: "আবেদনের জন্য প্রস্তুত" },
      done: overallProgress >= 90,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Hero Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_GENTLE}
        className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#131316] border border-stone-200/90 dark:border-zinc-800 shadow-[0_2px_8px_rgba(20,20,19,0.04),0_16px_40px_-16px_rgba(20,20,19,0.08)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-6 sm:p-8 lg:p-10"
      >
        <div className="absolute inset-0 bg-paper-grid opacity-55 pointer-events-none" />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-[11px] font-semibold">
              <AudioLines className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              {t(UI_TEXT.hero.badge, lang)}
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-zinc-950 dark:text-zinc-50 tracking-[-0.025em] leading-[1.12]">
              {profile.name && profile.name !== "GUEST"
                ? `Welcome back, ${profile.name.split(" ")[0]}`
                : t(UI_TEXT.hero.title, lang)}
              <span className="block text-teal-700 dark:text-teal-400 mt-1.5">
                {t(UI_TEXT.hero.subtitle, lang)}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
              {t(UI_TEXT.hero.desc, lang)}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ActionButton
                variant="primary"
                onClick={() => setIsChatOpen(true)}
                className="px-5 py-2.5 text-sm"
              >
                <Mic className="w-4 h-4" />
                {t(UI_TEXT.hero.talkBtn, lang)}
              </ActionButton>

              <Link
                href="/scholarships"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-zinc-900 hover:bg-stone-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-stone-200 dark:border-zinc-700 font-semibold text-sm transition focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {t(UI_TEXT.hero.exploreBtn, lang)}
                <ArrowRight className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              </Link>
            </div>

            {/* Interactive Prompt Pill — opens floating assistant & sends query */}
            <motion.button
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() =>
                sendMessage(
                  "I am a third-year B.Tech student. I want to find scholarships I can apply for."
                )
              }
              className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white bg-[#faf9f6] dark:bg-zinc-900 hover:bg-teal-50/70 dark:hover:bg-teal-950/50 border border-stone-200 dark:border-zinc-800 hover:border-teal-300 dark:hover:border-teal-700 rounded-xl px-3.5 py-2 transition cursor-pointer"
            >
              <span className="font-semibold text-teal-800 dark:text-teal-400">
                Quick ask:
              </span>
              <span className="italic text-stone-600 dark:text-zinc-400 truncate max-w-[260px] sm:max-w-md">
                &ldquo;I am a third-year B.Tech student. What scholarships fit me?&rdquo;
              </span>
            </motion.button>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="relative w-full max-w-[300px] aspect-[4/3] rounded-2xl overflow-hidden shadow-md border border-stone-200 dark:border-zinc-700 bg-stone-100 dark:bg-zinc-800">
              <Image
                src="/images/hero-scholar.jpg"
                alt="Indian college student smiling with books"
                fill
                priority
                sizes="300px"
                className="object-cover"
              />
            </div>
            <p className="mt-2.5 text-xs font-medium tracking-wide text-stone-500 dark:text-zinc-400">
              Dream Big • Apply Informed
            </p>
          </div>
        </div>
      </motion.section>

      {/* Progress & Quick Navigation Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard delay={0.04} className="lg:col-span-7 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                Scholarship Readiness
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Track profile details, saved schemes, and verified portal paperwork
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200/80 dark:border-teal-800 text-xs font-bold text-teal-800 dark:text-teal-300 tabular-nums shrink-0">
              {overallProgress}% Complete
            </span>
          </div>

          <AnimatedProgressBar percent={overallProgress} className="mb-4" />

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="rounded-xl bg-stone-50 dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 px-3.5 py-2.5">
              <p className="text-[11px] text-stone-500 dark:text-zinc-400 font-medium">
                Profile Completeness
              </p>
              <p className="text-base font-bold text-zinc-950 dark:text-white tabular-nums mt-0.5">
                {profileCompleteness}%
              </p>
            </div>
            <div className="rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/70 dark:border-teal-800/60 px-3.5 py-2.5">
              <p className="text-[11px] text-teal-800 dark:text-teal-300 font-medium">
                Document Checklist
              </p>
              <p className="text-base font-bold text-teal-900 dark:text-teal-200 tabular-nums mt-0.5">
                {docProgress}%
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <ul className="space-y-2 flex-1">
              {progressSteps.map((step, i) => (
                <li key={i} className="flex items-center gap-2.5 text-xs sm:text-sm">
                  {step.done ? (
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-stone-300 dark:text-zinc-700 shrink-0" />
                  )}
                  <span
                    className={
                      step.done
                        ? "font-semibold text-zinc-900 dark:text-zinc-100"
                        : "text-stone-500 dark:text-zinc-400"
                    }
                  >
                    {t(step.label, lang)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="hidden sm:block relative w-28 h-28 rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-700 shrink-0">
              <Image
                src="/images/scholarship-trophy.jpg"
                alt="Scholarship books and trophy"
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>
          </div>
        </SurfaceCard>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <SurfaceCard delay={0.07} className="p-5 flex-1">
            <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 mb-3 tracking-tight">
              Quick Navigation
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/help"
                className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl bg-stone-50 dark:bg-zinc-900 hover:bg-stone-100 dark:hover:bg-zinc-800 border border-stone-200/80 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-semibold text-center transition"
              >
                <Landmark className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                Official Portals
              </Link>
              <Link
                href="/documents"
                className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl bg-stone-50 dark:bg-zinc-900 hover:bg-stone-100 dark:hover:bg-zinc-800 border border-stone-200/80 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-semibold text-center transition"
              >
                <FileText className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
                Documents
              </Link>
              <Link
                href="/eligibility"
                className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 hover:bg-teal-100/70 dark:hover:bg-teal-950/70 border border-teal-200/80 dark:border-teal-800/60 text-teal-950 dark:text-teal-200 text-xs font-semibold text-center transition"
              >
                <BadgeCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                Eligibility Check
              </Link>
              <Link
                href="/help"
                className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 hover:bg-amber-100/70 dark:hover:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/60 text-amber-950 dark:text-amber-200 text-xs font-semibold text-center transition"
              >
                <HelpCircle className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                Guides &amp; FAQs
              </Link>
            </div>
          </SurfaceCard>

          <SurfaceCard
            delay={0.1}
            className="bg-[#faf9f6] dark:bg-[#131316] p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center shrink-0">
                <Lightbulb className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Rejection Prevention Tip
                </p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={tipIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="text-xs text-stone-600 dark:text-zinc-400 mt-0.5 leading-snug"
                  >
                    {t(UI_TEXT.tips[tipIndex], lang)}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
            <ActionButton
              variant="primary"
              ariaLabel="Next tip"
              onClick={() => setTipIndex((i) => (i + 1) % UI_TEXT.tips.length)}
              className="p-2 shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </ActionButton>
          </SurfaceCard>
        </div>
      </div>

      {/* Recommended Scholarships (Demo) */}
      <SurfaceCard delay={0.12} className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
              Practice Scholarships (Demo)
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Simulated schemes ordered by how well they fit your profile
            </p>
          </div>
          <Link
            href="/scholarships"
            className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
          >
            {t(UI_TEXT.common.viewAll, lang)}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedScholarships.map((s) => {
            const elig = evaluateEligibility(profile, s, lang);
            const isExpanded = expandedCardId === s.id;
            return (
              <motion.article
                key={s.id}
                whileHover={{ y: -3 }}
                transition={SPRING_SNAPPY}
                className="rounded-xl border border-stone-200/90 dark:border-zinc-800 bg-[#faf9f6] dark:bg-zinc-900/70 p-4 flex flex-col justify-between hover:border-teal-600/40 dark:hover:border-teal-500/40 hover:shadow-md transition-[border-color,box-shadow]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      {t(UI_TEXT.common.demoTag, lang)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-zinc-800 text-stone-700 dark:text-zinc-300 border border-stone-200 dark:border-zinc-700">
                      {s.category}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-zinc-950 dark:text-zinc-50 leading-snug">
                    {t(s.name, lang)}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {t(s.summary, lang)}
                  </p>

                  <p className="text-xs font-bold text-teal-700 dark:text-teal-400 mt-2.5 tabular-nums">
                    {t(s.amountLabel, lang)}
                  </p>

                  {isExpanded && (
                    <div className="mt-3 pt-2.5 border-t border-stone-200 dark:border-zinc-800 text-xs text-stone-600 dark:text-zinc-400 space-y-1">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                        Status:{" "}
                        {elig.status === "eligible"
                          ? "Likely Eligible (Demo)"
                          : elig.status === "partial"
                          ? "Complete profile to check"
                          : "Criteria mismatch"}
                      </p>
                      <p>Documents needed: {s.requiredDocuments.length}</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-stone-200/70 dark:border-zinc-800 space-y-1.5">
                  <ActionButton
                    variant="primary"
                    onClick={() => setSelectedScholarship(s)}
                    className="w-full py-2 px-3 text-xs"
                  >
                    {t(UI_TEXT.common.checkEligibility, lang)}
                  </ActionButton>

                  <button
                    type="button"
                    onClick={() => setExpandedCardId(isExpanded ? null : s.id)}
                    className="w-full py-1.5 px-2 rounded-lg text-xs font-medium text-stone-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-zinc-800 inline-flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        Hide Quick Info <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        Quick Info <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </SurfaceCard>

      {/* Official Scholarship Portals */}
      <SurfaceCard delay={0.14} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
              Official Scholarship Directories{" "}
              {profile.state === "West Bengal" ? "(Including West Bengal)" : ""}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Indicative matches from NSP, AICTE, SVMCM, Aikyashree &amp; HDFC Parivartan
            </p>
          </div>
          <Link
            href="/scholarships"
            className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
          >
            Explore Directories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {officialScholarshipsPool.length === 0 ? (
          <p className="text-xs text-stone-600 dark:text-zinc-400">
            No current match found for your filters. Visit{" "}
            <Link href="/scholarships" className="font-semibold text-teal-700 dark:text-teal-400 underline">
              Find Scholarships
            </Link>{" "}
            to browse official NSP, State, and Corporate portals.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {officialScholarshipsPool.map(({ sch, match }) => (
              <motion.div
                key={sch.id}
                whileHover={{ y: -2 }}
                transition={SPRING_SNAPPY}
                className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#faf9f6] dark:bg-zinc-900/70 p-4 flex flex-col justify-between hover:border-teal-500/40 hover:shadow-sm transition-[border-color,box-shadow]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-stone-200 dark:border-zinc-700">
                      {sch.dataSourceType}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                      {match.percentage}% fit
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                    {sch.title}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">{sch.provider}</p>
                </div>
                <Link
                  href="/scholarships"
                  className="mt-3 pt-2.5 border-t border-stone-200/70 dark:border-zinc-800 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
                >
                  Verify Eligibility <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </SurfaceCard>

      {/* Personalised Internships, Research & Jobs */}
      <SurfaceCard delay={0.16} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
              Internships, Research &amp; Early Careers
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
              Saved: {savedScholarships.length} • Tracked Applications: {trackedCount}
            </p>
          </div>
          <Link
            href="/opportunities"
            className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
          >
            Explore Opportunities
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topIndianResearch && (
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#faf9f6] dark:bg-zinc-900/70 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 uppercase">
                    OFFICIAL SOURCE
                  </span>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {topIndianResearch.match.percentage}% fit
                  </span>
                </div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  {topIndianResearch.opp.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                  {topIndianResearch.opp.organisation}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 pt-2.5 border-t border-stone-200/70 dark:border-zinc-800 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                View Indian Programmes <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          )}

          {liveInternship.loading ? (
            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 p-4 animate-pulse space-y-2">
              <div className="h-4 w-32 bg-stone-200 dark:bg-zinc-800 rounded" />
              <div className="h-4 w-3/4 bg-stone-200 dark:bg-zinc-800 rounded" />
              <div className="h-3 w-1/2 bg-stone-100 dark:bg-zinc-800/70 rounded" />
            </div>
          ) : liveInternship.isLive && liveInternship.opp && topInternshipMatch ? (
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/40 dark:bg-teal-950/30 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-100 dark:bg-teal-950 text-teal-900 dark:text-teal-300 uppercase">
                    <Radio className="w-3 h-3" />
                    LIVE • Himalayas
                  </span>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {topInternshipMatch.percentage}% fit
                  </span>
                </div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  {liveInternship.opp.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                  {liveInternship.opp.organisation} • {liveInternship.opp.workMode}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 pt-2.5 border-t border-teal-200/60 dark:border-zinc-800 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                View Live Internships <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          ) : (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30 p-4 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-rose-800 dark:text-rose-300">
                  Live Internships Temporarily Unavailable
                </p>
                <p className="text-[11px] text-rose-700 dark:text-rose-400 mt-1">
                  {liveInternship.error || "Unable to reach Himalayas right now."}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:underline inline-flex items-center gap-1"
              >
                Open Opportunities Page <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {liveJob.loading ? (
            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 p-4 animate-pulse space-y-2">
              <div className="h-4 w-28 bg-stone-200 dark:bg-zinc-800 rounded" />
              <div className="h-4 w-3/4 bg-stone-200 dark:bg-zinc-800 rounded" />
            </div>
          ) : liveJob.isLive && liveJob.opp && topLiveJobMatch ? (
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/40 dark:bg-teal-950/30 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-100 dark:bg-teal-950 text-teal-900 dark:text-teal-300 uppercase">
                    <Radio className="w-3 h-3" />
                    LIVE JOB • {liveJob.opp.sourceName}
                  </span>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {topLiveJobMatch.percentage}% fit
                  </span>
                </div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  {liveJob.opp.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                  {liveJob.opp.organisation} • {liveJob.opp.workMode}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 pt-2.5 border-t border-teal-200/60 dark:border-zinc-800 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                Explore Live Jobs <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          ) : topJob ? (
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#faf9f6] dark:bg-zinc-900/70 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 uppercase">
                    OFFICIAL SOURCE • JOB
                  </span>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {topJob.match.percentage}% fit
                  </span>
                </div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  {topJob.opp.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                  {topJob.opp.organisation} • {topJob.opp.workMode}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 pt-2.5 border-t border-stone-200/70 dark:border-zinc-800 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                Explore Career Portals <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          ) : null}
        </div>
      </SurfaceCard>

      {/* Hackathons & Leadership */}
      <SurfaceCard delay={0.18} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
              Hackathons &amp; Campus Leadership
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Live hackathons (Devpost), Indian innovation challenges &amp; ambassador tracks
            </p>
          </div>
          <Link
            href="/opportunities"
            className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
          >
            All Competitions
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {liveComp.loading ? (
            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 p-4 animate-pulse space-y-2">
              <div className="h-4 w-28 bg-stone-200 dark:bg-zinc-800 rounded" />
              <div className="h-4 w-3/4 bg-stone-200 dark:bg-zinc-800 rounded" />
            </div>
          ) : liveComp.isLive && liveComp.opp ? (
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/40 dark:bg-teal-950/30 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-100 dark:bg-teal-950 text-teal-900 dark:text-teal-300 uppercase">
                    <Radio className="w-3 h-3" />
                    LIVE API • Devpost
                  </span>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {matchCompetition(profile, liveComp.opp).percentage}% fit
                  </span>
                </div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                  {liveComp.opp.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                  {liveComp.opp.eventDatesLabel || liveComp.opp.location}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 pt-2.5 border-t border-teal-200/60 dark:border-zinc-800 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                View Live Hackathons <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          ) : (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30 p-4 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-rose-800 dark:text-rose-300">
                  Live Hackathons Temporarily Unavailable
                </p>
                <p className="text-[11px] text-rose-700 dark:text-rose-400 mt-1">
                  {liveComp.error || "Devpost could not be reached right now."}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:underline inline-flex items-center gap-1"
              >
                Open Competitions <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {topOfficialComp && (
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#faf9f6] dark:bg-zinc-900/70 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 uppercase">
                    OFFICIAL DIRECTORY
                  </span>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {topOfficialComp.match.percentage}% fit
                  </span>
                </div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                  {topOfficialComp.opp.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                  {topOfficialComp.opp.organisation}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 pt-2.5 border-t border-stone-200/70 dark:border-zinc-800 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                Explore Official Portal <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          )}

          {topAmbassador && (
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#faf9f6] dark:bg-zinc-900/70 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 uppercase">
                    STUDENT AMBASSADOR
                  </span>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {topAmbassador.match.percentage}% fit
                  </span>
                </div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                  {topAmbassador.opp.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                  {topAmbassador.opp.organisation}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="mt-3 pt-2.5 border-t border-stone-200/70 dark:border-zinc-800 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                View Ambassador Programmes <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          )}
        </div>
      </SurfaceCard>

      {/* Matched Feed & Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SurfaceCard delay={0.2} className="lg:col-span-8 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-400 mb-1">
                <Layers className="w-3.5 h-3.5" />
                Curated For Your Profile
              </div>
              <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                Your Matched Feed
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Top matches across scholarships, internships, jobs, and leadership tracks
              </p>
            </div>
            <Link
              href="/recommendations"
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-teal-800 dark:hover:bg-teal-400 px-3.5 py-2 text-xs font-semibold text-white dark:text-zinc-950 shrink-0 transition"
            >
              See all recommendations
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {unifiedFeed.loading ? (
            <p className="text-xs text-stone-500 dark:text-zinc-400 py-4">
              Ranking personalised opportunities...
            </p>
          ) : unifiedFeed.error || unifiedFeed.items.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-zinc-400 py-4">
              {unifiedFeed.error || "Open Recommendations to browse all matches."}
            </p>
          ) : (
            <div className="space-y-2.5">
              {unifiedFeed.items.map((item) => {
                const isSaved = savedScholarships.includes(item.id);
                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ x: 2 }}
                    transition={SPRING_SNAPPY}
                    className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#faf9f6] dark:bg-zinc-900/70 hover:border-teal-500/40 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-white dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-800 dark:text-zinc-200">
                          {item.category}
                        </span>
                        <span className="rounded-md bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:text-teal-300 tabular-nums">
                          {item.match.percentage}% fit
                        </span>
                        <span className="rounded-md bg-stone-100 dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 px-2 py-0.5 text-[10px] font-medium text-stone-700 dark:text-zinc-300">
                          {item.dataSourceType}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-stone-600 dark:text-zinc-400 truncate">
                        {item.organisation} • {item.stipendOrReward}
                        {item.deadline ? ` • Deadline: ${item.deadline}` : ""}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-zinc-500">
                        {item.match.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => {
                          toggleSaveScholarship(item.id);
                          showToast(
                            isSaved ? "Removed from saved" : "Saved opportunity",
                            item.title,
                            "info"
                          );
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer transition ${
                          isSaved
                            ? "bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-300 border-teal-300 dark:border-teal-700"
                            : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-stone-200 dark:border-zinc-700 hover:bg-stone-100 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            isSaved
                              ? "fill-teal-700 dark:fill-teal-400 text-teal-700 dark:text-teal-400"
                              : ""
                          }`}
                        />
                        {isSaved ? "Saved" : "Save"}
                      </motion.button>
                      {(item.applicationUrl || item.officialSourceUrl) && (
                        <a
                          href={item.applicationUrl || item.officialSourceUrl || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-teal-800 dark:hover:bg-teal-400 px-3 py-1.5 text-xs font-semibold text-white dark:text-zinc-950 transition"
                        >
                          Portal →
                        </a>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard delay={0.22} className="lg:col-span-4 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
              Recent Activity
            </h2>
            <Link
              href="/progress"
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Progress →
            </Link>
          </div>
          <ul className="space-y-2">
            {activities.slice(0, 5).map((act) => (
              <li key={act.id}>
                <Link
                  href={act.href}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-[#faf9f6] dark:bg-zinc-900/70 hover:bg-stone-100 dark:hover:bg-zinc-800 border border-stone-200/80 dark:border-zinc-800 transition"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {t(act.label, lang)}
                    </p>
                    <p className="text-[11px] text-stone-400 dark:text-zinc-500 tabular-nums">
                      {act.timestamp}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </SurfaceCard>
      </div>
    </div>
  );
}
