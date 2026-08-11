import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ReportModal } from '../components/ReportModal.jsx';
import { useInspection } from '../services/inspectionService.js';

export function ReportScreen() {
  const { latestReport, generateReport } = useInspection();

  return (
    <View style={styles.page}>
      <View style={styles.container}>
        <Text style={styles.title}>Inspection Report</Text>
        <Text style={styles.subtitle}>Executive summary, vendor claims and shareable audit.</Text>
        <TouchableOpacity style={styles.reportButton} onPress={generateReport}>
          <Text style={styles.reportText}>Synthesize Report</Text>
        </TouchableOpacity>
        <ReportModal report={latestReport} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#020617', padding: 16 },
  container: { flex: 1, justifyContent: 'center', gap: 16 },
  title: { color: '#f8fafc', fontSize: 24, fontWeight: '800' },
  subtitle: { color: '#cbd5e1', fontSize: 15, lineHeight: 22, marginBottom: 24 },
  reportButton: { paddingVertical: 16, backgroundColor: '#0f766e', borderRadius: 16, alignItems: 'center' },
  reportText: { color: '#d1fae5', fontWeight: '700', fontSize: 16 }
});
