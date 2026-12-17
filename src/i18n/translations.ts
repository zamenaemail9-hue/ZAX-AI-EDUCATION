import { Language } from '../types';

export interface TranslationDict {
  brand: {
    name: string;
    parent: string;
    slogan: string;
  };
  nav: {
    features: string;
    teachers: string;
    exams: string;
    pricing: string;
    faq: string;
    dashboard: string;
    courses: string;
    labs: string;
    speaking: string;
    writing: string;
    reading: string;
    listening: string;
    grammar: string;
    vocabulary: string;
    studyPlan: string;
    results: string;
    achievements: string;
    admin: string;
    settings: string;
    profile: string;
    notifications: string;
    signIn: string;
    getStarted: string;
    backToLanding: string;
  };
  common: {
    demoNotice: string;
    aiDisabledBanner: string;
    aiDisabledDetail: string;
    unofficialPracticeNotice: string;
    save: string;
    saved: string;
    cancel: string;
    reset: string;
    start: string;
    continue: string;
    submit: string;
    next: string;
    previous: string;
    completed: string;
    comingSoon: string;
    emptyTitle: string;
    loading: string;
    minutes: string;
    words: string;
    xp: string;
    streakDays: string;
    offlineBanner: string;
    installApp: string;
    darkMode: string;
    lightMode: string;
    language: string;
  };
  landing: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    previewTitle: string;
    previewSubtitle: string;
    teachersTitle: string;
    teachersSubtitle: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    pricingTitle: string;
    pricingSubtitle: string;
    freePlanTitle: string;
    freePlanDesc: string;
    premiumPlanTitle: string;
    premiumPlanDesc: string;
    checkoutDisabledNote: string;
    faqTitle: string;
    contactTitle: string;
    contactSubtitle: string;
    privacy: string;
    terms: string;
    contact: string;
  };
  dashboard: {
    welcome: string;
    subtitle: string;
    targetScore: string;
    examCountdown: string;
    dailyGoal: string;
    studyStreak: string;
    totalXp: string;
    lessonsCompleted: string;
    vocabMastery: string;
    todaysTasks: string;
    weeklyActivity: string;
    skillPerformance: string;
    recentExams: string;
    recommendedLessons: string;
    teacherShortcuts: string;
    continueLearning: string;
    noExamsYet: string;
    noTasksYet: string;
    startFirstPractice: string;
  };
  onboarding: {
    title: string;
    subtitle: string;
    stepProfile: string;
    stepGoals: string;
    stepCheck: string;
    adultConfirmLabel: string;
    displayNameLabel: string;
    levelLabel: string;
    targetExamLabel: string;
    targetScoreLabel: string;
    examDateLabel: string;
    dailyMinutesLabel: string;
    weakSkillsLabel: string;
    generatePlanBtn: string;
    placementNote: string;
  };
  aiChat: {
    gatewayStatusDisabled: string;
    gatewayStatusActive: string;
    quotaIndicator: string;
    suggestedPrompts: string;
    systemScope: string;
    inputPlaceholder: string;
    sendBtn: string;
    noFakeResponsesNotice: string;
    tryNonAiInstead: string;
    conversations: string;
    newConversation: string;
    deleteConversation: string;
    editMessage: string;
    saveAndResend: string;
    copyResponse: string;
    copied: string;
    listenTTS: string;
    stopTTS: string;
    stopGeneration: string;
    retryRequest: string;
    askAITeacher: string;
    askLessonTutorTitle: string;
    lessonContextAttached: string;
    applyToPlan: string;
    appliedToPlan: string;
    openRecommendedModule: string;
    askSuggestedSpecialist: string;
    authGateTitle: string;
    authGateSubtitle: string;
    signInGoogle: string;
    redeemInviteCode: string;
    inviteCodePlaceholder: string;
    unlockTesterBtn: string;
    adultConfirmRequired: string;
    publicDisabledNotice: string;
    quotaWarningNote: string;
    streamingReply: string;
    signOutSession: string;
  };
  admin: {
    title: string;
    subtitle: string;
    demoBadge: string;
    overview: string;
    aiControls: string;
    featureFlags: string;
    contentBank: string;
    auditLogs: string;
    killSwitchLabel: string;
    gatewaySwitchLabel: string;
    dailyUserLimitLabel: string;
    dailyGlobalLimitLabel: string;
    cmsTitle: string;
    cmsAuditReady: string;
    cmsAuditBlocked: string;
  };
  lessonUx: {
    explanationLang: string;
    showTranslations: string;
    hideTranslations: string;
    fontSize: string;
    saveLesson: string;
    savedLesson: string;
    markDifficult: string;
    difficultMarked: string;
    resumeStep: string;
    repeatExercises: string;
    inDevelopmentBadge: string;
    objectives: string;
    introduction: string;
    theory: string;
    formulas: string;
    examples: string;
    commonMistakes: string;
    guidedPractice: string;
    independentPractice: string;
    finalAssessment: string;
    summary: string;
    recommendedRevision: string;
    youSelected: string;
    correctAnswer: string;
    whyWrong: string;
    ruleApplied: string;
    whyCorrect: string;
    howToAvoid: string;
    trySimilarQuestion: string;
    importantVocabulary: string;
    syntheticSpeechNote: string;
    speechSpeed: string;
    masteryReview: string;
    masteryPractice: string;
    masteryNext: string;
    prerequisiteNotice: string;
    roadmapTitle: string;
    moduleProgress: string;
    checkAnswer: string;
    buildSentenceHint: string;
    matchPairsHint: string;
    fillBlankPlaceholder: string;
    translatePlaceholder: string;
    scoreDisclaimer: string;
  };
  examsUx: {
    learningMode: string;
    timedMockMode: string;
    englishOnlyActive: string;
    showVocabHints: string;
    hintLabel: string;
  };
  vocabUx: {
    listenAudio: string;
    synonyms: string;
    antonyms: string;
    commonUsage: string;
  };
}

