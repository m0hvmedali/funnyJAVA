import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useGameStore = create(
  persist(
    (set) => ({
      userName: '',
      userImage: null,
      isStarted: false,
      mentorState: 'idle', // 'idle' | 'thinking' | 'hint' | 'happy'
      currentStep: 'intro', // 'intro' | 'notes' | 'stage1_ghost' | 'stage2_fill' | 'stage3_bugsmash' | 'stage4_boss' | 'outro'
      dialogueIndex: 0,
      masteryProgress: 0,
      monitorStatus: 'offline', // 'offline' | 'error' | 'online'

      // Coddy Gamification & View Mode
      xp: 0,
      streak: 1,
      completedPages: [],
      viewMode: 'map', // 'map' | 'lesson'

      // Persistent Knowledge Vault
      knowledgeVault: [],
      isVaultOpen: false,

      // Typing Juice, Combo & DDA
      combo: 0,
      maxCombo: 0,
      soundEnabled: true,
      ddaMistakes: 0,

      // Level & Page Navigation
      activeLevelId: 1,
      activePageId: 1,

      // Camera & Split Workspace Mode
      workspaceMode: 'wide', // 'wide' | 'desk'
      studioFocusMode: false,
      mapComputerOpen: false,
      laptopZoomed: false,
      hoveredLevelId: null,

      // DevTools State (non-persisted)
      devUnlockAll: false,
      devForceCelebration: false,

      // Level 1, Level 2 & Level 3 Completion Finale Video State
      level1FinaleWatched: false,
      isLevel1FinaleOpen: false,
      level2FinaleWatched: false,
      isLevel2FinaleOpen: false,
      level3FinaleWatched: false,
      isLevel3FinaleOpen: false,
      level4FinaleWatched: false,
      isLevel4FinaleOpen: false,
      level5FinaleWatched: false,
      isLevel5FinaleOpen: false,

      // Rewards & Certificates Gallery State
      isRewardsGalleryOpen: false,
      rewardsGalleryLevelId: 1,
      isLecturesNotesOpen: false,

      // In-Session IDE Attempt & Progressive Hint Tracking (non-persisted)
      ideSessions: {},

      // Side Mentor Speech Bubble State (non-persisted)
      mentorBubble: null,
      mentorHintRequestNonce: 0,

      // Live Avatar Typing & Speaking States
      lastKeystrokeTime: 0,
      mentorTyping: false,
      mentorSpeaking: false,

      setUserName: (userName) => set({ userName }),

      setUserImage: (userImage) =>
        set((state) => {
          if (state.userImage && state.userImage.startsWith('blob:')) {
            URL.revokeObjectURL(state.userImage);
          }
          return { userImage };
        }),

      setIsStarted: (isStarted) => set({ isStarted }),

      setMentorState: (mentorState) => set({ mentorState }),

      setCurrentStep: (currentStep) => set({ currentStep }),

      setDialogueIndex: (dialogueIndex) => set({ dialogueIndex }),

      setMasteryProgress: (masteryProgress) => set({ masteryProgress }),

      setMonitorStatus: (monitorStatus) => set({ monitorStatus }),

      setWorkspaceMode: (workspaceMode) => set({ workspaceMode }),

      toggleStudioFocusMode: () =>
        set((state) => ({ studioFocusMode: !state.studioFocusMode })),

      setViewMode: (viewMode) =>
        set({
          viewMode,
          studioFocusMode: false,
          ...(viewMode === 'map' ? { mapComputerOpen: false } : {}),
        }),

      setActiveLevelId: (activeLevelId) => set({ activeLevelId }),

      setMapComputerOpen: (mapComputerOpen) => set({ mapComputerOpen, laptopZoomed: false }),

      setLaptopZoomed: (laptopZoomed) => set({ laptopZoomed }),

      setHoveredLevelId: (hoveredLevelId) => set({ hoveredLevelId }),

      setVaultOpen: (isVaultOpen) => set({ isVaultOpen }),

      savePageKnowledge: (pageId, pageTitle, items) =>
        set((state) => {
          const existingIds = new Set(state.knowledgeVault.map((k) => k.id));
          const now = new Date().toISOString();
          const newEntries = items
            .filter((item) => !existingIds.has(item.id))
            .map((item) => ({
              ...item,
              pageId,
              pageTitle,
              learnedAt: now,
            }));

          if (newEntries.length === 0) return state;
          return {
            knowledgeVault: [...state.knowledgeVault, ...newEntries],
          };
        }),

      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),

      incrementCombo: () =>
        set((state) => {
          const next = state.combo + 1;
          return {
            combo: next,
            maxCombo: Math.max(state.maxCombo, next),
          };
        }),

      resetCombo: () => set({ combo: 0 }),

      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),

      recordMistake: () => set((state) => ({ ddaMistakes: state.ddaMistakes + 1 })),

      resetMistakes: () => set({ ddaMistakes: 0 }),

      markPageCompleted: (pageId) =>
        set((state) => ({
          completedPages: state.completedPages.includes(pageId)
            ? state.completedPages
            : [...state.completedPages, pageId],
        })),

      triggerUserTyping: () => set({ lastKeystrokeTime: Date.now() }),

      setMentorTyping: (mentorTyping) => set({ mentorTyping }),

      setMentorSpeaking: (mentorSpeaking) => set({ mentorSpeaking }),

      recordIdeAttempt: (exerciseKey, errorType = null) =>
        set((state) => {
          const prev = state.ideSessions[exerciseKey] || {
            attempts: 0,
            consecutiveSameError: 0,
            lastErrorType: null,
            hintLevel: 1,
          };
          const nextAttempts = prev.attempts + 1;
          const isSameError = Boolean(errorType && errorType === prev.lastErrorType);
          const nextConsecutive = isSameError ? prev.consecutiveSameError + 1 : 1;
          const nextHintLevel = Math.min(3, Math.max(1, isSameError ? nextConsecutive : 1));
          return {
            ideSessions: {
              ...state.ideSessions,
              [exerciseKey]: {
                attempts: nextAttempts,
                consecutiveSameError: nextConsecutive,
                lastErrorType: errorType,
                hintLevel: nextHintLevel,
              },
            },
          };
        }),

      setIdeHintLevel: (exerciseKey, hintLevel) =>
        set((state) => {
          const prev = state.ideSessions[exerciseKey] || {
            attempts: 0,
            consecutiveSameError: 0,
            lastErrorType: null,
            hintLevel: 1,
          };
          return {
            ideSessions: {
              ...state.ideSessions,
              [exerciseKey]: {
                ...prev,
                hintLevel: Math.min(3, Math.max(1, hintLevel)),
              },
            },
          };
        }),

      resetIdeSession: (exerciseKey) =>
        set((state) => {
          if (!state.ideSessions[exerciseKey]) return state;
          const next = { ...state.ideSessions };
          delete next[exerciseKey];
          return { ideSessions: next };
        }),

      setMentorBubble: (mentorBubble) => set({ mentorBubble }),

      clearMentorBubble: () => set({ mentorBubble: null }),

      triggerMentorNextHint: () =>
        set((state) => ({ mentorHintRequestNonce: state.mentorHintRequestNonce + 1 })),

      toggleDevUnlockAll: () =>
        set((state) => ({ devUnlockAll: !state.devUnlockAll })),

      setDevForceCelebration: (devForceCelebration) => set({ devForceCelebration }),

      openLevel1Finale: () => set({ isLevel1FinaleOpen: true }),

      closeLevel1Finale: (markWatched = true) =>
        set((state) => ({
          isLevel1FinaleOpen: false,
          level1FinaleWatched: markWatched ? true : state.level1FinaleWatched,
          viewMode: 'map',
          mapComputerOpen: false,
          studioFocusMode: false,
        })),

      openLevel2Finale: () => set({ isLevel2FinaleOpen: true }),

      closeLevel2Finale: (markWatched = true) =>
        set((state) => ({
          isLevel2FinaleOpen: false,
          level2FinaleWatched: markWatched ? true : state.level2FinaleWatched,
          viewMode: 'map',
          mapComputerOpen: false,
          studioFocusMode: false,
        })),

      openLevel3Finale: () => set({ isLevel3FinaleOpen: true }),

      closeLevel3Finale: (markWatched = true) =>
        set((state) => ({
          isLevel3FinaleOpen: false,
          level3FinaleWatched: markWatched ? true : state.level3FinaleWatched,
          viewMode: 'map',
          mapComputerOpen: false,
          studioFocusMode: false,
        })),

      openLevel4Finale: () => set({ isLevel4FinaleOpen: true }),

      closeLevel4Finale: (markWatched = true) =>
        set((state) => ({
          isLevel4FinaleOpen: false,
          level4FinaleWatched: markWatched ? true : state.level4FinaleWatched,
          viewMode: 'map',
          mapComputerOpen: false,
          studioFocusMode: false,
        })),

      openLevel5Finale: () => set({ isLevel5FinaleOpen: true }),

      closeLevel5Finale: (markWatched = true) =>
        set((state) => ({
          isLevel5FinaleOpen: false,
          level5FinaleWatched: markWatched ? true : state.level5FinaleWatched,
          viewMode: 'map',
          mapComputerOpen: false,
          studioFocusMode: false,
        })),

      openRewardsGallery: (levelId) =>
        set((state) => ({
          isRewardsGalleryOpen: true,
          rewardsGalleryLevelId: levelId ?? state.activeLevelId ?? 1,
        })),

      closeRewardsGallery: () => set({ isRewardsGalleryOpen: false }),

      setLecturesNotesOpen: (open) => set({ isLecturesNotesOpen: Boolean(open) }),

      devQuickLogin: () =>
        set({
          userName: 'Judy',
          isStarted: true,
          viewMode: 'lesson',
        }),

      devInjectMockKnowledge: () =>
        set((state) => {
          const now = new Date().toISOString();
          const mockItems = [
            {
              id: 'mock_0_setup',
              pageId: 0,
              pageTitle: 'تمهيد تجريبي',
              codeTag: 'JDK + JVM',
              title: 'مترجم وبيئة جافا',
              summary: 'الـ JDK هو صندوق الأدوات والـ JVM هو المحرك اللي بيشغّل الكود على أي جهاز.',
              learnedAt: now,
            },
            {
              id: 'mock_0_file',
              pageId: 0,
              pageTitle: 'تمهيد تجريبي',
              codeTag: 'File.java',
              title: 'امتداد ملفات جافا',
              summary: 'أي ملف كود جافا لازم ينتهي بامتداد .java ويكون مطابق لاسم الكلاس.',
              learnedAt: now,
            },
            {
              id: 'mock_0_comment',
              pageId: 0,
              pageTitle: 'تمهيد تجريبي',
              codeTag: '// comment',
              title: 'التعليقات التوضيحية',
              summary: 'ملاحظات للمبرمجين بتبدأ بـ // والكمبيوتر بيتجاهلها وقت التشغيل.',
              learnedAt: now,
            },
          ];
          const existingIds = new Set(state.knowledgeVault.map((k) => k.id));
          const toAdd = mockItems.filter((item) => !existingIds.has(item.id));
          if (toAdd.length === 0) return state;
          return {
            knowledgeVault: [...state.knowledgeVault, ...toAdd],
          };
        }),

      devResetAll: () => {
        localStorage.removeItem('funny-java-storage');
        window.location.reload();
      },

      setActivePage: (levelId, pageId) =>
        set({
          viewMode: 'lesson',
          mapComputerOpen: false,
          activeLevelId: levelId,
          activePageId: pageId,
          currentStep: 'intro',
          dialogueIndex: 0,
          monitorStatus: 'offline',
          mentorState: 'idle',
          workspaceMode: 'wide',
          combo: 0,
          ddaMistakes: 0,
          ideSessions: {},
          mentorBubble: null,
          mentorSpeaking: false,
        }),

      resetIntro: () =>
        set({
          currentStep: 'intro',
          dialogueIndex: 0,
          monitorStatus: 'offline',
          mentorState: 'idle',
          workspaceMode: 'wide',
          combo: 0,
          ddaMistakes: 0,
          mentorBubble: null,
          mentorSpeaking: false,
        }),
    }),
    {
      name: 'funny-java-storage',
      partialize: (state) => ({
        userName: state.userName,
        userImage:
          state.userImage && state.userImage.startsWith('data:image')
            ? state.userImage
            : null,
        xp: state.xp,
        streak: state.streak,
        maxCombo: state.maxCombo,
        completedPages: state.completedPages,
        knowledgeVault: state.knowledgeVault,
        soundEnabled: state.soundEnabled,
        level1FinaleWatched: state.level1FinaleWatched,
        level2FinaleWatched: state.level2FinaleWatched,
      }),
    }
  )
);
