import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useInspection } from '../services/inspectionService';

export function FindingsList() {
  const { findings } = useInspection();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Findings Stream</Text>
      {findings.length ? (
        <FlatList
          data={findings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <Text style={styles.findingTitle}>{item.title}</Text>
                <Text style={[styles.severityBadge, severityStyles[item.severity]]}>{item.severity}</Text>
              </View>
              <Text style={styles.description}>{item.description}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>{item.source}</Text>
                <Text style={styles.metaText}>{item.status}</Text>
                <Text style={styles.metaText}>{item.timestamp}</Text>
              </View>
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No findings recorded yet.</Text>
          <Text style={styles.emptySubText}>Upload site evidence or run the inspection to surface PO mismatches, count issues, or damage flags.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  title: { color: '#e2e8f0', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  card: { backgroundColor: '#111827', padding: 14, borderRadius: 18, marginBottom: 12, borderColor: '#1f2937', borderWidth: 1 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  findingTitle: { color: '#f8fafc', fontWeight: '700', fontSize: 14 },
  severityBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, fontSize: 11, fontWeight: '700' },
  description: { color: '#cbd5e1', fontSize: 13, marginBottom: 10 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  metaText: { color: '#94a3b8', fontSize: 11 },
  emptyCard: { backgroundColor: '#111827', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#1f2937' },
  emptyText: { color: '#f8fafc', fontSize: 14, fontWeight: '700', marginBottom: 6 },
  emptySubText: { color: '#94a3b8', fontSize: 12, lineHeight: 18 }
});

const severityStyles: Record<string, any> = {
  CRITICAL: { backgroundColor: '#f87171', color: '#000' },
  HIGH: { backgroundColor: '#fb923c', color: '#000' },
  MEDIUM: { backgroundColor: '#fde68a', color: '#000' },
  LOW: { backgroundColor: '#34d399', color: '#000' }
};
