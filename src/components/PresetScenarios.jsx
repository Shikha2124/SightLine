import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useInspection } from '../services/inspectionService.js';

export function PresetScenarios() {
  const { scenarios, activateScenario } = useInspection();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Preset Receiving Scenarios</Text>
      <View style={styles.grid}>
        {scenarios.map((scenario) => (
          <TouchableOpacity key={scenario.id} style={styles.card} onPress={() => activateScenario(scenario.id)}>
            <Text style={styles.cardTitle}>{scenario.label}</Text>
            <Text style={styles.cardSubtitle}>{scenario.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#111827', borderRadius: 18, padding: 16, marginBottom: 16 },
  title: { color: '#e2e8f0', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  grid: { gap: 12 },
  card: { backgroundColor: '#0f172a', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#1f2937' },
  cardTitle: { color: '#38bdf8', fontWeight: '700', marginBottom: 6 },
  cardSubtitle: { color: '#94a3b8', fontSize: 12 }
});
