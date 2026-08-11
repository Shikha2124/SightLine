import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export function ReportModal({ report }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Executive Summary</Text>
      <Text style={styles.body}>{report.summary}</Text>
      <Text style={styles.heading}>Recommendations</Text>
      <Text style={styles.body}>{report.recommendations}</Text>
      <Text style={styles.heading}>Supplier Rating</Text>
      <Text style={styles.body}>{report.supplierRating}</Text>
      <Text style={styles.heading}>Draft Vendor Discrepancy Email</Text>
      <Text style={styles.body}>{report.emailDraft}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#020617', borderRadius: 18, borderColor: '#1f2937', borderWidth: 1, marginTop: 16 },
  content: { padding: 16 },
  heading: { color: '#e2e8f0', fontWeight: '700', marginBottom: 8, fontSize: 15 },
  body: { color: '#cbd5e1', fontSize: 13, lineHeight: 20, marginBottom: 18 }
});
