export type Language = 'uz' | 'en' | 'ru';

export type ThemeMode = 'dark' | 'light';

export type UserRole = 'student' | 'admin' | 'owner';

export type SkillKey = 'reading' | 'listening' | 'writing' | 'speaking' | 'grammar' | 'vocabulary';

export type CEFRLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type LocalizedText = Record<Language, string>;

export type LocalizedList = Record<Language, string[]>;

export type ContentReviewStatus = 'draft' | 'review' | 'approved' | 'published';

export interface TranslationCompleteness {
  uz: boolean;
  en: boolean;
  ru: boolean;
  missingFields: string[];
  isComplete: boolean;
  percent: number;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  preferredLanguage: Language;
  isAdultConfirmed: boolean;
  cefrLevel?: CEFRLevel;
  currentLevel:
    | 'A0 (Absolute Beginner)'
    | 'A1 (Beginner)'
    | 'A2 (Elementary)'
    | 'B1 (Intermediate)'
    | 'B2 (Upper Intermediate)'
    | 'C1 (Advanced)'
    | 'C2 (Proficiency)'
    | 'Beginner (A1-A2)'
    | 'Intermediate (B1-B2)'
    | 'Upper-Intermediate (B2+)'
    | 'Advanced (C1)';
  targetExam: 'IELTS Academic' | 'IELTS General Training' | 'General English' | 'CEFR / Multilevel';
  targetScore: string;
  plannedExamDate: string;
  dailyStudyMinutes: number;
  learningGoals: string[];
  weakSkills: SkillKey[];
  strongSkills: SkillKey[];
  onboardingCompleted: boolean;
  isDemoSession: boolean;
  createdAt: string;
}

export interface LocalizedExample {
  id: string;
  english: string;
  translations: LocalizedText;
  note?: LocalizedText;
}

export interface CommonMistakeItem {
  wrong: string;
  correct: string;
  explanation: LocalizedText;
}

export interface SmartErrorFeedback {
  ruleApplied: LocalizedText;
  whyWrong: LocalizedText;
  whyCorrect: LocalizedText;
  howToAvoid: LocalizedText;
  similarPractice: {
    prompt: LocalizedText;
    englishSentence: string;
    options: string[];
    correctIndex: number;
    explanation: LocalizedText;
  };
}

export interface LessonVocabItem {
  word: string;
  phonetic?: string;
  translation: LocalizedText;
  example: string;
  exampleTranslation: LocalizedText;
}

export type ExerciseInteractionType =
  | 'mcq'
  | 'fill'
  | 'matching'
  | 'sentence_build'
  | 'translation';

export interface LessonExerciseItem {
  id: string;
  stage: 'guided' | 'independent' | 'assessment';
  exerciseType?: ExerciseInteractionType;
  prompt: LocalizedText;
  englishSentence: string;
  options: string[];
  correctIndex: number;
  acceptedAnswers?: string[];
  scrambledWords?: string[];
  matchingPairs?: { left: string; right: LocalizedText | string }[];
  sourceTranslationPrompt?: LocalizedText;
  feedback: SmartErrorFeedback;
}

export interface LessonItem {
  id: string;
  courseId: string;
  moduleNumber?: number;
  lessonNumber?: number;
  prerequisiteLessonId?: string;
  moduleTitle: LocalizedText;
  cefrLevel: CEFRLevel;
  category:
    | 'zero'
    | 'beginner'
    | 'intermediate'
    | 'ielts-academic'
    | 'ielts-general'
    | 'grammar'
    | 'vocabulary';
  durationMinutes: number;
  reviewStatus: ContentReviewStatus;
  title: LocalizedText;
  objectives: LocalizedList;
  introduction: LocalizedText;
  importantVocabulary?: LessonVocabItem[];
  theorySteps: {
    heading: LocalizedText;
    body: LocalizedText;
    simpleBeginnerNote?: LocalizedText;
  }[];
  grammarFormulas: {
    label: LocalizedText;
    formula: string;
    note: LocalizedText;
  }[];
  examples: LocalizedExample[];
  commonMistakes: CommonMistakeItem[];
  guidedPractice: LessonExerciseItem[];
  independentPractice: LessonExerciseItem[];
  finalAssessment: LessonExerciseItem[];
  summary: LocalizedText;
  recommendedRevision: LocalizedText;
  isCustom?: boolean;
}

