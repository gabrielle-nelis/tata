import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/hooks/useAppStore';
import { PHASES, PhaseId } from '../../src/types';
import { isRotatingHabitActiveToday } from '../../src/utils/date';

const C = {
  bg: '#0A0A0F',
  card: '#151520',
  text: '#E8E8ED',
  muted: '#888899',
  accent: '#6C63FF',
  green: '#34D399',
  greenDim: '#065F46',
  blue: '#6C63FF',
  blueDim: '#2D2A6E',
  gray: '#333344',
  grayDim: '#1A1A2E',
  red: '#EF4444',
};

export default function DayScreen() {
  const habits = useAppStore((s) => s.habits);
  const completions = useAppStore((s) => s.completions);
  const rotationStates = useAppStore((s) => s.rotationStates);
  const dayState = useAppStore((s) => s.dayState);
  const toggleHabit = useAppStore((s) => s.toggleHabit);
  const advancePhase = useAppStore((s) => s.advancePhase);
  const jumpToPhase = useAppStore((s) => s.jumpToPhase);

  const currentPhaseIndex = PHASES.findIndex((p) => p.id === dayState.current_phase);

  const phaseHabits = habits.filter((h) => h.phase_id === dayState.current_phase);

  const completedIds = new Set(completions.map((c) => c.habit_id));

  // Filter rotating habits — only show active ones
  const visibleHabits = phaseHabits.map((h) => {
    if (h.frequency === 'rotating' && h.rotation_days) {
      const rs = rotationStates.find((r) => r.habit_id === h.id);
      const rotation = isRotatingHabitActiveToday(rs?.last_done_date ?? null, h.rotation_days);
      return { ...h, rotation, isRotating: true };
    }
    return { ...h, rotation: null, isRotating: false };
  });

  const phaseCompleteCount = visibleHabits.filter((h) => {
    if (h.isRotating && h.rotation && !h.rotation.active) return true; // skip days count as done
    return completedIds.has(h.id);
  }).length;

  const phaseTotalCount = visibleHabits.length;
  const phaseProgress = phaseTotalCount > 0 ? phaseCompleteCount / phaseTotalCount : 0;

  const isLastPhase = currentPhaseIndex >= PHASES.length - 1;

  const handleAdvance = () => {
    if (phaseProgress < 1) {
      Alert.alert(
        'Habits incomplete',
        `You have ${phaseTotalCount - phaseCompleteCount} habit(s) left. Advance anyway?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Advance', onPress: advancePhase },
        ],
      );
    } else {
      advancePhase();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Day</Text>

      {/* Phase strip */}
      <View style={styles.phaseStrip}>
        {PHASES.map((phase, i) => {
          const isDone = dayState.completed_phases.includes(phase.id);
          const isCurrent = phase.id === dayState.current_phase;
          const bgColor = isDone ? C.greenDim : isCurrent ? C.blueDim : C.grayDim;
          const dotColor = isDone ? C.green : isCurrent ? C.blue : C.gray;

          return (
            <Pressable
              key={phase.id}
              style={[styles.phaseChip, { backgroundColor: bgColor }]}
              onPress={() => {
                if (i > currentPhaseIndex) jumpToPhase(phase.id);
              }}
            >
              <View style={[styles.phaseDot, { backgroundColor: dotColor }]} />
              <Text style={[styles.phaseLabel, { color: isDone ? C.green : isCurrent ? C.accent : C.muted }]}>
                {phase.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${phaseProgress * 100}%` }]} />
      </View>
      <Text style={styles.progressText}>
        {phaseCompleteCount}/{phaseTotalCount} complete
      </Text>

      {/* Habit list */}
      <ScrollView style={styles.habitList} showsVerticalScrollIndicator={false}>
        {visibleHabits.map((h) => {
          const isCompleted = completedIds.has(h.id);
          const isSkipDay = h.isRotating && h.rotation && !h.rotation.active;

          return (
            <Pressable
              key={h.id}
              style={[styles.habitRow, isCompleted && styles.habitRowDone]}
              onPress={() => {
                if (!isSkipDay) toggleHabit(h.id, dayState.current_phase);
              }}
              disabled={!!isSkipDay}
            >
              <View style={styles.habitLeft}>
                {isSkipDay ? (
                  <Ionicons name="remove-circle-outline" size={24} color={C.muted} />
                ) : isCompleted ? (
                  <Ionicons name="checkmark-circle" size={24} color={C.green} />
                ) : (
                  <Ionicons name="ellipse-outline" size={24} color={C.muted} />
                )}
                <View style={styles.habitInfo}>
                  <Text style={[styles.habitName, isCompleted && styles.habitNameDone, isSkipDay && styles.habitNameSkip]}>
                    {h.name}
                  </Text>
                  {h.isRotating && h.rotation && (
                    <Text style={[styles.rotationLabel, h.rotation.active ? styles.rotationActive : styles.rotationSkip]}>
                      {h.rotation.active ? `Yes — ${h.rotation.dayLabel}` : `Skip — ${h.rotation.dayLabel}`}
                    </Text>
                  )}
                </View>
              </View>
            </Pressable>
          );
        })}

        {visibleHabits.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No habits in this phase yet.</Text>
            <Text style={styles.emptyMuted}>Add habits in Settings.</Text>
          </View>
        )}
      </ScrollView>

      {/* Advance button */}
      {!isLastPhase && (
        <Pressable style={styles.advanceBtn} onPress={handleAdvance}>
          <Text style={styles.advanceBtnText}>Next Phase</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </Pressable>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, padding: 20 },
  title: { fontSize: 28, fontWeight: '700', color: C.text, marginTop: 20, marginBottom: 16 },

  phaseStrip: { flexDirection: 'row', gap: 6, marginBottom: 16, flexWrap: 'wrap' },
  phaseChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, gap: 4 },
  phaseDot: { width: 8, height: 8, borderRadius: 4 },
  phaseLabel: { fontSize: 11, fontWeight: '600' },

  progressBar: { height: 6, backgroundColor: C.grayDim, borderRadius: 3, overflow: 'hidden', marginBottom: 4 },
  progressFill: { height: '100%', backgroundColor: C.accent, borderRadius: 3 },
  progressText: { fontSize: 12, color: C.muted, marginBottom: 16 },

  habitList: { flex: 1 },
  habitRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.card, borderRadius: 12, padding: 16, marginBottom: 8 },
  habitRowDone: { opacity: 0.6 },
  habitLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  habitInfo: { flex: 1 },
  habitName: { color: C.text, fontSize: 16, fontWeight: '500' },
  habitNameDone: { textDecorationLine: 'line-through', color: C.muted },
  habitNameSkip: { color: C.muted },
  rotationLabel: { fontSize: 12, marginTop: 2 },
  rotationActive: { color: C.green },
  rotationSkip: { color: C.muted },

  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: C.muted, fontSize: 16 },
  emptyMuted: { color: C.muted, fontSize: 13, marginTop: 4 },

  advanceBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.accent, borderRadius: 14, paddingVertical: 16, marginTop: 12 },
  advanceBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
