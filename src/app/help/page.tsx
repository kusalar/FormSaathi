"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { HelpCircle, Mic, ShieldCheck, ExternalLink, Search, ChevronDown, Users, Scale } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t, UI_TEXT } from "@/lib/i18n";
import { getSpeechRecognitionConstructor, isSpeechSynthesisSupported } from "@/lib/voiceEngine";

const FAQS = [
  {
    q: {
      en: "Are the scholarships shown in FormSaathi real or demonstration data?",
      hi: "क्या FormSaathi में दिखाई गई छात्रवृत्तियाँ वास्तविक हैं या डेमो डेटा?",
      bn: "FormSaathi-তে দেখানো বৃত্তিগুলি কি আসল নাকি ডেমো ডেটা?",
    },
    a: {
      en: "Guest mode uses clearly labelled DEMONSTRATION schemes so anyone can safely practice matching and document checks. Once you sign in, FormSaathi shows verified official portals (like NSP, SVMCM, AICTE) alongside live internship, job, and hackathon feeds. Always check final deadlines directly on official portals.",
      hi: "गेस्ट मोड में अभ्यास के लिए स्पष्ट रूप से चिह्नित डेमो (DEMONSTRATION) योजनाएं दिखती हैं। साइन इन करने के बाद आपको सत्यापित आधिकारिक पोर्टल (जैसे NSP, SVMCM, AICTE) और लाइव इंटर्नशिप/नौकरी फ़ीड दिखते हैं। अंतिम तिथि हमेशा आधिकारिक पोर्टल पर जांचें।",
      bn: "গেস্ট মোডে অনুশীলনের জন্য স্পষ্টভাবে চিহ্নিত ডেমো (DEMONSTRATION) স্কিম দেখানো হয়। সাইন ইন করলে আপনি যাচাইকৃত অফিসিয়াল পোর্টাল (যেমন NSP, SVMCM, AICTE) এবং লাইভ ইন্টার্নশিপ/চাকরির তথ্য দেখতে পাবেন। চূড়ান্ত শেষ তারিখ সর্বদা অফিসিয়াল পোর্টালে যাচাই করুন।",
    },
  },
  {
    q: {
      en: "What if voice recognition does not work in my browser?",
      hi: "यदि मेरे ब्राउज़र में वॉइस रिकग्निशन काम न करे तो क्या करें?",
      bn: "আমার ব্রাউজারে ভয়েস রিকগনিশন কাজ না করলে কী করব?",
    },
    a: {
      en: "Web Speech API works best in Google Chrome or Microsoft Edge. If your browser does not support it or microphone permission is blocked, FormSaathi automatically lets you type your answers instead.",
      hi: "Web Speech API Google Chrome या Microsoft Edge में सबसे अच्छा काम करता है। यदि आपका ब्राउज़र इसका समर्थन नहीं करता या माइक्रोफ़ोन की अनुमति नहीं है, तो आप नीचे टाइप कर सकते हैं।",
      bn: "Web Speech API Google Chrome বা Microsoft Edge-এ সবচেয়ে ভালো কাজ করে। যদি আপনার ব্রাউজারে এটি সমর্থিত না হয়, তবে আপনি সহজেই নিচে টাইপ করে উত্তর দিতে পারবেন।",
    },
  },
  {
    q: {
      en: "Does FormSaathi collect my Aadhaar number or bank details?",
      hi: "क्या FormSaathi मेरा आधार नंबर या बैंक विवरण एकत्र करता है?",
      bn: "FormSaathi কি আমার আধার নম্বর বা ব্যাংক তথ্য সংগ্রহ করে?",
    },
    a: {
      en: "No! FormSaathi never asks for Aadhaar numbers, bank credentials, passwords, or sensitive documents, and never submits applications automatically.",
      hi: "नहीं! FormSaathi कभी भी आधार नंबर, बैंक विवरण, पासवर्ड या संवेदनशील दस्तावेज़ नहीं मांगता और न ही अपने आप फॉर्म जमा करता है।",
      bn: "না! FormSaathi কখনোই আধার নম্বর, ব্যাংক তথ্য, পাসওয়ার্ড বা সংবেদনশীল নথি চায় না এবং নিজে থেকে আবেদন জমা দেয় না।",
    },
  },
];

const emptySubscribe = () => () => {};

export default function HelpPage() {
  const { lang } = useApp();
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const recSupported = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(getSpeechRecognitionConstructor()),
    () => true
  );
  const synthSupported = useSyncExternalStore(
    emptySubscribe,
    () => isSpeechSynthesisSupported(),
    () => true
  );

  const filteredFaqs = FAQS.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t(item.q, lang).toLowerCase().includes(q) ||
      t(item.a, lang).toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50">
          {t(UI_TEXT.nav.help, lang)}
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
          Guides for voice interaction, privacy safety, and official scholarship portals.
        </p>
      </div>

      {/* Guidance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-5 shadow-xs space-y-2">
          <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <Mic className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            Voice Assistant Tips
          </h2>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            Use Chrome or Edge on desktop/Android for best Hindi, Bengali, and English
            speech recognition. Speak clearly after tapping the microphone button, and
            always review the confirmation card before saving details.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                recSupported
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                  : "bg-amber-50 dark:bg-amber-950/40 text-amber-700"
              }`}
            >
              Speech Input: {recSupported ? "Supported" : "Fallback to Text"}
            </span>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                synthSupported
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                  : "bg-amber-50 dark:bg-amber-950/40 text-amber-700"
              }`}
            >
              Spoken Output: {synthSupported ? "Supported" : "Unavailable"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-5 shadow-xs space-y-2">
          <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Official Portals &amp; Safety
          </h2>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            When you are ready to apply for real government scholarships, visit the
            official National Scholarship Portal directly:
          </p>
          <a
            href="https://scholarships.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline pt-1"
          >
            scholarships.gov.in (Official NSP)
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Searchable FAQs */}
      <section className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            Frequently Asked Questions
          </h2>
          <div className="relative w-full sm:w-64">
            <label htmlFor="help-faq-search" className="sr-only">
              Search Frequently Asked Questions
            </label>
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="help-faq-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FAQs..."
              aria-label="Search Frequently Asked Questions"
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 text-xs focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredFaqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className="rounded-2xl bg-[#faf9f6] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <span className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                    {t(faq.q, lang)}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-4 pb-4 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {t(faq.a, lang)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* About Us & Founder LinkedIn */}
      <section className="rounded-2xl bg-[#faf9f6] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">About Us</h2>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
          <strong>FormSaathi</strong> is built to help Indian students discover genuine scholarships, internships, jobs, and competitions in English, Hindi, and Bengali — with plain-language guidance, document readiness checks, and a strict privacy-first approach.
        </p>

        <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#141413] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
              KS
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-zinc-950 dark:text-zinc-50">
                KUSAL SARKAR
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Founder &amp; Creator • FormSaathi
              </p>
            </div>
          </div>

          <a
            href="https://www.linkedin.com/in/kusalsarkar/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A66C2] hover:bg-[#004182] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition shrink-0"
          >
            <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            Connect on LinkedIn
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="pt-2 border-t border-stone-200 dark:border-zinc-800 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-200">
            <Scale className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            Policies &amp; Transparency:
          </span>
          <Link href="/privacy" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
            Terms of Use
          </Link>
        </div>
      </section>
    </div>
  );
}
