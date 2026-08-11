import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useInspection } from '../services/inspectionService';

export function PresetScenarios() {
  const { scenarios, activateScenario, selectedScenario } = useInspection();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Preset Receiving Scenarios</Text>
      <View style={styles.grid}>
        {scenarios.map((scenario) => {
          const isSelected = scenario.id === selectedScenario.id;
          return (
            <TouchableOpacity
              key={scenario.id}
              style={[styles.card, isSelected && styles.selectedCard]}
              onPress={() => activateScenario(scenario.id)}
            >
              <Text style={[styles.cardTitle, isSelected && styles.selectedCardTitle]}>{scenario.label}</Text>
              <Text style={styles.cardSubtitle}>{scenario.subtitle}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#111827', borderRadius: 18, padding: 16, marginBottom: 16 },
  title: { color: '#e2e8f0', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  grid: { gap: 12 },
  card: { backgroundColor: '#0f172a', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#1f2937' },
  selectedCard: { borderColor: '#38bdf8', backgroundColor: '#0f172a', shadowColor: '#38bdf8', shadowOpacity: 0.12, shadowRadius: 12 },
  cardTitle: { color: '#38bdf8', fontWeight: '700', marginBottom: 6 },
  selectedCardTitle: { color: '#f8fafc' },
  cardSubtitle: { color: '#94a3b8', fontSize: 12 }
});
