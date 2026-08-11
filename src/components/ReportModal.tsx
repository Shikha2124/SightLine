import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

interface ChecklistItem {
  id: string;
  title: string;
  status: 'PASSED' | 'FAILED' | 'FLAGGED';
  source: 'AI_CV' | 'OCR' | 'HUMAN';
}

interface Finding {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'AI_SUGGESTED' | 'HUMAN_VERIFIED';
  source: 'AI_CV' | 'OCR' | 'HUMAN';
  confidence: number;
  timestamp: string;
}

interface EvidenceItem {
  id: string;
  title: string;
  severity: string;
  thumbnail: string;
}

interface ReportModalProps {
  report: {
    summary: string;
    recommendations: string;
    supplierRating: string;
    emailDraft: string;
    checklist: ChecklistItem[];
    findings: Finding[];
    evidence: EvidenceItem[];
  };
}

export function ReportModal({ report }: ReportModalProps) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Executive Summary</Text>
      <Text style={styles.body}>{report.summary}</Text>

      <Text style={styles.heading}>Final Checklist</Text>
      {report.checklist.length ? (
        report.checklist.map((item) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.rowLabel}>{item.title}</Text>
            <Text style={[styles.rowStatus, statusStyles[item.status]]}>{item.status}</Text>
          </View>
        ))
      ) : (
        <Text style={styles.body}>No checklist data available.</Text>
      )}

      <Text style={styles.heading}>Findings Summary</Text>
      {report.findings.length ? (
        report.findings.map((finding) => (
          <View key={finding.id} style={styles.findingCard}>
            <View style={styles.findingHeader}>
              <Text style={styles.findingTitle}>{finding.title}</Text>
              <Text style={[styles.findingSeverity, severityStyles[finding.severity]]}>{finding.severity}</Text>
            </View>
            <Text style={styles.body}>{finding.description}</Text>
            <Text style={styles.metaText}>{finding.source} · {finding.status} · {finding.timestamp}</Text>
          </View>
        ))
      ) : (
        <Text style={styles.body}>No findings were detected yet.</Text>
      )}

      <Text style={styles.heading}>Evidence Summary</Text>
      {report.evidence.length ? (
        report.evidence.map((item) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.rowLabel}>{item.title}</Text>
            <Text style={styles.rowStatus}>{item.severity}</Text>
          </View>
        ))
      ) : (
        <Text style={styles.body}>No evidence captured yet.</Text>
      )}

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
  body: { color: '#cbd5e1', fontSize: 13, lineHeight: 20, marginBottom: 18 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  rowLabel: { color: '#f8fafc', flex: 1, marginRight: 10, fontSize: 13 },
  rowStatus: { color: '#a5b4fc', fontSize: 12, fontWeight: '700' },
  findingCard: { backgroundColor: '#111827', borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#1f2937' },
  findingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  findingTitle: { color: '#f8fafc', fontWeight: '700', fontSize: 14, flex: 1, marginRight: 10 },
  findingSeverity: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, fontSize: 11, fontWeight: '700' },
  metaText: { color: '#94a3b8', fontSize: 11, marginTop: 8 }
});

const statusStyles: Record<string, any> = {
  PASSED: { color: '#22c55e' },
  FAILED: { color: '#ef4444' },
  FLAGGED: { color: '#f59e0b' }
};

const severityStyles: Record<string, any> = {
  CRITICAL: { backgroundColor: '#f87171', color: '#000' },
  HIGH: { backgroundColor: '#fb923c', color: '#000' },
  MEDIUM: { backgroundColor: '#facc15', color: '#000' },
  LOW: { backgroundColor: '#34d399', color: '#000' }
};
