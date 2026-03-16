import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  bg: '#0A0A0F',
  card: '#151520',
  text: '#E8E8ED',
  muted: '#888899',
  accent: '#6C63FF',
};

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>T.A.T.A.</Text>
      <Text style={styles.subtitle}>Home Dashboard</Text>
      <View style={styles.card}>
        <Text style={styles.cardText}>
          Shared dashboard coming in Phase 5 (Home Assistant integration).
        </Text>
        <Text style={styles.cardMuted}>
          Weather, shopping lists, chores, family calendar, and device controls will appear here.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, padding: 20 },
  title: { fontSize: 32, fontWeight: '800', color: C.accent, marginTop: 20 },
  subtitle: { fontSize: 16, color: C.muted, marginTop: 4, marginBottom: 24 },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 20 },
  cardText: { color: C.text, fontSize: 15, lineHeight: 22 },
  cardMuted: { color: C.muted, fontSize: 13, marginTop: 8, lineHeight: 20 },
});
