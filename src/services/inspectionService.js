import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as Speech from 'expo-speech';
import { geminiVisionPrompt, geminiVoicePrompt } from './geminiPrompts.js';

const defaultChecklist = [
  { id: 'outer', title: 'Outer Crate Integrity', status: 'FLAGGED', source: 'AI_CV' },
  { id: 'supplier', title: 'Supplier Nameplate & PO Barcode', status: 'FLAGGED', source: 'OCR' },
  { id: 'quantity', title: 'Quantity & Physical Count', status: 'FLAGGED', source: 'AI_CV' },
  { id: 'safety', title: 'Transit Safety & Strap Security', status: 'FLAGGED', source: 'AI_CV' },
  { id: 'material', title: 'Material Grade & Specifications', status: 'FLAGGED', source: 'AI_CV' }
];

const defaultScenarios = [
  { id: 'crushed', label: 'Crushed Crate & Structural Damage', subtitle: 'Critical exterior compression and frame distortion.', tags: ['damage', 'crate'] },
  { id: 'mismatch', label: 'PO Tag & Heat Number Mismatch', subtitle: 'Supplier labels do not match PO manifest.', tags: ['ocr', 'label'] },
  { id: 'shortage', label: 'Quantity Shortage & Bundle Variance', subtitle: 'Count variance detected against expected shipping manifest.', tags: ['quantity', 'bundle'] },
  { id: 'pass', label: 'Pristine Delivery Pass', subtitle: 'No defects detected, shipment verified.', tags: ['clear', 'pass'] }
];

const defaultReport = {
  summary: 'No inspection report generated yet. Trigger report synthesis to create a detailed audit summary and vendor discrepancy draft.',
  recommendations: 'Run AI Auto-Test and capture evidence to generate action items.',
  supplierRating: 'N/A',
  emailDraft: 'No draft available until an inspection run is completed.'
};

