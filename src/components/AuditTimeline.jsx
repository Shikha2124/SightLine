import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useInspection } from '../services/inspectionService.js';

export function AuditTimeline() {
  const { auditTimeline } = useInspection();

  return (
    <FlatList
      data={auditTimeline}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={styles.marker} />
          <View style={styles.body}>
            <Text style={styles.event}>{item.event}</Text>
            <Text style={styles.time}>{item.timestamp}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No events yet.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 16, alignItems: 'flex-start' },
  marker: { width: 10, height: 10, borderRadius: 10, backgroundColor: '#06b6d4', marginTop: 6, marginRight: 12 },
  body: { flex: 1, backgroundColor: '#111827', padding: 14, borderRadius: 16, borderColor: '#1f2937', borderWidth: 1 },
  event: { color: '#e2e8f0', fontWeight: '700', fontSize: 13, marginBottom: 6 },
  time: { color: '#94a3b8', fontSize: 11 },
  empty: { color: '#cbd5e1', marginTop: 20, textAlign: 'center' }
});
