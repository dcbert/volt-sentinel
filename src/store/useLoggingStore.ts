import AsyncStorage from '@react-native-async-storage/async-storage';
import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import {
  EMPTY_LIVE_STATS,
  type LiveLoggingStats,
  type LogSessionMetadata,
} from '../config/logging';
import {loggingService} from '../services/LoggingService';

const LOGGING_STORE_KEY = 'voltsentinel-logging-v1';

interface LoggingState {
  hydrated: boolean;
  isLogging: boolean;
  isPaused: boolean;
  currentSession: LogSessionMetadata | null;
  liveStats: LiveLoggingStats;
  pastSessions: LogSessionMetadata[];
  totalStorageBytes: number;
  startSession: () => Promise<void>;
  pauseSession: () => void;
  resumeSession: () => void;
  stopSession: () => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  deleteAllSessions: () => Promise<void>;
  loadPastSessions: () => Promise<void>;
  refreshStorageStats: () => Promise<void>;
  updateLiveStats: (patch: Partial<LiveLoggingStats>) => void;
}

export const useLoggingStore = create<LoggingState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      isLogging: false,
      isPaused: false,
      currentSession: null,
      liveStats: {...EMPTY_LIVE_STATS},
      pastSessions: [],
      totalStorageBytes: 0,

      startSession: async () => {
        const session = await loggingService.startSession();
        set({
          isLogging: true,
          isPaused: false,
          currentSession: session,
          liveStats: {
            framesLogged: 0,
            decodedBatches: 0,
            bytesWritten: 0,
            startTime: Date.now(),
            durationSec: 0,
            framesPerSec: 0,
          },
        });
      },

      pauseSession: () => {
        loggingService.pause();
        set({isPaused: true});
      },

      resumeSession: () => {
        loggingService.resume();
        set({isPaused: false});
      },

      stopSession: async () => {
        const finalized = await loggingService.finalizeSession();
        if (finalized) {
          const pastSessions = [finalized, ...get().pastSessions];
          set({
            isLogging: false,
            isPaused: false,
            currentSession: null,
            liveStats: {...EMPTY_LIVE_STATS},
            pastSessions,
          });
          await get().refreshStorageStats();
        } else {
          set({
            isLogging: false,
            isPaused: false,
            currentSession: null,
            liveStats: {...EMPTY_LIVE_STATS},
          });
        }
      },

      deleteSession: async (sessionId: string) => {
        await loggingService.deleteSessionFiles(sessionId);
        set({
          pastSessions: get().pastSessions.filter(s => s.sessionId !== sessionId),
        });
        await get().refreshStorageStats();
      },

      deleteAllSessions: async () => {
        await loggingService.deleteAllSessions();
        set({pastSessions: [], totalStorageBytes: 0});
      },

      loadPastSessions: async () => {
        const sessions = await loggingService.listAllSessions();
        const incomplete = await loggingService.recoverIncompleteSession();
        set({
          pastSessions: sessions,
          ...(incomplete
            ? {
                isLogging: true,
                isPaused: true,
                currentSession: incomplete,
              }
            : {}),
        });
        await get().refreshStorageStats();
      },

      refreshStorageStats: async () => {
        const totalStorageBytes = await loggingService.getTotalStorageBytes();
        set({totalStorageBytes});
      },

      updateLiveStats: patch =>
        set(state => ({
          liveStats: {...state.liveStats, ...patch},
        })),
    }),
    {
      name: LOGGING_STORE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        pastSessions: state.pastSessions,
      }),
      onRehydrateStorage: () => () => {
        useLoggingStore.setState({hydrated: true});
      },
    },
  ),
);