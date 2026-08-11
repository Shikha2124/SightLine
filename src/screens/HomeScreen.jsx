import React from 'react';
import { View, ScrollView, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { GlassesHUD } from '../components/GlassesHUD.jsx';
import { InspectionChecklist } from '../components/InspectionChecklist.jsx';
import { FindingsList } from '../components/FindingsList.jsx';
import { PresetScenarios } from '../components/PresetScenarios.jsx';
import { useInspection } from '../services/inspectionService.js';

export function HomeScreen() {
  const { selectedScenario, runAutoTest, startVoiceMode } = useInspection();

  return (
    <View style={styles.page}> 
      <GlassesHUD />
      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        <View style={styles.topRow}>
          <Text style={styles.sectionTitle}>Sightline AI HUD</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionButton} onPress={runAutoTest}>
              <Text style={styles.actionText}>AI Auto-Test</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={startVoiceMode}>
              <Text style={styles.actionText}>Voice AI</Text>
            </TouchableOpacity>
          </View>
        </View>
        <InspectionChecklist />
        <FindingsList />
        <PresetScenarios />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#020617' },
  panel: { flex: 1, backgroundColor: '#0f172a', marginTop: 16 },
  panelContent: { padding: 16, paddingBottom: 32 },
  topRow: { marginBottom: 16 },
  sectionTitle: { color: '#e2e8f0', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionButton: { flex: 1, paddingVertical: 12, backgroundColor: '#134e4a', borderRadius: 14, alignItems: 'center' },
  actionText: { color: '#a5f3fc', fontWeight: '700' }
});
