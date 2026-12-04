import { describe, it } from "node:test";
import assert from "node:assert/strict";

import type { StudentProfile } from "../src/types";
import { UI_TEXT } from "../src/lib/i18n";
import {
  buildMatchedScholarshipsList,
  buildOfficialScholarshipsList,
  generateAssistantReply,
  getNextMissingQuestion,
  getSpeechRecognitionConstructor,
  isAffirmativeReply,
  isNegativeReply,
  isSpeechSynthesisSupported,
  prepareTextForSpeech,
  selectVoiceForLang,
  splitIntoSpeechChunks,
} from "../src/lib/voiceEngine";

const emptyProfile: StudentProfile = {
  name: "",
  course: "",
  branch: "",
  year: "",
  institutionType: "",
  annualIncome: "",
  state: "",
  category: "",
  firstGen: true,
  skills: "",
};

const completeWbProfile: StudentProfile = {
  name: "Riya",
  course: "B.Tech",
  branch: "ECE",
  year: "2nd Year",
  institutionType: "Government",
  annualIncome: "Below ₹2.5 Lakh",
  state: "West Bengal",
  category: "General",
  firstGen: true,
  skills: "Verilog, Python",
};

describe("Voice Assistant Engine & Multilingual NLU Suite", () => {
  it("1. Browser speech capability helpers safely return false/null in Node environment", () => {
    assert.equal(getSpeechRecognitionConstructor(), null);
    assert.equal(isSpeechSynthesisSupported(), false);
  });

  it("2. Normalizes text for natural TTS and chunks long messages at sentence boundaries", () => {
    const clean = prepareTextForSpeech(
      "B.Tech • ₹2.5L limit → check https://scholarships.gov.in/ now.",
      "en"
    );
    assert.equal(clean, "B Tech , rupees 2.5 lakh limit check now.");

    const bnClean = prepareTextForSpeech("B.Tech • ₹2.5L সীমা", "bn");
    assert.equal(bnClean, "B Tech , টাকা 2.5 লক্ষ সীমা");

    const longText =
      "First sentence explains eligibility cleanly. Second sentence reminds you about NPCI DBT bank seeding! Third sentence confirms zero fee on government portals? Fourth sentence wraps up your complete application checklist.";
    const chunks = splitIntoSpeechChunks(longText, 90);
    assert.ok(chunks.length >= 2);
    assert.ok(chunks.every((c) => c.length <= 90));
    assert.equal(chunks.join(" "), longText);
  });

  it("3. Selects regional local voice over fallback voice accurately", () => {
    const fakeVoices = [
      { lang: "en-US", localService: true, name: "US" },
      { lang: "hi-IN", localService: false, name: "Hindi Cloud" },
      { lang: "hi-IN", localService: true, name: "Hindi Local" },
      { lang: "bn-IN", localService: true, name: "Bengali Local" },
    ] as unknown as SpeechSynthesisVoice[];

    assert.equal(selectVoiceForLang(fakeVoices, "hi")?.name, "Hindi Local");
    assert.equal(selectVoiceForLang(fakeVoices, "bn")?.name, "Bengali Local");
    assert.equal(selectVoiceForLang(fakeVoices, "en")?.name, "US");
    assert.equal(
      selectVoiceForLang(
        [{ lang: "fr-FR", localService: true, name: "French" }] as unknown as SpeechSynthesisVoice[],
        "en"
      ),
      undefined
    );
  });

  it("4. Extracts profile fields (including branch, category & expanded states) across EN/HI/BN/Hinglish", () => {
    const enRes = generateAssistantReply(
      "I am a 3rd year B.E. ECE student from OBC category in a Government college, Gujarat, 2 lakh income",
      emptyProfile,
      "en"
    );
    assert.equal(enRes.detectedUpdates.course, "B.E.");
    assert.equal(enRes.detectedUpdates.branch, "ECE");
    assert.equal(enRes.detectedUpdates.category, "OBC");
    assert.equal(enRes.detectedUpdates.year, "3rd Year");
    assert.equal(enRes.detectedUpdates.institutionType, "Government");
    assert.equal(enRes.detectedUpdates.annualIncome, "Below ₹2.5 Lakh");
    assert.equal(enRes.detectedUpdates.state, "Gujarat");
    assert.equal(enRes.reply.confirmation?.confirmed, false);

    const hinglishRes = generateAssistantReply(
      "main teesra year BTech sarkari college se hu",
      emptyProfile,
      "hi"
    );
    assert.equal(hinglishRes.detectedUpdates.course, "B.Tech");
    assert.equal(hinglishRes.detectedUpdates.year, "3rd Year");
    assert.equal(hinglishRes.detectedUpdates.institutionType, "Government");

    const banglishRes = generateAssistantReply(
      "ami 2nd year B.Tech student sorkari college kolkata, আয় ২ লক্ষ",
      emptyProfile,
      "bn"
    );
    assert.equal(banglishRes.detectedUpdates.course, "B.Tech");
    assert.equal(banglishRes.detectedUpdates.year, "2nd Year");
    assert.equal(banglishRes.detectedUpdates.institutionType, "Government");
    assert.equal(banglishRes.detectedUpdates.state, "West Bengal");
    assert.equal(banglishRes.detectedUpdates.annualIncome, "Below ₹2.5 Lakh");
  });

  it("5. Resolves contextual numeric shorthand when answering expectedField prompts", () => {
    const yearReply = generateAssistantReply("3", emptyProfile, "en", false, {
      expectedField: "year",
    });
    assert.equal(yearReply.detectedUpdates.year, "3rd Year");

    const lowIncomeReply = generateAssistantReply("2", emptyProfile, "en", false, {
      expectedField: "annualIncome",
    });
    assert.equal(lowIncomeReply.detectedUpdates.annualIncome, "Below ₹2.5 Lakh");

    const midIncomeReply = generateAssistantReply("6", emptyProfile, "en", false, {
      expectedField: "annualIncome",
    });
    assert.equal(midIncomeReply.detectedUpdates.annualIncome, "₹5 Lakh – ₹8 Lakh");

    const highIncomeReply = generateAssistantReply("10", emptyProfile, "en", false, {
      expectedField: "annualIncome",
    });
    assert.equal(highIncomeReply.detectedUpdates.annualIncome, "Above ₹8 Lakh");

    const nextQ = getNextMissingQuestion(emptyProfile, "en");
    assert.equal(nextQ?.field, "course");
    const promptMsg = generateAssistantReply("hello", emptyProfile, "en");
    assert.equal(promptMsg.reply.expectedField, "course");
  });

  it("6. Handles voice language switch, navigation commands, and Rejection Shield FAQ intents", () => {
    const switchHi = generateAssistantReply("Please switch to Hindi", completeWbProfile, "en");
    assert.deepEqual(switchHi.command, { type: "set_lang", lang: "hi" });
    assert.equal(switchHi.reply.lang, "hi");

    const switchBn = generateAssistantReply("বাংলায় বলো", completeWbProfile, "en");
    assert.deepEqual(switchBn.command, { type: "set_lang", lang: "bn" });
    assert.equal(switchBn.reply.lang, "bn");

    const navProgress = generateAssistantReply("open progress", completeWbProfile, "en");
    assert.deepEqual(navProgress.command, { type: "navigate", href: "/progress" });
    assert.equal(navProgress.reply.actions?.[0]?.href, "/progress");

    const rejection = generateAssistantReply(
      "how do I avoid rejection and NPCI DBT issues?",
      completeWbProfile,
      "en"
    );
    assert.ok(rejection.reply.text.includes("NPCI-DBT"));
    assert.equal(rejection.reply.actions?.[0]?.href, "/documents");
  });

  it("7. Enforces Guest (DEMO) vs Signed-In (OFFICIAL) separation across queries and profile fallback", () => {
    const guestQuery = generateAssistantReply("find scholarships", completeWbProfile, "en", false);
    assert.ok(guestQuery.reply.matchedScholarships?.every((s) => s.badge === "DEMO"));

    const signedInQuery = generateAssistantReply(
      "find West Bengal scholarships",
      completeWbProfile,
      "en",
      true
    );
    assert.ok((signedInQuery.reply.matchedScholarships?.length ?? 0) > 0);
    assert.ok(signedInQuery.reply.matchedScholarships?.every((s) => s.badge !== "DEMO"));
    assert.ok(signedInQuery.reply.matchedScholarships?.some((s) => s.id.startsWith("wb-")));

    const guestFallback = generateAssistantReply("hello", completeWbProfile, "en", false);
    assert.ok(guestFallback.reply.matchedScholarships?.every((s) => s.badge === "DEMO"));

    const signedInFallback = generateAssistantReply("hello", completeWbProfile, "en", true);
    assert.ok((signedInFallback.reply.matchedScholarships?.length ?? 0) > 0);
    assert.ok(signedInFallback.reply.matchedScholarships?.every((s) => s.badge !== "DEMO"));

    assert.ok(buildOfficialScholarshipsList(completeWbProfile, "en").length > 0);
    assert.ok(buildMatchedScholarshipsList(completeWbProfile, "en").length > 0);
  });

  it("8. Supports multilingual & punctuated affirmative/negative confirmations and complete UI_TEXT.voice parity", () => {
    assert.equal(isAffirmativeReply("Yes, that's right"), true);
    assert.equal(isAffirmativeReply("bilkul"), true);
    assert.equal(isAffirmativeReply("ekdom"), true);
    assert.equal(isAffirmativeReply("हाँ सही है"), true);
    assert.equal(isAffirmativeReply("হ্যাঁ"), true);

    assert.equal(isNegativeReply("No, change it"), true);
    assert.equal(isNegativeReply("nahi"), true);
    assert.equal(isNegativeReply("नहीं"), true);
    assert.equal(isNegativeReply("না"), true);
    assert.equal(isNegativeReply("hello"), false);

    for (const [key, entry] of Object.entries(UI_TEXT.voice)) {
      assert.ok(entry.en.trim().length > 0, `Missing en for voice.${key}`);
      assert.ok(entry.hi.trim().length > 0, `Missing hi for voice.${key}`);
      assert.ok(entry.bn.trim().length > 0, `Missing bn for voice.${key}`);
    }
  });
});
