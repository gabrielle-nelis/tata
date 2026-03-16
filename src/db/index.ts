import * as SQLite from 'expo-sqlite';
import { Habit, Completion, RotationState, DayState, PhaseId, DEFAULT_HABITS } from '../types';
import { generateId } from '../utils/uuid';
import { todayKey, nowISO, calculateStreak } from '../utils/date';

let db: SQLite.SQLiteDatabase;

export async function initDatabase(): Promise<void> {
  db = await SQLite.openDatabaseAsync('tata.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phase_id TEXT NOT NULL,
      frequency TEXT NOT NULL DEFAULT 'daily',
      rotation_days INTEGER,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS completions (
      id TEXT PRIMARY KEY,
      habit_id TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      date_key TEXT NOT NULL,
      phase_id TEXT NOT NULL,
      FOREIGN KEY (habit_id) REFERENCES habits(id)
    );

    CREATE TABLE IF NOT EXISTS rotation_states (
      habit_id TEXT PRIMARY KEY,
      last_done_date TEXT,
      cycle_position INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (habit_id) REFERENCES habits(id)
    );

    CREATE TABLE IF NOT EXISTS day_state (
      date_key TEXT PRIMARY KEY,
      current_phase TEXT NOT NULL,
      completed_phases TEXT NOT NULL DEFAULT '[]'
    );

    CREATE INDEX IF NOT EXISTS idx_completions_date ON completions(date_key);
    CREATE INDEX IF NOT EXISTS idx_completions_habit ON completions(habit_id);
    CREATE INDEX IF NOT EXISTS idx_habits_phase ON habits(phase_id);
  `);

  // Seed default habits if table is empty
  const count = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM habits');
  if (count && count.cnt === 0) {
    await seedDefaultHabits();
  }
}

async function seedDefaultHabits(): Promise<void> {
  for (let i = 0; i < DEFAULT_HABITS.length; i++) {
    const h = DEFAULT_HABITS[i];
    const id = generateId();
    await db.runAsync(
      `INSERT INTO habits (id, name, phase_id, frequency, rotation_days, sort_order, created_at, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [id, h.name, h.phase_id, h.frequency, h.rotation_days, i, nowISO()],
    );

    if (h.frequency === 'rotating') {
      await db.runAsync(
        `INSERT INTO rotation_states (habit_id, last_done_date, cycle_position) VALUES (?, NULL, 0)`,
        [id],
      );
    }
  }
}

// --- Habit queries ---

export async function getAllHabits(): Promise<Habit[]> {
  return db.getAllAsync<Habit>(
    'SELECT * FROM habits WHERE is_active = 1 ORDER BY sort_order ASC',
  );
}

export async function getHabitsByPhase(phaseId: PhaseId): Promise<Habit[]> {
  return db.getAllAsync<Habit>(
    'SELECT * FROM habits WHERE phase_id = ? AND is_active = 1 ORDER BY sort_order ASC',
    [phaseId],
  );
}

