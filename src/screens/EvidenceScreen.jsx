import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { EvidenceGallery } from '../components/EvidenceGallery.jsx';
import { AuditTimeline } from '../components/AuditTimeline.jsx';

export function EvidenceScreen() {
  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Evidence Gallery</Text>
        <EvidenceGallery />
        <Text style={styles.title}>Audit Timeline</Text>
        <AuditTimeline />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#020617' },
  content: { padding: 16, paddingBottom: 32 },
  title: { color: '#e2e8f0', fontSize: 18, fontWeight: '700', marginVertical: 12 }
});
