import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useInspection } from '../services/inspectionService.js';

export function InspectionChecklist() {
  const { checklist } = useInspection();

  return (
    <View style={styles.box}>
      <Text style={styles.title}>5-Point Receiving Checklist</Text>
      {checklist.map((item) => (
        <View key={item.id} style={styles.itemRow}>
          <View style={styles.labelBlock}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemSource}>{item.source}</Text>
          </View>
          <Text style={[styles.itemStatus, statusStyles[item.status]]}>{item.status}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: '#111827', borderRadius: 18, padding: 16, marginBottom: 16 },
  title: { color: '#e2e8f0', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  labelBlock: { flex: 1, marginRight: 12 },
  itemTitle: { color: '#f8fafc', fontSize: 14, fontWeight: '600' },
  itemSource: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  itemStatus: { fontSize: 13, fontWeight: '700' }
});

const statusStyles = {
  PASSED: { color: '#22c55e' },
  FAILED: { color: '#ef4444' },
  FLAGGED: { color: '#f59e0b' }
};
