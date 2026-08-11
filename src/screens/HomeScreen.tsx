import React from 'react';
import { Alert, Platform, View, ScrollView, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { GlassesHUD } from '../components/GlassesHUD';
import { InspectionChecklist } from '../components/InspectionChecklist';
import { FindingsList } from '../components/FindingsList';
import { PresetScenarios } from '../components/PresetScenarios';
import { useInspection } from '../services/inspectionService';

export function HomeScreen() {
  const {
    runAutoTest,
    startVoiceMode,
    selectedScenario,
    latestReport,
    generateReport,
    purchaseOrderDetails,
    purchaseOrderVerification,
    poDocument,
    verifyPurchaseOrderMatch,
    uploadPoDocument
  } = useInspection();

  const handleUploadPo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow access to photos and videos to upload a PO document.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: false,
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const isVideo = asset.type === 'video';
      uploadPoDocument({ uri: asset.uri, isVideo, type: isVideo ? 'video' : 'photo' });
    }
  };

  const handleGeneratePDF = async () => {
    const report = generateReport();
    const findings = report.findings.length ? report.findings : [{
      title: 'No findings logged',
      description: 'No material or quantity issues were detected during this inspection.',
      severity: 'LOW',
      status: 'AI_SUGGESTED',
      source: 'AI_CV',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }];

    const status = report.findings.some((item) => item.severity === 'CRITICAL' || item.severity === 'HIGH') ? 'REJECTED' : 'APPROVED';
    const statusColor = status === 'REJECTED' ? '#d44f4f' : '#2e9b63';

    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            body {
              margin: 0;
              padding: 0;
              font-family: Arial, Helvetica, sans-serif;
              background: #f1f5f9;
              color: #0f172a;
            }
            .page {
              width: 100%;
              background: #f8fafc;
              padding: 18px 24px 24px;
              box-sizing: border-box;
            }
            .topbar {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 12px;
              color: #475569;
              padding: 8px 0 10px;
              border-bottom: 1px solid #cbd5e1;
            }
            .brand {
              font-size: 28px;
              font-weight: 800;
              color: #0f172a;
              margin: 18px 0 4px;
            }
            .subtitle {
              font-size: 16px;
              color: #475569;
              margin-bottom: 14px;
            }
            .header-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 12px;
              margin: 18px 0 10px;
            }
            .pill {
              background: #e2e8f0;
              border-radius: 12px;
              padding: 8px 12px;
              font-size: 12px;
              font-weight: 700;
              color: #0f172a;
            }
            .card {
              background: #f8fafc;
              border: 1px solid #cbd5e1;
              border-radius: 18px;
              padding: 22px 20px;
              margin-top: 12px;
            }
            .card-title {
              font-size: 20px;
              font-weight: 800;
              color: #0f172a;
              margin-bottom: 10px;
            }
            .info-text {
              font-size: 13px;
              line-height: 1.6;
              color: #334155;
              margin: 0 0 10px;
            }
            .section-label {
              font-size: 15px;
              font-weight: 800;
              color: #0f172a;
              text-align: center;
              margin: 18px 0 10px;
            }
            .status-box {
              background: #e6f4ea;
              border: 1px solid #b7e4c7;
              border-radius: 12px;
              padding: 16px;
            }
            .status-box.reject {
              background: #fdecec;
              border-color: #f6b1b1;
            }
            .status-line {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
            }
            .status-tag {
              font-size: 15px;
              font-weight: 800;
              letter-spacing: 0.06em;
              text-transform: uppercase;
              color: ${status === 'REJECTED' ? '#b42318' : '#116b4b'};
            }
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 10px 18px;
              margin-top: 10px;
            }
            .meta-item {
              font-size: 12px;
              color: #334155;
              line-height: 1.5;
            }
            .findings {
              margin-top: 20px;
            }
            .finding {
              border: 1px solid #dfe7ef;
              border-radius: 12px;
              padding: 12px 14px;
              margin-bottom: 10px;
              background: #ffffff;
            }
            .finding-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
            }
            .finding-title {
              font-size: 13px;
              font-weight: 800;
              color: #0f172a;
            }
            .severity {
              font-size: 10px;
              font-weight: 800;
              letter-spacing: 0.08em;
              text-transform: uppercase;
              color: ${status === 'REJECTED' ? '#b42318' : '#116b4b'};
            }
            .finding-desc {
              font-size: 12px;
              line-height: 1.5;
              color: #475569;
              margin: 0;
            }
            .footnote {
              font-size: 11px;
              color: #475569;
              margin-top: 16px;
            }
          </style>
        </head>
        <body>
          <div class="page">
            <div class="topbar">
              <span>${new Date().toLocaleDateString()}</span>
              <span>Sightline AI</span>
            </div>

            <div class="brand">Sightline</div>
            <div class="subtitle">AI Quality &amp; Receiving Inspection Assistant</div>

            <div class="header-row">
              <div class="pill">Live Connected</div>
              <div class="pill">PO-9942 (Acme)</div>
            </div>

            <div class="card">
              <div class="card-title">PO / Site Verification</div>
              <p class="info-text">Upload the PO first. The checklist is generated from the PO details and checked against the site image, video, or live feed for supplier, material, quantity, and order accuracy.</p>

              <div class="section-label">Replace PO / Invoice</div>
              <p class="info-text">PO document loaded: image uploaded</p>
              <p class="info-text">Supplier: ${purchaseOrderDetails.supplierName || 'Not available'} | PO: ${purchaseOrderDetails.orderNumber || 'Not available'} | Material: ${purchaseOrderDetails.materialList || 'Not available'} | Qty: ${purchaseOrderDetails.quantity || 'Not available'}</p>

              <div class="section-label">Verify PO Against Site</div>
              <div class="status-box ${status === 'REJECTED' ? 'reject' : ''}">
                <div class="status-line">
                  <span class="status-tag">${status}</span>
                  <span>Inspection status</span>
                </div>
                <p class="info-text">${report.purchaseOrderVerification?.message || purchaseOrderVerification.message}</p>
              </div>
            </div>

            <div class="findings">
              ${findings.map((item, index) => `
                <div class="finding">
                  <div class="finding-header">
                    <div class="finding-title">${index + 1}. ${item.title}</div>
                    <div class="severity">${item.severity}</div>
                  </div>
                  <p class="finding-desc">${item.description}</p>
                </div>
              `).join('')}
            </div>

            <div class="footnote">Recommendation: ${report.recommendations}</div>
          </div>
        </body>
      </html>
    `;

    try {
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        const sharingAvailable = await Sharing.isAvailableAsync();
        if (sharingAvailable) {
          await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
        } else {
          Alert.alert('PDF Generated', `PDF saved to ${uri}`);
        }
      }
    } catch (error) {
      Alert.alert('PDF Error', 'Unable to generate PDF at this time.');
      console.warn('PDF generation error:', error);
    }
  };

  return (
    <View style={styles.page}>
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.logo}>Sightline</Text>
          <Text style={styles.subtitle}>AI Quality & Receiving Inspection Assistant</Text>
        </View>
        <View style={styles.statusGroup}>
          <View style={[styles.statusPill, styles.livePill]}>
            <Text style={styles.statusText}>Live Connected</Text>
          </View>
          <View style={[styles.statusPill, styles.poPill]}>
            <Text style={styles.statusText}>PO-9942 (Acme)</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        <View style={styles.poCard}>
          <Text style={styles.sectionTitle}>PO / Site Verification</Text>
          <Text style={styles.subtitleHint}>Upload the PO first. The checklist is generated from the PO details and then checked against the site image, video, or live feed for supplier, materials, quantities, and order accuracy.</Text>

          <TouchableOpacity style={styles.primaryButton} onPress={handleUploadPo}>
            <Text style={styles.actionText}>{poDocument ? 'Replace PO / Invoice' : 'Upload PO / Invoice'}</Text>
          </TouchableOpacity>

          {poDocument ? (
            <Text style={styles.documentInfo}>PO document loaded: {poDocument.isVideo ? 'video' : 'image'} uploaded</Text>
          ) : (
            <Text style={styles.documentInfo}>No PO uploaded yet</Text>
          )}

          <Text style={styles.metaText}>
            Supplier: {purchaseOrderDetails.supplierName || 'Not yet loaded'} | PO: {purchaseOrderDetails.orderNumber || 'Not yet loaded'} | Material: {purchaseOrderDetails.materialList || 'Not yet loaded'} | Qty: {purchaseOrderDetails.quantity || 'Not yet loaded'}
          </Text>

          <Text style={styles.metaText}>Verification checks: supplier match, PO / invoice number, material list, quantity, and site condition against the current image or video evidence.</Text>

          <TouchableOpacity style={styles.primaryButton} onPress={verifyPurchaseOrderMatch}>
            <Text style={styles.actionText}>Verify PO Against Site</Text>
          </TouchableOpacity>

          <Text style={[styles.verificationText, purchaseOrderVerification.isVerified ? styles.successText : styles.warningText]}>
            {purchaseOrderVerification.message}
          </Text>
        </View>

        <View style={styles.topRow}>
          <Text style={styles.sectionTitle}>Sightline AI HUD</Text>
          <Text style={styles.subtitleHint}>Select a scenario and press AI Auto-Test to analyze the current feed. The live camera preview is a visual stream; results are generated on demand.</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionButton} onPress={() => runAutoTest()}>
              <Text style={styles.actionText}>AI Auto-Test</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={startVoiceMode}>
              <Text style={styles.actionText}>Voice AI</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleGeneratePDF}>
              <Text style={styles.actionText}>Generate PDF</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Live Inspection Feed</Text>
          <GlassesHUD />
        </View>

        <View style={styles.panelRow}>
          <View style={styles.sidePanel}>
            <InspectionChecklist />
          </View>
          <View style={styles.sidePanel}>
            <FindingsList />
          </View>
        </View>

        <PresetScenarios />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#020617' },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#0f172a' },
  logo: { color: '#f8fafc', fontSize: 22, fontWeight: '800' },
  subtitle: { color: '#94a3b8', marginTop: 4 },
  statusGroup: { flexDirection: 'row', gap: 10 },
  statusPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  livePill: { backgroundColor: '#0f766e' },
  poPill: { backgroundColor: '#1d4ed8' },
  statusText: { color: '#f8fafc', fontWeight: '700', fontSize: 12 },
  panel: { flex: 1, backgroundColor: '#0f172a' },
  panelContent: { padding: 16, paddingBottom: 40 },
  topRow: { marginBottom: 16 },
  sectionTitle: { color: '#e2e8f0', fontSize: 18, fontWeight: '700', marginBottom: 12 },
  subtitleHint: { color: '#94a3b8', fontSize: 13, marginBottom: 14 },
  actionRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  actionButton: { flex: 1, minWidth: 120, backgroundColor: '#134e4a', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  actionText: { color: '#a5f3fc', fontWeight: '700' },
  poCard: { backgroundColor: '#111827', borderRadius: 18, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#1f2937' },
  primaryButton: { backgroundColor: '#2563eb', borderRadius: 14, paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  documentInfo: { color: '#cbd5e1', marginTop: 10, marginBottom: 6, fontSize: 13 },
  metaText: { color: '#94a3b8', fontSize: 12, marginBottom: 10 },
  verificationText: { marginTop: 10, fontSize: 13, lineHeight: 18 },
  successText: { color: '#86efac' },
  warningText: { color: '#fbbf24' },
  panelCard: { backgroundColor: '#111827', borderRadius: 18, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#1f2937' },
  panelTitle: { color: '#e2e8f0', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  panelRow: { flexDirection: 'row', gap: 16, marginBottom: 16 },
  sidePanel: { flex: 1, minWidth: 300 },
});