export interface LessonScoreRecord {
  lessonId: string;
  scorePercent: number;
  correct: number;
  total: number;
  attempts: number;
  recommendation: 'review' | 'practice' | 'next';
  updatedAt: string;
}

export interface CourseModule {
  id: string;
  title: LocalizedText;
  category: LocalizedText;
  level: string;
  cefrRange: string;
  description: LocalizedText;
  status: 'active' | 'in_development';
  lessonCount: number;
  moduleCount?: number;
  routeHint?: string;
  isCustom?: boolean;
}

export interface VocabCard {
  id: string;
  word: string;
  partOfSpeech: string;
  phonetic: string;
  cefr: CEFRLevel;
  definition: LocalizedText;
  example: string;
  exampleTranslations: LocalizedText;
  uzbek: string;
  russian: string;
  commonUsage: LocalizedText;
  synonyms: string[];
  antonyms: string[];
  topic: string;
}

export interface VocabReviewRecord {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string;
  mastery: 'new' | 'learning' | 'review' | 'mastered';
  saved: boolean;
}

export type GrammarTopicName =
  | 'Tenses'
  | 'Articles'
  | 'Prepositions'
  | 'Modal Verbs'
  | 'Conditionals'
  | 'Passive Voice'
  | 'Reported Speech'
  | 'Relative Clauses';

export interface GrammarTopicGuide {
  topic: GrammarTopicName;
  cefr: string;
  title: LocalizedText;
  meaning: LocalizedText;
  whenUsed: LocalizedText;
  whyUsed: LocalizedText;
  positiveStructure: string;
  negativeStructure: string;
  questionStructure: string;
  structureNotes: LocalizedText;
  exceptions: LocalizedText;
  differences: LocalizedText;
  examples: LocalizedExample[];
  mistakes: CommonMistakeItem[];
}

export interface GrammarQuestion {
  id: string;
  topic: GrammarTopicName;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  cefr: CEFRLevel;
  prompt: string;
  localizedInstruction: LocalizedText;
  options: string[];
  correctIndex: number;
  explanation: LocalizedText;
  feedback: SmartErrorFeedback;
}

export interface ReadingQuestion {
  id: string;
  type: 'mcq' | 'tfng' | 'fill';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: LocalizedText;
}

export interface ReadingPassage {
  id: string;
  title: string;
  level: 'B1' | 'B2' | 'C1';
  topic: LocalizedText;
  estimatedMinutes: number;
  instructions: LocalizedText;
  paragraphs: string[];
  glossary: { term: string; definition: LocalizedText }[];
  questions: ReadingQuestion[];
}

export interface ListeningQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface ListeningScript {
  id: string;
  title: string;
  context: LocalizedText;
  instructions: LocalizedText;
  level: 'B1' | 'B2' | 'C1';
  durationLabel: string;
  speakers: { speaker: string; line: string }[];
  questions: ListeningQuestion[];
}

export interface SpeakingTopic {
  id: string;
  part: 'Part 1' | 'Part 2' | 'Part 3';
  category: string;
  title: string;
  prompt: string;
  localizedGuidance: LocalizedText;
  cuePoints?: string[];
  prepSeconds: number;
  speakSeconds: number;
  checklist: LocalizedList;
}

export interface WritingTopic {
  id: string;
  taskType: 'Academic Task 1' | 'General Task 1' | 'Task 2';
  title: string;
  prompt: string;
  localizedGuidance: LocalizedText;
  minWords: number;
  recommendedMinutes: number;
  checklist: LocalizedList;
}

export interface WritingSubmission {
  id: string;
  topicId: string;
  topicTitle: string;
  taskType: string;
  text: string;
  wordCount: number;
  checkedCriteria: string[];
  updatedAt: string;
}

export type ExamQuestionType = 'mcq' | 'tfng' | 'matching' | 'fill' | 'short';

export interface ExamQuestion {
  id: string;
  section: SkillKey;
  type: ExamQuestionType;
  prompt: string;
  passageExcerpt?: string;
  vocabHint?: LocalizedText;
  options?: string[];
  correctAnswer?: string;
  explanation: LocalizedText;
  ruleApplied: LocalizedText;
  howToAvoid: LocalizedText;
}

