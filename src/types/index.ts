export type PhaseId = 'wake' | 'pre_gym' | 'post_gym' | 'getting_ready' | 'rest_of_day';

export type Frequency = 'daily' | 'rotating';

export interface Phase {
  id: PhaseId;
  label: string;
  order: number;
}

export const PHASES: Phase[] = [
  { id: 'wake', label: 'Wake Up', order: 0 },
  { id: 'pre_gym', label: 'Pre-Gym', order: 1 },
  { id: 'post_gym', label: 'Post-Gym', order: 2 },
  { id: 'getting_ready', label: 'Getting Ready', order: 3 },
  { id: 'rest_of_day', label: 'Rest of Day', order: 4 },
];

export interface Habit {
  id: string;
  name: string;
  phase_id: PhaseId;
  frequency: Frequency;
  rotation_days: number | null;
  sort_order: number;
  created_at: string;
  is_active: number; // 1 = active, 0 = soft deleted
}

export interface Completion {
  id: string;
  habit_id: string;
  completed_at: string;
  date_key: string; // YYYY-MM-DD
  phase_id: PhaseId;
}

export interface RotationState {
  habit_id: string;
  last_done_date: string | null; // YYYY-MM-DD
  cycle_position: number;
}

export interface DayState {
  date_key: string; // YYYY-MM-DD
  current_phase: PhaseId;
  completed_phases: PhaseId[]; // stored as JSON in DB
}

export interface DefaultHabit {
  name: string;
  phase_id: PhaseId;
  frequency: Frequency;
  rotation_days: number | null;
}

export const DEFAULT_HABITS: DefaultHabit[] = [
  // Wake
  { name: 'Brush teeth', phase_id: 'wake', frequency: 'daily', rotation_days: null },
  { name: 'Floss', phase_id: 'wake', frequency: 'daily', rotation_days: null },
  // Pre-gym
  { name: 'Coffee', phase_id: 'pre_gym', frequency: 'daily', rotation_days: null },
  { name: 'Fiber supplement', phase_id: 'pre_gym', frequency: 'daily', rotation_days: null },
  // Post-gym
  { name: 'Protein shake', phase_id: 'post_gym', frequency: 'daily', rotation_days: null },
  { name: 'Creatine', phase_id: 'post_gym', frequency: 'daily', rotation_days: null },
  // Getting ready
  { name: 'Shower', phase_id: 'getting_ready', frequency: 'daily', rotation_days: null },
  { name: 'Wash hair', phase_id: 'getting_ready', frequency: 'rotating', rotation_days: 3 },
  { name: 'Shave', phase_id: 'getting_ready', frequency: 'rotating', rotation_days: 3 },
  { name: 'Skincare AM', phase_id: 'getting_ready', frequency: 'daily', rotation_days: null },
  { name: 'Vitamins', phase_id: 'getting_ready', frequency: 'daily', rotation_days: null },
  { name: 'Deodorant', phase_id: 'getting_ready', frequency: 'daily', rotation_days: null },
];