export async function addHabit(
  name: string,
  phaseId: PhaseId,
  frequency: 'daily' | 'rotating',
  rotationDays: number | null,
): Promise<Habit> {
  const id = generateId();
  const maxOrder = await db.getFirstAsync<{ m: number | null }>(
    'SELECT MAX(sort_order) as m FROM habits WHERE phase_id = ? AND is_active = 1',
    [phaseId],
  );
  const sortOrder = (maxOrder?.m ?? -1) + 1;
  const createdAt = nowISO();

  await db.runAsync(
    `INSERT INTO habits (id, name, phase_id, frequency, rotation_days, sort_order, created_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    [id, name, phaseId, frequency, rotationDays, sortOrder, createdAt],
  );

  if (frequency === 'rotating') {
    await db.runAsync(
      `INSERT INTO rotation_states (habit_id, last_done_date, cycle_position) VALUES (?, NULL, 0)`,
      [id],
    );
  }

  return { id, name, phase_id: phaseId, frequency, rotation_days: rotationDays, sort_order: sortOrder, created_at: createdAt, is_active: 1 };
}

export async function updateHabit(
  id: string,
  updates: Partial<Pick<Habit, 'name' | 'phase_id' | 'frequency' | 'rotation_days' | 'sort_order'>>,
): Promise<void> {
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
  if (updates.phase_id !== undefined) { fields.push('phase_id = ?'); values.push(updates.phase_id); }
  if (updates.frequency !== undefined) { fields.push('frequency = ?'); values.push(updates.frequency); }
  if (updates.rotation_days !== undefined) { fields.push('rotation_days = ?'); values.push(updates.rotation_days); }
  if (updates.sort_order !== undefined) { fields.push('sort_order = ?'); values.push(updates.sort_order); }

  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(`UPDATE habits SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteHabit(id: string): Promise<void> {
  await db.runAsync('UPDATE habits SET is_active = 0 WHERE id = ?', [id]);
}

export async function reorderHabits(orderedIds: string[]): Promise<void> {
  for (let i = 0; i < orderedIds.length; i++) {
    await db.runAsync('UPDATE habits SET sort_order = ? WHERE id = ?', [i, orderedIds[i]]);
  }
}

// --- Completion queries ---

export async function getCompletionsForDate(dateKey: string): Promise<Completion[]> {
  return db.getAllAsync<Completion>(
    'SELECT * FROM completions WHERE date_key = ?',
    [dateKey],
  );
}

export async function toggleCompletion(habitId: string, phaseId: PhaseId): Promise<boolean> {
  const dateKey = todayKey();
  const existing = await db.getFirstAsync<Completion>(
    'SELECT * FROM completions WHERE habit_id = ? AND date_key = ?',
    [habitId, dateKey],
  );

  if (existing) {
    await db.runAsync('DELETE FROM completions WHERE id = ?', [existing.id]);
    return false; // unchecked
  }

  const id = generateId();
  await db.runAsync(
    'INSERT INTO completions (id, habit_id, completed_at, date_key, phase_id) VALUES (?, ?, ?, ?, ?)',
    [id, habitId, nowISO(), dateKey, phaseId],
  );

  // Update rotation state if rotating
  const habit = await db.getFirstAsync<Habit>('SELECT * FROM habits WHERE id = ?', [habitId]);
  if (habit && habit.frequency === 'rotating') {
    await db.runAsync(
      `INSERT OR REPLACE INTO rotation_states (habit_id, last_done_date, cycle_position)
       VALUES (?, ?, 0)`,
      [habitId, dateKey],
    );
  }

  return true; // checked
}

// --- Rotation state queries ---

export async function getRotationState(habitId: string): Promise<RotationState | null> {
  return db.getFirstAsync<RotationState>(
    'SELECT * FROM rotation_states WHERE habit_id = ?',
    [habitId],
  );
}

export async function getAllRotationStates(): Promise<RotationState[]> {
  return db.getAllAsync<RotationState>('SELECT * FROM rotation_states');
}

// --- Day state queries ---

export async function getDayState(dateKey: string): Promise<DayState | null> {
  const row = await db.getFirstAsync<{ date_key: string; current_phase: PhaseId; completed_phases: string }>(
    'SELECT * FROM day_state WHERE date_key = ?',
    [dateKey],
  );
  if (!row) return null;
  return {
    date_key: row.date_key,
    current_phase: row.current_phase,
    completed_phases: JSON.parse(row.completed_phases) as PhaseId[],
  };
}

export async function setDayState(dateKey: string, currentPhase: PhaseId, completedPhases: PhaseId[]): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO day_state (date_key, current_phase, completed_phases)
     VALUES (?, ?, ?)`,
    [dateKey, currentPhase, JSON.stringify(completedPhases)],
  );
}

// --- Streak ---

export async function getStreakForHabit(habitId: string): Promise<number> {
  const rows = await db.getAllAsync<{ date_key: string }>(
    'SELECT DISTINCT date_key FROM completions WHERE habit_id = ? ORDER BY date_key DESC LIMIT 365',
    [habitId],
  );
  if (rows.length === 0) return 0;

  const dates = rows.map((r) => r.date_key);
  return calculateStreak(dates);
}