export interface PracticeExam {
  id: string;
  title: string;
  category: 'IELTS Academic' | 'General English';
  description: LocalizedText;
  learningInstructions: LocalizedText;
  mockExamInstructions: LocalizedText;
  durationMinutes: number;
  isUnofficialShortPractice: true;
  questions: ExamQuestion[];
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  mode: 'practice' | 'timed';
  answers: Record<string, string>;
  flaggedIds: string[];
  objectiveCorrect: number;
  objectiveTotal: number;
  percentageScore: number;
  completedAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  localizedTitle?: LocalizedText;
  skill: SkillKey;
  durationMinutes: number;
  scheduledDate: string;
  completed: boolean;
  route: string;
  source: 'plan' | 'custom';
}

export interface AITeacherProfile {
  id: string;
  name: string;
  roleTitle: LocalizedText;
  specialty: SkillKey | 'general' | 'exam' | 'planning' | 'analytics';
  accentColor: string;
  shortDescription: LocalizedText;
  responsibilities: LocalizedList;
  systemPromptSummary: string;
  adaptiveBehavior: LocalizedText;
  sampleExplanation: {
    level: CEFRLevel;
    topic: string;
    text: LocalizedText;
    exampleEnglish: string;
    exampleTranslation: LocalizedText;
  };
  suggestedQuestions: LocalizedList;
  supportedLanguages: Language[];
  dailyLimit: number;
  fallbackRoute: string;
}

export interface TeacherRecommendation {
  title: LocalizedText;
  skill: SkillKey;
  durationMinutes: number;
  route: string;
  suggestedTeacherId?: string;
  reason: LocalizedText;
  applied?: boolean;
}

export interface LessonAIContextPayload {
  lessonId: string;
  title: string;
  cefrLevel: string;
  moduleTitle?: string;
  objectives: string[];
  formulaSummary: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system-notice';
  text: string;
  createdAt: string;
  status?: 'streaming' | 'done' | 'error';
  modelUsed?: string;
  lessonContextTitle?: string;
  recommendation?: TeacherRecommendation | null;
  errorMessage?: string;
}

export interface AIConversationThread {
  id: string;
  teacherId: string;
  title: string;
  updatedAt: string;
  lessonId?: string;
  messages: ChatMessage[];
}

export interface GatewayAuthSession {
  token: string;
  displayName: string;
  email: string | null;
  authSource: 'firebase' | 'tester-code' | 'admin-passcode';
  isAdmin: boolean;
  isApprovedAdultTester: boolean;
}

export interface GatewayStatusInfo {
  geminiKeyConfigured: boolean;
  emergencyKillSwitch: boolean;
  publicAccessEnabled: boolean;
  authenticated: boolean;
  isAdmin: boolean;
  isApprovedAdultTester: boolean;
  adminPasscodeConfigured?: boolean;
  hasEnvAdminPasscode?: boolean;
  usage: {
    userUsed: number;
    userLimit: number;
    globalUsed: number;
    globalLimit: number;
    burstLimitPerMinute: number;
    maxInputChars: number;
    dateUTC?: string;
  };
  teachers: Record<string, { enabled: boolean; model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite' }>;
}

export interface AchievementDef {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  xpReward: number;
  metricKey: 'lessons' | 'vocab' | 'grammar' | 'exams' | 'writing' | 'speaking' | 'reading' | 'listening' | 'streak' | 'tasks';
  threshold: number;
}

export interface AdminConfig {
  aiGatewayEnabled: boolean;
  emergencyKillSwitch: boolean;
  dailyPerUserQuota: number;
  dailyGlobalQuota: number;
  configuredModelLabel: string;
  adultOnlyGateRequired: boolean;
  featureFlags: {
    speakingLab: boolean;
    writingLab: boolean;
    readingLab: boolean;
    listeningLab: boolean;
    examsEngine: boolean;
    leaderboardOptIn: boolean;
  };
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface WeeklyActivityDay {
  day: string;
  minutes: number;
  xp: number;
}

export interface AppNotification {
  id: string;
  title: string;
  localizedTitle?: LocalizedText;
  message: string;
  localizedMessage?: LocalizedText;
  createdAt: string;
  read: boolean;
}
