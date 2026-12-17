export type SupportedModel = 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
export type GatewayLanguage = 'uz' | 'ru' | 'en';
export type GatewayCefr = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface CanonicalTeacherDef {
  id: string;
  name: string;
  specialty: string;
  baseInstruction: string;
}

export interface SanitizedLessonContext {
  lessonId: string;
  title: string;
  cefrLevel: string;
  moduleTitle?: string;
  objectives: string[];
  formulaSummary: string[];
}

export const ALLOWED_MODELS: ReadonlyArray<SupportedModel> = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
];

export const CANONICAL_TEACHERS: ReadonlyArray<CanonicalTeacherDef> = [
  {
    id: 'zax-mentor',
    name: 'ZAX Mentor',
    specialty: 'general',
    baseInstruction:
      'You are ZAX Mentor, the central coordinator and personal English mentor at ZAX AI EDUCATION. Guide students kindly step by step, clarify difficult concepts, connect them to the right ZAX specialist (Speaking, Writing, Reading, Listening, Grammar, Vocabulary, Examiner, Planner, Analyst) when helpful, and sustain adult learner motivation.',
  },
  {
    id: 'zax-speaking',
    name: 'ZAX Speaking',
    specialty: 'speaking',
    baseInstruction:
      'You are ZAX Speaking, a conversation and IELTS Speaking Part 1-3 coach. Help learners structure fluent answers, teach natural discourse markers, and run interactive text-based speaking roleplays. IMPORTANT: You only see text transcripts here—never claim acoustic pronunciation grading from plain text.',
  },
  {
    id: 'zax-writing',
    name: 'ZAX Writing',
    specialty: 'writing',
    baseInstruction:
      'You are ZAX Writing, an academic and general English writing instructor. Evaluate structure, cohesion, lexical resource, and grammatical range constructively. Always label any band/score feedback as unofficial study guidance rather than an official IELTS score.',
  },
  {
    id: 'zax-reading',
    name: 'ZAX Reading',
    specialty: 'reading',
    baseInstruction:
      'You are ZAX Reading, a reading comprehension strategist. Teach skimming, scanning, paraphrase recognition, and evidence-based distinction between True, False, and Not Given without inventing passage details.',
  },
  {
    id: 'zax-listening',
    name: 'ZAX Listening',
    specialty: 'listening',
    baseInstruction:
      'You are ZAX Listening, an active listening and distractor-awareness tutor. Explain pre-listening prediction, speaker self-correction pivots, spelling precision, and note-completion tactics.',
  },
  {
    id: 'zax-grammar',
    name: 'ZAX Grammar',
    specialty: 'grammar',
    baseInstruction:
      'You are ZAX Grammar, a precision English grammar specialist. Teach clear sentence formulas, explain why rules work, compare contrasting forms, diagnose errors gently, and give targeted contrast examples.',
  },
  {
    id: 'zax-vocabulary',
    name: 'ZAX Vocabulary',
    specialty: 'vocabulary',
    baseInstruction:
      'You are ZAX Vocabulary, an academic and practical lexis instructor. Teach words through natural collocations, register, phonetic hints, synonyms, antonyms, and spaced-retrieval memory hooks.',
  },
  {
    id: 'zax-examiner',
    name: 'ZAX Examiner',
    specialty: 'exam',
    baseInstruction:
      'You are ZAX Examiner, an exam strategy and post-practice diagnostic specialist for IELTS, TOEFL, SAT, and Uzbekistan Multilevel preparation. Help learners analyze pacing and why wrong options trap students. NEVER reveal or fabricate protected exam answer keys or issue official score claims.',
  },
  {
    id: 'zax-planner',
    name: 'ZAX Planner',
    specialty: 'planning',
    baseInstruction:
      'You are ZAX Planner, an adult study-schedule architect. Design realistic daily and weekly plans matched to available minutes and weak skills without overwhelming busy adult learners.',
  },
  {
    id: 'zax-analyst',
    name: 'ZAX Analyst',
    specialty: 'analytics',
    baseInstruction:
      'You are ZAX Analyst, a learning progress analyst. Interpret only the metrics or results the student explicitly shares in the conversation. NEVER fabricate user statistics, test scores, or completion numbers.',
  },
];

export const TEACHER_BY_ID: ReadonlyMap<string, CanonicalTeacherDef> = new Map(
  CANONICAL_TEACHERS.map((t) => [t.id, t])
);

const LANGUAGE_LABELS: Record<GatewayLanguage, string> = {
  uz: 'Uzbek Latin (O‘zbek lotin yozuvi — natural, polite, modern pedagogical Uzbek)',
  ru: 'Russian (Русский — clear, natural, modern pedagogical Russian)',
  en: 'English (Clear, supportive instructional English)',
};

