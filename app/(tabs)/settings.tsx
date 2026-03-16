import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/hooks/useAppStore';
import { PHASES, PhaseId, Frequency, Habit } from '../../src/types';

const C = {
  bg: '#0A0A0F',
  card: '#151520',
  text: '#E8E8ED',
  muted: '#888899',
  accent: '#6C63FF',
  red: '#EF4444',
  green: '#34D399',
  input: '#1A1A2E',
  border: '#333344',
};

export default function SettingsScreen() {
  const habits = useAppStore((s) => s.habits);
  const addHabit = useAppStore((s) => s.addHabit);
  const updateHabit = useAppStore((s) => s.updateHabit);
  const deleteHabit = useAppStore((s) => s.deleteHabit);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [name, setName] = useState('');
  const [selectedPhase, setSelectedPhase] = useState<PhaseId>('wake');
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [rotationDays, setRotationDays] = useState('3');

  const openAdd = () => {
    setEditingHabit(null);
    setName('');
    setSelectedPhase('wake');
    setFrequency('daily');
    setRotationDays('3');
    setModalVisible(true);
  };

  const openEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setName(habit.name);
    setSelectedPhase(habit.phase_id);
    setFrequency(habit.frequency);
    setRotationDays(String(habit.rotation_days ?? 3));
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    const rd = frequency === 'rotating' ? parseInt(rotationDays, 10) || 3 : null;

    if (editingHabit) {
      await updateHabit(editingHabit.id, {
        name: name.trim(),
        phase_id: selectedPhase,
        frequency,
        rotation_days: rd,
      });
    } else {
      await addHabit(name.trim(), selectedPhase, frequency, rd);
    }
    setModalVisible(false);
  };

  const handleDelete = (habit: Habit) => {
    Alert.alert('Delete habit', `Remove "${habit.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(habit.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Pressable style={styles.addBtn} onPress={openAdd}>
          <Ionicons name="add" size={22} color="#fff" />
          <Text style={styles.addBtnText}>Add Habit</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {PHASES.map((phase) => {
          const phaseHabits = habits.filter((h) => h.phase_id === phase.id);
          if (phaseHabits.length === 0) return null;

          return (
            <View key={phase.id} style={styles.phaseSection}>
              <Text style={styles.phaseHeader}>{phase.label}</Text>
              {phaseHabits.map((h) => (
                <View key={h.id} style={styles.habitRow}>
                  <Pressable style={styles.habitInfo} onPress={() => openEdit(h)}>
                    <Text style={styles.habitName}>{h.name}</Text>
                    <Text style={styles.habitMeta}>
                      {h.frequency === 'rotating' ? `Every ${h.rotation_days}d` : 'Daily'}
                    </Text>
                  </Pressable>
                  <Pressable onPress={() => handleDelete(h)} hitSlop={10}>
                    <Ionicons name="trash-outline" size={18} color={C.red} />
                  </Pressable>
                </View>
              ))}
            </View>
          );
        })}
      </ScrollView>

      {/* Add / Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingHabit ? 'Edit Habit' : 'New Habit'}
            </Text>

            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Habit name"
              placeholderTextColor={C.muted}
              autoFocus
            />

            <Text style={styles.label}>Phase</Text>
            <View style={styles.chipRow}>
              {PHASES.map((p) => (
                <Pressable
                  key={p.id}
                  style={[styles.chip, selectedPhase === p.id && styles.chipSelected]}
                  onPress={() => setSelectedPhase(p.id)}
                >
                  <Text
                    style={[styles.chipText, selectedPhase === p.id && styles.chipTextSelected]}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Frequency</Text>
            <View style={styles.chipRow}>
              {(['daily', 'rotating'] as Frequency[]).map((f) => (
                <Pressable
                  key={f}
                  style={[styles.chip, frequency === f && styles.chipSelected]}
                  onPress={() => setFrequency(f)}
                >
                  <Text style={[styles.chipText, frequency === f && styles.chipTextSelected]}>
                    {f === 'daily' ? 'Daily' : 'Rotating'}
                  </Text>
                </Pressable>
              ))}
            </View>

            {frequency === 'rotating' && (
              <>
                <Text style={styles.label}>Every N days</Text>
                <TextInput
                  style={styles.input}
                  value={rotationDays}
                  onChangeText={setRotationDays}
                  keyboardType="number-pad"
                  placeholder="3"
                  placeholderTextColor={C.muted}
                />
              </>
            )}

            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>
                  {editingHabit ? 'Save' : 'Add'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '700', color: C.text },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.accent, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  list: { flex: 1 },
  phaseSection: { marginBottom: 24 },
  phaseHeader: { color: C.accent, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  habitRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 12, padding: 14, marginBottom: 6 },
  habitInfo: { flex: 1 },
  habitName: { color: C.text, fontSize: 15, fontWeight: '500' },
  habitMeta: { color: C.muted, fontSize: 12, marginTop: 2 },

  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalContent: { backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: C.text, marginBottom: 20 },
  label: { color: C.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: C.input, color: C.text, borderRadius: 10, padding: 14, fontSize: 16, borderWidth: 1, borderColor: C.border },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: C.input, borderWidth: 1, borderColor: C.border },
  chipSelected: { backgroundColor: C.accent, borderColor: C.accent },
  chipText: { color: C.muted, fontSize: 13, fontWeight: '500' },
  chipTextSelected: { color: '#fff' },

  modalActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: C.input, alignItems: 'center' },
  cancelBtnText: { color: C.muted, fontWeight: '600', fontSize: 15 },
  saveBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
