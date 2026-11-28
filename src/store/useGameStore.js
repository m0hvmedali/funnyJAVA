import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useGameStore = create(
  persist(
    (set) => ({
      userName: '',
      userImage: null,
      isStarted: false,
      mentorState: 'idle', // 'idle' | 'happy' | 'hint'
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

      // DevTools State (non-persisted)
      devUnlockAll: false,
      devForceCelebration: false,

      // Live Avatar Typing States
      lastKeystrokeTime: 0,
      mentorTyping: false,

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

      setViewMode: (viewMode) => set({ viewMode, studioFocusMode: false }),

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

      toggleDevUnlockAll: () =>
        set((state) => ({ devUnlockAll: !state.devUnlockAll })),

      setDevForceCelebration: (devForceCelebration) => set({ devForceCelebration }),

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
          activeLevelId: levelId,
          activePageId: pageId,
          currentStep: 'intro',
          dialogueIndex: 0,
          monitorStatus: 'offline',
          mentorState: 'idle',
          workspaceMode: 'wide',
          combo: 0,
          ddaMistakes: 0,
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
      }),
    }
  )
);
