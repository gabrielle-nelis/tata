import { create } from 'zustand';
import {
  Habit,
  Completion,
  RotationState,
  DayState,
  PhaseId,
  PHASES,
} from '../types';
import * as DB from '../db';
import { todayKey } from '../utils/date';

interface AppState {
  // Data
  habits: Habit[];
  completions: Completion[];
  rotationStates: RotationState[];
  dayState: DayState;
  isLoading: boolean;

  // Actions
  loadAll: () => Promise<void>;
  toggleHabit: (habitId: string, phaseId: PhaseId) => Promise<void>;
  advancePhase: () => Promise<void>;
  jumpToPhase: (phaseId: PhaseId) => Promise<void>;
  addHabit: (name: string, phaseId: PhaseId, frequency: 'daily' | 'rotating', rotationDays: number | null) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Pick<Habit, 'name' | 'phase_id' | 'frequency' | 'rotation_days'>>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  reorderHabits: (orderedIds: string[]) => Promise<void>;
}

const DEFAULT_DAY_STATE: DayState = {
  date_key: todayKey(),
  current_phase: 'wake',
  completed_phases: [],
};

export const useAppStore = create<AppState>((set, get) => ({
  habits: [],
  completions: [],
  rotationStates: [],
  dayState: DEFAULT_DAY_STATE,
  isLoading: true,

  loadAll: async () => {
    const today = todayKey();
    const [habits, completions, rotationStates, dayState] = await Promise.all([
      DB.getAllHabits(),
      DB.getCompletionsForDate(today),
      DB.getAllRotationStates(),
      DB.getDayState(today),
    ]);

    const resolvedDayState = dayState ?? DEFAULT_DAY_STATE;

    // Ensure day_state row exists for today
    if (!dayState) {
      await DB.setDayState(today, 'wake', []);
    }

    set({
      habits,
      completions,
      rotationStates,
      dayState: resolvedDayState,
      isLoading: false,
    });
  },

  toggleHabit: async (habitId, phaseId) => {
    await DB.toggleCompletion(habitId, phaseId);
    const today = todayKey();
    const [completions, rotationStates] = await Promise.all([
      DB.getCompletionsForDate(today),
      DB.getAllRotationStates(),
    ]);
    set({ completions, rotationStates });
  },

  advancePhase: async () => {
    const { dayState } = get();
    const currentIndex = PHASES.findIndex((p) => p.id === dayState.current_phase);
    if (currentIndex >= PHASES.length - 1) return; // Already at last phase

    const newCompleted = [...dayState.completed_phases, dayState.current_phase];
    const nextPhase = PHASES[currentIndex + 1].id;
    const today = todayKey();

    await DB.setDayState(today, nextPhase, newCompleted);
    set({
      dayState: {
        date_key: today,
        current_phase: nextPhase,
        completed_phases: newCompleted,
      },
    });
  },

  jumpToPhase: async (phaseId) => {
    const { dayState } = get();
    const targetIndex = PHASES.findIndex((p) => p.id === phaseId);
    const currentIndex = PHASES.findIndex((p) => p.id === dayState.current_phase);

    // Mark all phases before target as completed
    const newCompleted = PHASES.filter((_, i) => i < targetIndex).map((p) => p.id);
    const today = todayKey();

    // Only allow jumping forward or to current
    if (targetIndex < currentIndex) return;

    await DB.setDayState(today, phaseId, newCompleted);
    set({
      dayState: {
        date_key: today,
        current_phase: phaseId,
        completed_phases: newCompleted,
      },
    });
  },

  addHabit: async (name, phaseId, frequency, rotationDays) => {
    await DB.addHabit(name, phaseId, frequency, rotationDays);
    const habits = await DB.getAllHabits();
    const rotationStates = await DB.getAllRotationStates();
    set({ habits, rotationStates });
  },

  updateHabit: async (id, updates) => {
    await DB.updateHabit(id, updates);
    const habits = await DB.getAllHabits();
    set({ habits });
  },

  deleteHabit: async (id) => {
    await DB.deleteHabit(id);
    const habits = await DB.getAllHabits();
    set({ habits });
  },

  reorderHabits: async (orderedIds) => {
    await DB.reorderHabits(orderedIds);
    const habits = await DB.getAllHabits();
    set({ habits });
  },
}));