export const translations: Record<Language, TranslationDict> = {
  uz: {
    brand: {
      name: 'ZAX AI EDUCATION',
      parent: 'ZAX AI OFFICE',
      slogan: "Aqlliroq o'rganing. Ko'proq natijaga erishing.",
    },
    nav: {
      features: 'Imkoniyatlar',
      teachers: 'AI Ustozlar',
      exams: 'Imtihonlar',
      pricing: 'Tariflar',
      faq: 'Savollar',
      dashboard: 'Boshqaruv paneli',
      courses: 'Kurslar',
      labs: 'Amaliyot laboratoriyalari',
      speaking: 'Speaking Lab',
      writing: 'Writing Lab',
      reading: 'Reading Lab',
      listening: 'Listening Lab',
      grammar: 'Grammatika',
      vocabulary: "Lug'at",
      studyPlan: "O'quv reja",
      results: 'Natijalar',
      achievements: 'Yutuqlar',
      admin: 'ZAX AI OFFICE',
      settings: 'Sozlamalar',
      profile: 'Profil',
      notifications: 'Bildirishnomalar',
      signIn: 'Kirish',
      getStarted: 'Platformaga kirish',
      backToLanding: 'Bosh sahifa',
    },
    common: {
      demoNotice: "Mahalliy ko'rish rejimi: barcha natijalar va o'quv tarixi brauzeringizdagi localStorage xotirasida saqlanadi.",
      aiDisabledBanner: "Jonli Gemini AI shlyuzi ushbu mahalliy prototipda o'chirilgan",
      aiDisabledDetail: "Xavfsizlik va nol byudjet siyosatiga muvofiq jonli AI javoblari server integratsiyasisiz faollashtirilmagan. Soxta AI javoblari yaratilmaydi — quyidagi interaktiv laboratoriyalar va deterministik mashqlardan foydalanishingiz mumkin.",
      unofficialPracticeNotice: "Eslatma: Ushbu mashq va ballar faqat norasmiy tayyorgarlik bahosi bo'lib, rasmiy IELTS, TOEFL yoki CEFR sertifikati emas.",
      save: 'Saqlash',
      saved: 'Saqlandi',
      cancel: 'Bekor qilish',
      reset: 'Tiklash',
      start: 'Boshlash',
      continue: 'Davom ettirish',
      submit: 'Topshirish',
      next: 'Keyingi',
      previous: 'Oldingi',
      completed: 'Yakunlangan',
      comingSoon: 'Tez kunda',
      emptyTitle: "Hali ma'lumot mavjud emas",
      loading: 'Yuklanmoqda...',
      minutes: 'daqiqa',
      words: "so'z",
      xp: 'XP',
      streakDays: 'kun ketma-ket',
      offlineBanner: "Oflayn rejim — keshlangan o'quv resurslari ishlatilmoqda.",
      installApp: "Ilovani o'rnatish",
      darkMode: 'Tungi rejim',
      lightMode: 'Yorug‘ rejim',
      language: 'Til',
    },
    landing: {
      heroEyebrow: 'ZAX AI OFFICE · Katta yoshlilar uchun zamonaviy ta’lim platformasi',
      heroTitle: "Ingliz tili va IELTS tayyorgarligini tizimli boshqaring.",
      heroSubtitle: "Reading, Listening, Writing va Speaking laboratoriyalari, deterministik lug'at takrorlash tizimi, grammatika banki va 10 ta ixtisoslashtirilgan AI ustoz profillari bir joyda.",
      heroPrimaryCta: "Ish joyini ochish",
      heroSecondaryCta: "Imkoniyatlarni ko'rish",
      previewTitle: "Shaxsiy o'quv ekotizimi",
      previewSubtitle: "Haqiqiy mashq natijalaringiz asosida shakllanadigan o'quv reja, ball tahlili va kunlik vazifalar.",
      teachersTitle: "10 ta ixtisoslashtirilgan AI ustoz profili",
      teachersSubtitle: "Har bir ko'nikma uchun alohida metodika va tizimli ko'rsatmalar asosida tuzilgan ustozlar tarkibi.",
      categoriesTitle: "Ta'lim yo'nalishlari va laboratoriyalar",
      categoriesSubtitle: "Boshlang'ich ingliz tilidan IELTS Academic tayyorgarligigacha bo'lgan modullar.",
      pricingTitle: "Shaffof tarif tuzilmasi",
      pricingSubtitle: "MVP bosqichida barcha asosiy o'quv modullari bepul. To'lov tizimi hali ulanmagan.",
      freePlanTitle: 'Free (Bepul)',
      freePlanDesc: "Asosiy darslar, lug'at kartochkalari, grammatika mashqlari, amaliy imtihonlar va o'quv reja.",
      premiumPlanTitle: 'Premium (Rejalashtirilgan)',
      premiumPlanDesc: "Kengaytirilgan AI limitlari, batafsil yozma tahlil va kelajakdagi ovozli mashg'ulotlar.",
      checkoutDisabledNote: "To'lov qabul qilish va pullik obuna tizimi egasi tomonidan tasdiqlanmaguncha o'chirilgan.",
      faqTitle: "Ko'p beriladigan savollar",
      contactTitle: "Aloqa va qo'llab-quvvatlash",
      contactSubtitle: "ZAX AI OFFICE jamoasi bilan bog'lanish yoki demo fikr qoldirish.",
      privacy: 'Maxfiylik siyosati',
      terms: 'Foydalanish shartlari',
      contact: 'Aloqa',
    },
    dashboard: {
      welcome: 'Xush kelibsiz',
      subtitle: "Bugungi o'quv maqsadlaringiz va shaxsiy ko'rsatkichlaringiz.",
      targetScore: 'Maqsad ball',
      examCountdown: 'Imtihongacha qolgan vaqt',
      dailyGoal: 'Kunlik maqsad',
      studyStreak: 'O‘quv seriyasi',
      totalXp: 'Jami XP',
      lessonsCompleted: 'Yakunlangan darslar',
      vocabMastery: "O'zlashtirilgan so'zlar",
      todaysTasks: 'Bugungi vazifalar',
      weeklyActivity: 'Haftalik faollik',
      skillPerformance: "Ko'nikmalar kesimi",
      recentExams: "So'nggi imtihon natijalari",
      recommendedLessons: 'Tavsiya etilgan darslar',
      teacherShortcuts: 'AI ustozlar bo‘limi',
      continueLearning: "O'qishni davom ettirish",
      noExamsYet: "Hali amaliy imtihon topshirilmagan. Birinchi qisqa testni boshlang.",
      noTasksYet: "Bugun uchun rejalashtirilgan vazifa yo'q. O'quv rejadan yangi vazifa qo'shing.",
      startFirstPractice: 'Birinchi mashqni boshlash',
    },
    onboarding: {
      title: "Shaxsiy o'quv profilini sozlash",
      subtitle: "Maqsadlaringizga mos boshlang'ich o'quv rejasini yaratish uchun bir necha savolga javob bering.",
      stepProfile: 'Profil va til',
      stepGoals: 'Imtihon va vaqt',
      stepCheck: "Qisqa ko'nikma tekshiruvi",
      adultConfirmLabel: "Men 18 yoshdan katta ekanligimni va bu katta yoshlilar uchun MVP ekanligini tasdiqlayman",
      displayNameLabel: "Ism yoki taxallus",
      levelLabel: "Hozirgi ingliz tili darajangiz",
      targetExamLabel: 'Maqsadli imtihon',
      targetScoreLabel: 'Maqsad ball',
      examDateLabel: 'Rejalashtirilgan imtihon sanasi',
      dailyMinutesLabel: 'Kunlik ajratiladigan vaqt (daqiqa)',
      weakSkillsLabel: "Kuchaytirish kerak bo'lgan ko'nikmalar",
      generatePlanBtn: "Shaxsiy o'quv rejasini yaratish",
      placementNote: "Qisqa diagnostika faqat boshlang'ich yo'nalish tanlash uchun xizmat qiladi va rasmiy CEFR/IELTS darajasini bermaydi.",
    },
    aiChat: {
      gatewayStatusDisabled: "AI Shlyuzi: Cheklangan / Kutish rejimi",
      gatewayStatusActive: "AI Shlyuzi: Faol (Tasdiqlangan tester)",
      quotaIndicator: "Kunlik kvota",
      suggestedPrompts: 'Tavsiya etilgan savollar',
      systemScope: 'Ustoz ixtisosligi va vazifalari',
      inputPlaceholder: "Savolingizni yozing (o'zbek, rus yoki ingliz tilida)...",
      sendBtn: 'Yuborish',
      noFakeResponsesNotice: "Soxta AI javoblari taqiqlangan. Jonli javoblar faqat ruxsat etilgan katta yoshli (18+) testerlar uchun server Gemini shlyuzi orqali beriladi.",
      tryNonAiInstead: "Buning o'rniga amaliy laboratoriyani ochish",
      conversations: 'Suhbatlar tarixi',
      newConversation: 'Yangi suhbat',
      deleteConversation: 'Suhbatni o‘chirish',
      editMessage: 'Tahrirlash',
      saveAndResend: 'Saqlash va qayta yuborish',
      copyResponse: 'Nusxalash',
      copied: 'Nusxalandi',
      listenTTS: 'Ovozli o‘qish',
      stopTTS: 'Ovozni to‘xtatish',
      stopGeneration: 'To‘xtatish',
      retryRequest: 'Qayta urinish',
      askAITeacher: 'AI Ustozdan so‘rash',
      askLessonTutorTitle: 'Dars bo‘yicha AI yordamchi',
      lessonContextAttached: 'Faqat ushbu dars mavzusi va maqsadlari biriktirildi (test javoblari va shaxsiy ma’lumotlarsiz)',
      applyToPlan: 'O‘quv rejaga qo‘shish',
      appliedToPlan: 'O‘quv rejaga qo‘shildi',
      openRecommendedModule: 'Tavsiya etilgan bo‘limni ochish',
      askSuggestedSpecialist: 'Mutaxassis ustozga o‘tish',
      authGateTitle: 'Tasdiqlangan katta yoshli (18+) tester kirishi',
      authGateSubtitle: 'Ommaviy AI kirishi vaqtincha yopiq. Jonli Gemini ustozlaridan foydalanish uchun ruxsat etilgan Google hisobingiz bilan kiring yoki admin bergan tester kodini kiriting.',
      signInGoogle: 'Google orqali kirish',
      redeemInviteCode: 'Yoki tester taklif kodi',
      inviteCodePlaceholder: 'ZAX-XXXX...',
      unlockTesterBtn: 'Tester sessiyasini faollashtirish',
      adultConfirmRequired: 'Men 18 yoshdan katta ekanligimni tasdiqlayman',
      publicDisabledNotice: 'Xavfsizlik va moslik tekshiruvi yakunlanmaguncha ommaviy AI kirishi yopiq.',
      quotaWarningNote: 'Diqqat: kunlik limitlar ilova tomonidan nazorat qilinadi va bepul API kvotalariga kafolat bermaydi.',
      streamingReply: 'Ustoz javob yozmoqda...',
      signOutSession: 'Sessiyadan chiqish',
    },
    admin: {
      title: 'ZAX AI OFFICE — Boshqaruv konsoli',
      subtitle: "Mahalliy demo ma'lumotlari, modul holatlari va AI kvota siyosatini boshqarish paneli.",
      demoBadge: 'MAHALLY DEMO REJIM · Haqiqiy cloud backend ulanmagan',
      overview: 'Umumiy ko‘rinish',
      aiControls: 'AI shlyuzi va kvotalar',
      featureFlags: 'Modul boshqaruvi',
      contentBank: 'Kontent banki',
      auditLogs: 'Amallar jurnali',
      killSwitchLabel: "Favqulodda AI o'chirish tugmasi",
      gatewaySwitchLabel: 'AI shlyuziga ruxsat berish',
      dailyUserLimitLabel: 'Talaba uchun kunlik limit',
      dailyGlobalLimitLabel: 'Platforma bo‘yicha kunlik limit',
      cmsTitle: 'Kontent va Tarjima Audit CMS',
      cmsAuditReady: "Barcha 3 til to'liq",
      cmsAuditBlocked: "Tarjima to'liq emas — nashr bloklangan",
    },
    lessonUx: {
      explanationLang: 'Tushuntirish tili',
      showTranslations: "Tarjimalarni ko'rsatish",
      hideTranslations: 'Tarjimalarni yashirish',
      fontSize: "Shrift o'lchami",
      saveLesson: 'Darsni saqlash',
      savedLesson: 'Saqlangan',
      markDifficult: "Qiyin deb belgilash",
      difficultMarked: 'Takrorlashga belgilangan',
      resumeStep: "Saqlangan joydan davom etish",
      repeatExercises: "Mashqlarni qayta ishlash",
      inDevelopmentBadge: 'Ishlab chiqilmoqda',
      objectives: "O'quv maqsadlari",
      introduction: 'Mavzuga kirish',
      theory: 'Bosqichma-bosqich nazariya',
      formulas: 'Grammatik formulalar va qoidalar',
      examples: 'Kontekstual misollar va tarjimalar',
      commonMistakes: "Keng tarqalgan xatolar va izohlar",
      guidedPractice: "Yo'naltirilgan mashq",
      independentPractice: 'Mustaqil mashq',
      finalAssessment: 'Yakuniy bilim tekshiruvi',
      summary: 'Dars xulosasi',
      recommendedRevision: 'Tavsiya etilgan takrorlash',
      youSelected: 'Siz tanlagan javob',
      correctAnswer: "To'g'ri javob",
      whyWrong: "Nima uchun bu javob noto'g'ri",
      ruleApplied: "Qo'llaniladigan qoida",
      whyCorrect: "Nima uchun to'g'ri javob mos keladi",
      howToAvoid: "Keyingi safar xatodan qochish usuli",
      trySimilarQuestion: "O'xshash mustahkamlash savolini yeching",
      importantVocabulary: "Darsning muhim so'zlari",
      syntheticSpeechNote: "Sintetik brauzer ovozi (Web Speech) — pullik TTS emas, ixtiyoriy o‘quv yordamchisi.",
      speechSpeed: "Tezlik",
      masteryReview: "Natija 60% dan past: Dars nazariyasini qayta o'qing va mashqlarni takrorlang.",
      masteryPractice: "Natija 60–79%: Yaxshi boshlanish! Bilimni mustahkamlash uchun qo'shimcha mashqlarni bajaring.",
      masteryNext: "Natija 80%+: A'lo! Keyingi darsga o'tishingiz tavsiya etiladi.",
      prerequisiteNotice: "Tavsiya etilgan oldingi dars",
      roadmapTitle: "Shaxsiy o'quv yo'l xaritasi",
      moduleProgress: "Modul o'zlashtirilishi",
      checkAnswer: "Javobni tekshirish",
      buildSentenceHint: "So'zlarni to'g'ri tartibda bosing:",
      matchPairsHint: "Chapdagi inglizcha so'zga o'ngdan mos tarjimani tanlang:",
      fillBlankPlaceholder: "Bo'sh joyga mos so'zni yozing...",
      translatePlaceholder: "Inglizcha tarjimasini yozing...",
      scoreDisclaimer: "Ichki ballar faqat shaxsiy yo'nalish uchun bo'lib, rasmiy CEFR yoki IELTS sertifikati emas.",
    },
    examsUx: {
      learningMode: "O'rganish va mashq rejimi",
      timedMockMode: 'Vaqtli Mock imtihon rejimi',
      englishOnlyActive: "Mock imtihon shartlari faol: taymer tugaguncha faqat ingliz tilida va yordamsiz ishlanadi.",
      showVocabHints: "Lug'at yordamini ko'rsatish",
      hintLabel: 'Yordam',
    },
    vocabUx: {
      listenAudio: 'Talaffuzni tinglash',
      synonyms: 'Sinonimlar',
      antonyms: 'Antonimlar',
      commonUsage: "Ko'p uchraydigan birikmalar",
    },
  },
  en: {
    brand: {
      name: 'ZAX AI EDUCATION',
      parent: 'ZAX AI OFFICE',
      slogan: 'Learn smarter. Achieve more.',
    },
    nav: {
      features: 'Features',
      teachers: 'AI Teachers',
      exams: 'Exams',
      pricing: 'Pricing',
      faq: 'FAQ',
      dashboard: 'Dashboard',
      courses: 'Courses',
      labs: 'Practice Labs',
      speaking: 'Speaking Lab',
      writing: 'Writing Lab',
      reading: 'Reading Lab',
      listening: 'Listening Lab',
      grammar: 'Grammar',
      vocabulary: 'Vocabulary',
      studyPlan: 'Study Plan',
      results: 'Results',
      achievements: 'Achievements',
      admin: 'ZAX AI OFFICE',
      settings: 'Settings',
      profile: 'Profile',
      notifications: 'Notifications',
      signIn: 'Sign In',
      getStarted: 'Open Workspace',
      backToLanding: 'Home',
    },
    common: {
      demoNotice: 'Local preview mode: your progress, drafts, and schedules are stored in browser localStorage.',
      aiDisabledBanner: 'Live Gemini AI gateway is disabled in this local preview',
      aiDisabledDetail: 'Per the zero-budget and privacy rules, live AI responses remain disabled without a verified server integration. No fake AI answers are generated — use the interactive labs and deterministic exercises below.',
      unofficialPracticeNotice: 'Notice: Practice scores and estimates are unofficial preparation indicators, not official IELTS, TOEFL, or CEFR certifications.',
      save: 'Save',
      saved: 'Saved',
      cancel: 'Cancel',
      reset: 'Reset',
      start: 'Start',
      continue: 'Continue',
      submit: 'Submit',
      next: 'Next',
      previous: 'Previous',
      completed: 'Completed',
      comingSoon: 'Coming Soon',
      emptyTitle: 'No data recorded yet',
      loading: 'Loading...',
      minutes: 'min',
      words: 'words',
      xp: 'XP',
      streakDays: 'day streak',
      offlineBanner: 'Offline Mode — Cached learning resources are active.',
      installApp: 'Install App',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      language: 'Language',
    },
    landing: {
      heroEyebrow: 'ZAX AI OFFICE · Adult-Only Preparation Platform',
      heroTitle: 'Structured English & IELTS mastery built for measurable progress.',
      heroSubtitle: 'Interactive Reading, Listening, Writing, and Speaking labs, spaced-repetition vocabulary, grammar drills, and 10 specialized AI teacher workspaces in one cohesive platform.',
      heroPrimaryCta: 'Launch Workspace',
      heroSecondaryCta: 'Explore Modules',
      previewTitle: 'Personal Learning Workspace',
      previewSubtitle: 'Study plans, skill breakdowns, and practice history generated directly from your completed exercises.',
      teachersTitle: 'Ten Specialized AI Teacher Profiles',
      teachersSubtitle: 'Purpose-built instructional roles covering every exam skill, planning workflow, and progress review.',
      categoriesTitle: 'Core Modules & Interactive Labs',
      categoriesSubtitle: 'From foundational English lessons to timed IELTS preparation exercises.',
      pricingTitle: 'Transparent Freemium Structure',
      pricingSubtitle: 'Core Phase 1 learning labs are free in this prototype. Payment processing is disabled.',
      freePlanTitle: 'Free',
      freePlanDesc: 'Core lessons, vocabulary flashcards, grammar exercises, short practice exams, and study plans.',
      premiumPlanTitle: 'Premium (Planned)',
      premiumPlanDesc: 'Expanded AI quotas, structured assessment feedback, and future real-time voice tutoring.',
      checkoutDisabledNote: 'Checkout and paid subscriptions remain disabled until an approved payment provider is configured.',
      faqTitle: 'Frequently Asked Questions',
      contactTitle: 'Contact & Support',
      contactSubtitle: 'Reach ZAX AI OFFICE or submit local feedback in preview mode.',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      contact: 'Contact',
    },
    dashboard: {
      welcome: 'Welcome back',
      subtitle: 'Your current study targets, daily tasks, and recorded skill activity.',
      targetScore: 'Target Score',
      examCountdown: 'Exam Countdown',
      dailyGoal: 'Daily Goal',
      studyStreak: 'Study Streak',
      totalXp: 'Total XP',
      lessonsCompleted: 'Lessons Completed',
      vocabMastery: 'Words Mastered',
      todaysTasks: "Today's Study Tasks",
      weeklyActivity: 'Weekly Study Activity',
      skillPerformance: 'Skill Performance',
      recentExams: 'Recent Exam Results',
      recommendedLessons: 'Recommended Lessons',
      teacherShortcuts: 'AI Teacher Profiles',
      continueLearning: 'Continue Learning',
      noExamsYet: 'No practice exams completed yet. Start a short diagnostic exercise.',
      noTasksYet: 'No tasks scheduled for today. Generate or add tasks in Study Plan.',
      startFirstPractice: 'Start First Practice',
    },
    onboarding: {
      title: 'Personalize Your Study Profile',
      subtitle: 'Configure your target examination, schedule, and focus areas to build an initial study plan.',
      stepProfile: 'Profile & Language',
      stepGoals: 'Target & Schedule',
      stepCheck: 'Quick Skill Check',
      adultConfirmLabel: 'I confirm I am 18+ and acknowledge this MVP is for adult learners only',
      displayNameLabel: 'Display name',
      levelLabel: 'Current English level',
      targetExamLabel: 'Target examination',
      targetScoreLabel: 'Target score',
      examDateLabel: 'Planned exam date',
      dailyMinutesLabel: 'Daily study time (minutes)',
      weakSkillsLabel: 'Priority skills to strengthen',
      generatePlanBtn: 'Generate Study Plan',
      placementNote: 'This short check helps prioritize your starting modules and does not certify an official IELTS or CEFR level.',
    },
    aiChat: {
      gatewayStatusDisabled: 'AI Gateway: Restricted / Standby',
      gatewayStatusActive: 'AI Gateway: Active (Approved Tester)',
      quotaIndicator: 'Daily Quota',
      suggestedPrompts: 'Suggested Prompts',
      systemScope: 'Teacher Scope & Responsibilities',
      inputPlaceholder: 'Ask your AI teacher in English, Uzbek, or Russian...',
      sendBtn: 'Send',
      noFakeResponsesNotice: 'Fake AI responses are disabled. Live tutoring routes through the shared server Gemini gateway for approved adult testers (18+).',
      tryNonAiInstead: 'Open corresponding interactive lab',
      conversations: 'Conversations',
      newConversation: 'New Chat',
      deleteConversation: 'Delete Chat',
      editMessage: 'Edit',
      saveAndResend: 'Save & Resend',
      copyResponse: 'Copy',
      copied: 'Copied',
      listenTTS: 'Listen',
      stopTTS: 'Stop Audio',
      stopGeneration: 'Stop',
      retryRequest: 'Retry',
      askAITeacher: 'Ask AI Teacher',
      askLessonTutorTitle: 'Lesson Context AI Tutor',
      lessonContextAttached: 'Lesson topic, level & objectives attached (exam answer keys and PII excluded)',
      applyToPlan: 'Add to Study Plan',
      appliedToPlan: 'Added to Study Plan',
      openRecommendedModule: 'Open Recommended Module',
      askSuggestedSpecialist: 'Ask Specialist Teacher',
      authGateTitle: 'Approved Adult Tester Access (18+)',
      authGateSubtitle: 'Public AI access is disabled during compliance review. Sign in with an allowlisted Google account or enter an admin-issued adult tester code.',
      signInGoogle: 'Sign in with Google',
      redeemInviteCode: 'Or Adult Tester Invite Code',
      inviteCodePlaceholder: 'ZAX-XXXX...',
      unlockTesterBtn: 'Activate Tester Access',
      adultConfirmRequired: 'I confirm I am 18+ years old',
      publicDisabledNotice: 'Public AI access remains closed until compliance checks are complete.',
      quotaWarningNote: 'Note: Daily quotas are app-enforced limits and do not guarantee free external provider quotas.',
      streamingReply: 'Teacher is replying...',
      signOutSession: 'Sign out session',
    },
    admin: {
      title: 'ZAX AI OFFICE — Admin Console',
      subtitle: 'Local demo governance panel for content inventory, feature flags, and AI quota policies.',
      demoBadge: 'LOCAL DEMO MODE · Client-only state',
      overview: 'Overview',
      aiControls: 'AI Gateway & Quotas',
      featureFlags: 'Feature Flags',
      contentBank: 'Content Inventory',
      auditLogs: 'Audit Logs',
      killSwitchLabel: 'Emergency AI Shutdown Switch',
      gatewaySwitchLabel: 'Allow AI Gateway Requests',
      dailyUserLimitLabel: 'Daily Per-User Limit',
      dailyGlobalLimitLabel: 'Daily Global Limit',
      cmsTitle: 'Curriculum & Translation Audit CMS',
      cmsAuditReady: 'All 3 languages complete',
      cmsAuditBlocked: 'Incomplete translations — publish blocked',
    },
    lessonUx: {
      explanationLang: 'Explanation language',
      showTranslations: 'Show translations',
      hideTranslations: 'Hide translations',
      fontSize: 'Text size',
      saveLesson: 'Save lesson',
      savedLesson: 'Saved',
      markDifficult: 'Mark difficult for review',
      difficultMarked: 'Marked for revision',
      resumeStep: 'Resume saved section',
      repeatExercises: 'Repeat exercises',
      inDevelopmentBadge: 'In Development',
      objectives: 'Learning Objectives',
      introduction: 'Introduction',
      theory: 'Step-by-Step Explanation',
      formulas: 'Grammar Formulas & Rules',
      examples: 'Contextual Examples & Translations',
      commonMistakes: 'Common Mistakes & Explanations',
      guidedPractice: 'Guided Practice',
      independentPractice: 'Independent Practice',
      finalAssessment: 'Final Knowledge Assessment',
      summary: 'Lesson Summary',
      recommendedRevision: 'Recommended Revision',
      youSelected: 'You selected',
      correctAnswer: 'Correct answer',
      whyWrong: 'Why your choice is incorrect',
      ruleApplied: 'Rule applied',
      whyCorrect: 'Why the correct answer fits',
      howToAvoid: 'How to avoid this mistake',
      trySimilarQuestion: 'Practice a similar follow-up question',
      importantVocabulary: 'Important Lesson Vocabulary',
      syntheticSpeechNote: 'Synthetic browser speech (Web Speech API) — optional study aid, no paid TTS used.',
      speechSpeed: 'Speed',
      masteryReview: 'Below 60%: Review the lesson explanations and repeat the guided drills.',
      masteryPractice: '60–79%: Good progress! Complete additional practice before advancing.',
      masteryNext: '80% or higher: Strong mastery — recommended to proceed to the next lesson.',
      prerequisiteNotice: 'Recommended prerequisite lesson',
      roadmapTitle: 'Personal Learning Roadmap',
      moduleProgress: 'Module Progress',
      checkAnswer: 'Check Answer',
      buildSentenceHint: 'Tap words in order to build the English sentence:',
      matchPairsHint: 'Match each English item on the left with its meaning on the right:',
      fillBlankPlaceholder: 'Type the missing English word or phrase...',
      translatePlaceholder: 'Write the English translation...',
      scoreDisclaimer: 'Internal mastery scores guide personal study only and are not official CEFR or IELTS results.',
    },
    examsUx: {
      learningMode: 'Learning & Practice Mode',
      timedMockMode: 'Timed Mock Exam Mode',
      englishOnlyActive: 'Mock Exam conditions active: English-only interface with hints hidden until submission.',
      showVocabHints: 'Show vocabulary hints',
      hintLabel: 'Hint',
    },
    vocabUx: {
      listenAudio: 'Listen',
      synonyms: 'Synonyms',
      antonyms: 'Antonyms',
      commonUsage: 'Common collocations & usage',
    },
  },
  ru: {
    brand: {
      name: 'ZAX AI EDUCATION',
      parent: 'ZAX AI OFFICE',
      slogan: 'Учитесь умнее. Достигайте большего.',
    },
    nav: {
      features: 'Возможности',
      teachers: 'ИИ-учителя',
      exams: 'Экзамены',
      pricing: 'Тарифы',
      faq: 'Вопросы',
      dashboard: 'Панель',
      courses: 'Курсы',
      labs: 'Лаборатории',
      speaking: 'Speaking Lab',
      writing: 'Writing Lab',
      reading: 'Reading Lab',
      listening: 'Listening Lab',
      grammar: 'Грамматика',
      vocabulary: 'Словарь',
      studyPlan: 'План учёбы',
      results: 'Результаты',
      achievements: 'Достижения',
      admin: 'ZAX AI OFFICE',
      settings: 'Настройки',
      profile: 'Профиль',
      notifications: 'Уведомления',
      signIn: 'Войти',
      getStarted: 'Открыть платформу',
      backToLanding: 'Главная',
    },
    common: {
      demoNotice: 'Локальный режим просмотра: прогресс, черновики и расписание сохраняются в localStorage вашего браузера.',
      aiDisabledBanner: 'Живой шлюз Gemini AI отключён в этом локальном прототипе',
      aiDisabledDetail: 'Согласно политике нулевого бюджета и приватности, ответы ИИ отключены без серверной интеграции. Фейковые ответы ИИ не генерируются — используйте интерактивные лаборатории и упражнения ниже.',
      unofficialPracticeNotice: 'Примечание: баллы и оценки практики являются неофициальными учебными ориентирами, а не сертификатом IELTS, TOEFL или CEFR.',
      save: 'Сохранить',
      saved: 'Сохранено',
      cancel: 'Отмена',
      reset: 'Сбросить',
      start: 'Начать',
      continue: 'Продолжить',
      submit: 'Отправить',
      next: 'Далее',
      previous: 'Назад',
      completed: 'Завершено',
      comingSoon: 'Скоро',
      emptyTitle: 'Пока нет данных',
      loading: 'Загрузка...',
      minutes: 'мин',
      words: 'слов',
      xp: 'XP',
      streakDays: 'дн. подряд',
      offlineBanner: 'Офлайн-режим — используются кэшированные материалы.',
      installApp: 'Установить приложение',
      darkMode: 'Тёмная тема',
      lightMode: 'Светлая тема',
      language: 'Язык',
    },
    landing: {
      heroEyebrow: 'ZAX AI OFFICE · Платформа для взрослых учащихся',
      heroTitle: 'Системная подготовка к английскому языку и IELTS.',
      heroSubtitle: 'Лаборатории Reading, Listening, Writing и Speaking, интервальное повторение слов, тренажёр грамматики и 10 специализированных профилей ИИ-учителей.',
      heroPrimaryCta: 'Открыть кабинет',
      heroSecondaryCta: 'Изучить модули',
      previewTitle: 'Персональное учебное пространство',
      previewSubtitle: 'Учебный план, аналитика навыков и история попыток формируются на основе ваших реальных упражнений.',
      teachersTitle: '10 специализированных профилей ИИ-учителей',
      teachersSubtitle: 'Чёткое распределение методических ролей по каждому экзаменационному навыку.',
      categoriesTitle: 'Учебные модули и лаборатории',
      categoriesSubtitle: 'От базового английского до тренировочных тестов формата IELTS.',
      pricingTitle: 'Прозрачная модель тарифов',
      pricingSubtitle: 'На этапе MVP базовые модули бесплатны. Платёжная система отключена.',
      freePlanTitle: 'Free (Бесплатно)',
      freePlanDesc: 'Базовые уроки, карточки слов, грамматические тесты, тренировочные экзамены и учебный план.',
      premiumPlanTitle: 'Premium (В планах)',
      premiumPlanDesc: 'Расширенные квоты ИИ, подробный разбор эссе и будущие голосовые сессии.',
      checkoutDisabledNote: 'Оплата и платная подписка отключены до подключения официального платёжного провайдера.',
      faqTitle: 'Частые вопросы',
      contactTitle: 'Контакты и поддержка',
      contactSubtitle: 'Связаться с командой ZAX AI OFFICE или оставить локальный отзыв.',
      privacy: 'Политика конфиденциальности',
      terms: 'Условия использования',
      contact: 'Контакты',
    },
    dashboard: {
      welcome: 'С возвращением',
      subtitle: 'Ваши учебные цели, задачи на сегодня и статистика по навыкам.',
      targetScore: 'Целевой балл',
      examCountdown: 'До экзамена',
      dailyGoal: 'Цель дня',
      studyStreak: 'Серия занятий',
      totalXp: 'Всего XP',
      lessonsCompleted: 'Пройдено уроков',
      vocabMastery: 'Изучено слов',
      todaysTasks: 'Задачи на сегодня',
      weeklyActivity: 'Недельная активность',
      skillPerformance: 'Показатели навыков',
      recentExams: 'Недавние экзамены',
      recommendedLessons: 'Рекомендуемые уроки',
      teacherShortcuts: 'Профили ИИ-учителей',
      continueLearning: 'Продолжить обучение',
      noExamsYet: 'Тренировочные экзамены ещё не пройдены. Запустите первый короткий тест.',
      noTasksYet: 'На сегодня задач нет. Добавьте или сгенерируйте план в разделе «План учёбы».',
      startFirstPractice: 'Начать первую практику',
    },
    onboarding: {
      title: 'Настройка учебного профиля',
      subtitle: 'Укажите целевой экзамен, время на обучение и слабые стороны для создания стартового плана.',
      stepProfile: 'Профиль и язык',
      stepGoals: 'Экзамен и график',
      stepCheck: 'Мини-диагностика',
      adultConfirmLabel: 'Подтверждаю, что мне исполнилось 18 лет, и я использую MVP-версию для взрослых',
      displayNameLabel: 'Имя или псевдоним',
      levelLabel: 'Текущий уровень английского',
      targetExamLabel: 'Целевой экзамен',
      targetScoreLabel: 'Целевой балл',
      examDateLabel: 'Планируемая дата экзамена',
      dailyMinutesLabel: 'Ежедневное время занятий (мин)',
      weakSkillsLabel: 'Навыки для усиления',
      generatePlanBtn: 'Создать учебный план',
      placementNote: 'Короткая проверка помогает подобрать стартовые модули и не является официальной сертификацией IELTS или CEFR.',
    },
    aiChat: {
      gatewayStatusDisabled: 'ИИ-шлюз: Ограниченный режим',
      gatewayStatusActive: 'ИИ-шлюз: Активен (одобренный тестер)',
      quotaIndicator: 'Дневная квота',
      suggestedPrompts: 'Примеры запросов',
      systemScope: 'Зона ответственности учителя',
      inputPlaceholder: 'Задайте вопрос на узбекском, русском или английском...',
      sendBtn: 'Отправить',
      noFakeResponsesNotice: 'Фейковые ответы ИИ запрещены. Живые ответы работают через серверный шлюз Gemini только для одобренных взрослых тестеров (18+).',
      tryNonAiInstead: 'Открыть соответствующую лабораторию',
      conversations: 'История чатов',
      newConversation: 'Новый чат',
      deleteConversation: 'Удалить чат',
      editMessage: 'Изменить',
      saveAndResend: 'Сохранить и отправить',
      copyResponse: 'Копировать',
      copied: 'Скопировано',
      listenTTS: 'Озвучить',
      stopTTS: 'Остановить',
      stopGeneration: 'Стоп',
      retryRequest: 'Повторить',
      askAITeacher: 'Спросить ИИ-учителя',
      askLessonTutorTitle: 'ИИ-помощник по текущему уроку',
      lessonContextAttached: 'Переданы только тема и цели урока (без ключей экзаменов и личных данных)',
      applyToPlan: 'Добавить в план учёбы',
      appliedToPlan: 'Добавлено в план',
      openRecommendedModule: 'Открыть рекомендованный раздел',
      askSuggestedSpecialist: 'Перейти к профильному учителю',
      authGateTitle: 'Доступ для одобренных взрослых тестеров (18+)',
      authGateSubtitle: 'Публичный доступ к ИИ отключён до завершения проверки соответствия. Войдите через одобренный аккаунт Google или введите код тестера.',
      signInGoogle: 'Войти через Google',
      redeemInviteCode: 'Или инвайт-код тестера',
      inviteCodePlaceholder: 'ZAX-XXXX...',
      unlockTesterBtn: 'Активировать доступ',
      adultConfirmRequired: 'Подтверждаю, что мне исполнилось 18 лет',
      publicDisabledNotice: 'Публичный доступ к ИИ отключён до завершения проверки требований.',
      quotaWarningNote: 'Примечание: дневные лимиты контролируются приложением и не гарантируют бесплатные квоты внешнего провайдера.',
      streamingReply: 'Учитель печатает ответ...',
      signOutSession: 'Завершить сессию',
    },
    admin: {
      title: 'ZAX AI OFFICE — Панель администратора',
      subtitle: 'Локальная демо-панель управления контентом, флагами модулей и политикой квот ИИ.',
      demoBadge: 'ЛОКАЛЬНЫЙ ДЕМО-РЕЖИМ · Без облачного бэкенда',
      overview: 'Обзор',
      aiControls: 'ИИ-шлюз и квоты',
      featureFlags: 'Флаги модулей',
      contentBank: 'Банк контента',
      auditLogs: 'Журнал действий',
      killSwitchLabel: 'Аварийное отключение ИИ',
      gatewaySwitchLabel: 'Разрешить запросы к ИИ-шлюзу',
      dailyUserLimitLabel: 'Дневной лимит на студента',
      dailyGlobalLimitLabel: 'Общий дневной лимит',
      cmsTitle: 'CMS контента и аудит переводов',
      cmsAuditReady: 'Все 3 языка заполнены',
      cmsAuditBlocked: 'Перевод неполный — публикация заблокирована',
    },
    lessonUx: {
      explanationLang: 'Язык объяснений',
      showTranslations: 'Показать переводы',
      hideTranslations: 'Скрыть переводы',
      fontSize: 'Размер текста',
      saveLesson: 'Сохранить урок',
      savedLesson: 'В закладках',
      markDifficult: 'Отметить как сложный',
      difficultMarked: 'Отмечено для повторения',
      resumeStep: 'Продолжить с сохранённого шага',
      repeatExercises: 'Пройти упражнения заново',
      inDevelopmentBadge: 'В разработке',
      objectives: 'Цели урока',
      introduction: 'Введение',
      theory: 'Пошаговая теория',
      formulas: 'Грамматические формулы и правила',
      examples: 'Контекстные примеры и переводы',
      commonMistakes: 'Частые ошибки и разбор',
      guidedPractice: 'Практика с подсказками',
      independentPractice: 'Самостоятельная практика',
      finalAssessment: 'Итоговая проверка знаний',
      summary: 'Итоги урока',
      recommendedRevision: 'Рекомендуемое повторение',
      youSelected: 'Вы выбрали',
      correctAnswer: 'Правильный ответ',
      whyWrong: 'Почему выбранный вариант неверен',
      ruleApplied: 'Применимое правило',
      whyCorrect: 'Почему верный вариант правильный',
      howToAvoid: 'Как избежать этой ошибки в будущем',
      trySimilarQuestion: 'Решить похожий вопрос для закрепления',
      importantVocabulary: 'Ключевая лексика урока',
      syntheticSpeechNote: 'Синтетическая речь браузера (Web Speech API) — учебный помощник без платных сервисов.',
      speechSpeed: 'Скорость',
      masteryReview: 'Ниже 60%: Повторите теорию урока и выполните упражнения ещё раз.',
      masteryPractice: '60–79%: Хороший результат! Закрепите тему дополнительной практикой.',
      masteryNext: '80% и выше: Отлично! Рекомендуем перейти к следующему уроку.',
      prerequisiteNotice: 'Рекомендуемый предыдущий урок',
      roadmapTitle: 'Персональная дорожная карта обучения',
      moduleProgress: 'Прогресс модуля',
      checkAnswer: 'Проверить ответ',
      buildSentenceHint: 'Нажимайте слова по порядку, чтобы собрать предложение:',
      matchPairsHint: 'Сопоставьте английское слово слева со значением справа:',
      fillBlankPlaceholder: 'Введите пропущенное слово или фразу...',
      translatePlaceholder: 'Напишите перевод на английском...',
      scoreDisclaimer: 'Внутренние баллы служат только для ориентира и не являются официальным сертификатом CEFR или IELTS.',
    },
    examsUx: {
      learningMode: 'Учебный режим',
      timedMockMode: 'Пробный экзамен на время',
      englishOnlyActive: 'Условия пробного экзамена: интерфейс и задания строго на английском без подсказок до завершения.',
      showVocabHints: 'Показывать подсказки по словам',
      hintLabel: 'Подсказка',
    },
    vocabUx: {
      listenAudio: 'Произношение',
      synonyms: 'Синонимы',
      antonyms: 'Антонимы',
      commonUsage: 'Типичные сочетания',
    },
  },
};