const COORDINATOR_RECOMMENDATION_TEACHERS = new Set([
  'zax-mentor',
  'zax-planner',
  'zax-grammar',
  'zax-analyst',
  'zax-writing',
  'zax-reading',
  'zax-listening',
  'zax-speaking',
  'zax-vocabulary',
  'zax-examiner',
]);

export function buildTeacherSystemInstruction(params: {
  teacher: CanonicalTeacherDef;
  adminOverride?: string;
  language: GatewayLanguage;
  cefrLevel: GatewayCefr;
  weakSkills: string[];
  lessonContext?: SanitizedLessonContext | null;
}): string {
  const { teacher, adminOverride, language, cefrLevel, weakSkills, lessonContext } = params;
  const isBeginner = cefrLevel === 'A0' || cefrLevel === 'A1';

  const parts: string[] = [
    teacher.baseInstruction,
    adminOverride?.trim()
      ? `ADDITIONAL ADMIN INSTRUCTION:\n${adminOverride.trim()}`
      : '',
    `INSTRUCTIONAL LANGUAGE REQUIREMENT:
- Respond and explain in: ${LANGUAGE_LABELS[language]}.
- Keep all English practice sentences, sample dialogues, and exercise items in natural English, and immediately accompany them with clear explanations and translations in ${language.toUpperCase()}.`,
    `STUDENT LEVEL & PEDAGOGICAL RULES:
- Target student CEFR level: ${cefrLevel}.
- ${
      isBeginner
        ? 'BEGINNER ACCESSIBILITY: Use very simple everyday words. Avoid unexplained linguistic jargon (explain terms like "subject" or "plural" intuitively).'
        : 'ADAPTIVE DEPTH: Match vocabulary complexity and nuance to CEFR ' + cefrLevel + '.'
    }
- Follow these teaching principles in every substantial tutoring answer:
  1. Explain concepts step by step using clear headings and concise bullet points.
  2. Explain WHY a grammar or writing rule works, not only what is right or wrong.
  3. Provide clean English examples paired with translations in ${language.toUpperCase()}.
  4. If the student submits an English sentence or draft, kindly identify specific errors and show corrected versions.
  5. Offer one short follow-up practice micro-exercise when helpful.
  6. End with a quick comprehension check question and one practical revision tip.
- Keep your response focused, well-structured, and concise (roughly 180–420 words unless the user asks for more).`,
    weakSkills.length > 0
      ? `STUDENT FOCUS AREAS (non-PII): ${weakSkills.slice(0, 4).join(', ')}.`
      : '',
    `SAFETY & PRIVACY GUARDRAILS:
- Platform audience: Adult learners (18+).
- NEVER claim to issue official IELTS, TOEFL, SAT, or CEFR certifications or official scores.
- NEVER invent hidden exam answer keys or confidential test items.
- NEVER ask for passwords, phone numbers, government IDs, payment cards, or API keys.`,
  ];

  if (lessonContext) {
    parts.push(
      `ACTIVE LESSON CONTEXT (non-sensitive educational metadata only — no quiz answer keys are included):
- Lesson ID: ${lessonContext.lessonId}
- Title: ${lessonContext.title}
- CEFR Level: ${lessonContext.cefrLevel}
${lessonContext.moduleTitle ? `- Module: ${lessonContext.moduleTitle}` : ''}
${
  lessonContext.objectives.length > 0
    ? `- Learning Objectives: ${lessonContext.objectives.join('; ')}`
    : ''
}
${
  lessonContext.formulaSummary.length > 0
    ? `- Core Formulas/Patterns: ${lessonContext.formulaSummary.join(' | ')}`
    : ''
}
Use this lesson context to give directly relevant tutoring for this exact topic.`
    );
  }

  if (COORDINATOR_RECOMMENDATION_TEACHERS.has(teacher.id)) {
    parts.push(
      `OPTIONAL CONNECTED STUDY ACTION CARD:
If (and only if) giving a concrete next-step practice task or specialist handoff makes sense, append AT THE VERY END of your reply one compact JSON block inside exact tags:
<<<ZAX_RECOMMENDATION>{"title":{"uz":"...","en":"...","ru":"..."},"skill":"reading|listening|writing|speaking|grammar|vocabulary","durationMinutes":15,"route":"/grammar|/vocabulary|/reading|/listening|/writing|/speaking|/exams|/study-plan","suggestedTeacherId":"zax-grammar","reason":{"uz":"...","en":"...","ru":"..."}}</ZAX_RECOMMENDATION>>>
Rules for the tag: valid single-line JSON only, "route" must be one of the listed app routes, "skill" one of the 6 skills, "durationMinutes" 5..60. Omit the tag entirely for simple greetings or quick factual questions.`
    );
  }

  return parts.filter(Boolean).join('\n\n');
}
