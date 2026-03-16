import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  bg: '#0A0A0F',
  card: '#151520',
  text: '#E8E8ED',
  muted: '#888899',
  accent: '#6C63FF',
};

export default function PersonalScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Personal</Text>
      <Text style={styles.subtitle}>Your private dashboard</Text>
      <View style={styles.grid}>
        {['My Day', 'Fitness', 'Weight', 'Nutrition', 'Tasks', 'Budget'].map((tile) => (
          <View key={tile} style={styles.tile}>
            <Text style={styles.tileText}>{tile}</Text>
            <Text style={styles.tileMuted}>Coming soon</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, padding: 20 },
  title: { fontSize: 28, fontWeight: '700', color: C.text, marginTop: 20 },
  subtitle: { fontSize: 14, color: C.muted, marginTop: 4, marginBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    width: '47%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileText: { color: C.text, fontSize: 16, fontWeight: '600' },
  tileMuted: { color: C.muted, fontSize: 12, marginTop: 4 },
});