const InspectionContext = createContext(undefined);

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function InspectionProvider({ children }) {
  const [hudStats, setHudStats] = useState({ fps: 24, streamStatus: 'STREAMING 1080p', battery: '94%' });
  const [boundingBoxes, setBoundingBoxes] = useState([]);
  const [voiceModeActive, setVoiceModeActive] = useState(false);
  const [checklist, setChecklist] = useState(defaultChecklist);
  const [findings, setFindings] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [auditTimeline, setAuditTimeline] = useState([]);
  const [scenarios] = useState(defaultScenarios);
  const [selectedScenario, setSelectedScenario] = useState(defaultScenarios[0]);
  const [latestReport, setLatestReport] = useState(defaultReport);

  useEffect(() => {
    const interval = setInterval(() => {
      setHudStats((current) => ({
        ...current,
        fps: Math.max(
          18,
          Math.min(30, current.fps + (Math.random() > 0.5 ? 1 : -1))
        )
      }));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    runAutoTest();
  }, [selectedScenario]);

  const buildFinding = (title, description, category, severity, source) => ({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    description,
    category,
    severity,
    status: 'AI_SUGGESTED',
    source,
    confidence: Number((Math.random() * 0.2 + 0.76).toFixed(2)),
    timestamp: now()
  });

  const updateChecklistItem = (itemId, status, source) => {
    setChecklist((current) => current.map((item) => item.id === itemId ? { ...item, status, source } : item));
  };

  const addTimelineEvent = (event) => {
    setAuditTimeline((current) => [{ id: `${Date.now()}-${current.length}`, event, timestamp: now() }, ...current]);
  };

  const addEvidence = (title, severity) => {
    setEvidence((current) => [{ id: `${Date.now()}-${current.length}`, title, severity, thumbnail: `https://picsum.photos/seed/${Date.now()}/300/300` }, ...current]);
  };

  const synthesizeSpeech = (message) => {
    Speech.speak(message, { language: 'en-US', pitch: 1.05, rate: 0.9 });
  };

  const runAutoTest = () => {
    const scenario = selectedScenario.id;
    const findingsBatch = [];
    const boxes = [];

    if (scenario === 'crushed') {
      findingsBatch.push(buildFinding('Crushed Crate Detected', 'Exterior frame compression and structural platen deformation.', 'DAMAGE', 'CRITICAL', 'AI_CV'));
      updateChecklistItem('outer', 'FAILED', 'AI_CV');
      updateChecklistItem('supplier', 'FLAGGED', 'OCR');
      boxes.push({ id: 'box1', label: 'Crush Zone', severityClass: 'critical', ymin: 0.18, xmin: 0.12, ymax: 0.48, xmax: 0.72 });
      addEvidence('Crushed Crate', 'CRITICAL');
      addTimelineEvent('AI Auto-Test flagged outer crate integrity as FAILED.');
      synthesizeSpeech('AI Test Result: structural damage detected. Checklist item Outer Crate Integrity set to FAILED.');
    } else if (scenario === 'mismatch') {
      findingsBatch.push(buildFinding('PO Tag Mismatch', 'Heat number and supplier barcode do not align with manifest.', 'LABEL_OCR_MISMATCH', 'HIGH', 'OCR'));
      findingsBatch.push(buildFinding('Supplier Nameplate Mismatch', 'Detected supplier label mismatch against purchase order.', 'GENERAL', 'MEDIUM', 'OCR'));
      updateChecklistItem('supplier', 'FAILED', 'OCR');
      updateChecklistItem('material', 'FLAGGED', 'OCR');
      boxes.push({ id: 'box2', label: 'Mismatched Tag', severityClass: 'high', ymin: 0.23, xmin: 0.52, ymax: 0.42, xmax: 0.88 });
      addEvidence('PO Tag Mismatch', 'HIGH');
      addTimelineEvent('AI Auto-Test flagged supplier label verification as FAILED.');
      synthesizeSpeech('AI Test Result: PO label mismatch detected. Checklist item Supplier Nameplate and PO Barcode set to FAILED.');
    } else if (scenario === 'shortage') {
      findingsBatch.push(buildFinding('Quantity Shortage', 'Bundle count variance exceeds acceptable tolerance.', 'QUANTITY_DISCREPANCY', 'HIGH', 'AI_CV'));
      findingsBatch.push(buildFinding('Loose Strap', 'Transit strap security appears insufficient.', 'SAFETY_PACKAGING', 'MEDIUM', 'AI_CV'));
      updateChecklistItem('quantity', 'FLAGGED', 'AI_CV');
      updateChecklistItem('safety', 'FLAGGED', 'AI_CV');
      boxes.push({ id: 'box3', label: 'Missing Bundle', severityClass: 'high', ymin: 0.35, xmin: 0.08, ymax: 0.6, xmax: 0.39 });
      addEvidence('Quantity Discrepancy', 'HIGH');
      addTimelineEvent('AI Auto-Test flagged physical count as FLAGGED.');
      synthesizeSpeech('AI Test Result: quantity shortage detected. Checklist item Quantity and Physical Count set to FLAGGED.');
    } else {
      findingsBatch.push(buildFinding('Delivery Verified', 'Shipment appears intact with valid supplier markings.', 'GENERAL', 'LOW', 'AI_CV'));
      updateChecklistItem('outer', 'PASSED', 'AI_CV');
      updateChecklistItem('supplier', 'PASSED', 'OCR');
      updateChecklistItem('quantity', 'PASSED', 'AI_CV');
      updateChecklistItem('safety', 'PASSED', 'AI_CV');
      updateChecklistItem('material', 'PASSED', 'AI_CV');
      boxes.push({ id: 'box4', label: 'Verified Load', severityClass: 'medium', ymin: 0.32, xmin: 0.2, ymax: 0.65, xmax: 0.78 });
      addEvidence('Pristine Delivery', 'LOW');
      addTimelineEvent('AI Auto-Test confirmed delivery pass across all checklist items.');
      synthesizeSpeech('AI Test Result: delivery pass confirmed. All checklist items updated to PASSED.');
    }

    setFindings(findingsBatch);
    setBoundingBoxes(boxes);
  };

  const activateScenario = (id) => {
    const scenario = scenarios.find((item) => item.id === id);
    if (scenario) {
      setSelectedScenario(scenario);
      addTimelineEvent(`Scenario activated: ${scenario.label}`);
    }
  };

  const toggleMic = () => {
    addTimelineEvent('Mic toggled.');
    synthesizeSpeech('Microphone toggled on. Listening for human verification phrases.');
  };

  const toggleVoiceMode = () => {
    setVoiceModeActive((prev) => !prev);
    addTimelineEvent(`Voice AI mode ${voiceModeActive ? 'disabled' : 'enabled'}.`);
  };

  const startVoiceMode = () => {
    setVoiceModeActive(true);
    addTimelineEvent('Voice AI mode started.');
    synthesizeSpeech('Continuous voice AI mode enabled. Listening for inspection observations.');
  };

  const generateReport = () => {
    setLatestReport({
      summary: `Inspection completed for scenario ${selectedScenario.label}. ${findings.length} findings were logged with severity from ${findings.map((item) => item.severity).join(', ')}.`,
      recommendations: findings.map((item) => `Review ${item.title} and confirm with supplier before release.`).join(' '),
      supplierRating: findings.some((item) => item.severity === 'CRITICAL') ? 'Poor' : 'Fair',
      emailDraft: `Subject: Inspection Discrepancy Notice\n\nWe have completed a receiving inspection and identified the following issues: ${findings.map((item) => item.title).join(', ')}. Please review and provide corrective action.`
    });
    addTimelineEvent('Inspection report synthesized.');
    synthesizeSpeech('Inspection report generation complete. Review the audit summary on the report tab.');
  };

  const value = useMemo(
    () => ({
      hudStats,
      boundingBoxes,
      voiceModeActive,
      checklist,
      findings,
      evidence,
      auditTimeline,
      scenarios,
      selectedScenario,
      latestReport,
      activateScenario,
      toggleMic,
      toggleVoiceMode,
      runAutoTest,
      startVoiceMode,
      generateReport
    }),
    [hudStats, boundingBoxes, voiceModeActive, checklist, findings, evidence, auditTimeline, selectedScenario, latestReport]
  );

  return <InspectionContext.Provider value={value}>{children}</InspectionContext.Provider>;
}

export function useInspection() {
  const context = useContext(InspectionContext);
  if (!context) {
    throw new Error('useInspection must be used within InspectionProvider');
  }
  return context;
}
