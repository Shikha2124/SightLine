import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as Speech from 'expo-speech';
import { geminiVisionPrompt, geminiVoicePrompt } from './geminiPrompts';

type Scenario = {
  id: string;
  label: string;
  subtitle: string;
  tags: string[];
};

type ChecklistItem = {
  id: string;
  title: string;
  status: 'PASSED' | 'FAILED' | 'FLAGGED';
  source: 'AI_CV' | 'OCR' | 'HUMAN';
};

type Finding = {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'AI_SUGGESTED' | 'HUMAN_VERIFIED';
  source: 'AI_CV' | 'OCR' | 'HUMAN';
  confidence: number;
  timestamp: string;
};

type EvidenceItem = {
  id: string;
  title: string;
  severity: string;
  thumbnail: string;
};

type TimelineItem = {
  id: string;
  event: string;
  timestamp: string;
};

type MediaAsset = {
  uri: string;
  isVideo: boolean;
  type: 'photo' | 'video';
};

type PurchaseOrderDetails = {
  supplierName: string;
  orderNumber: string;
  invoiceNumber: string;
  materialList: string;
  quantity: string;
};

type PurchaseOrderVerification = {
  supplierMatched: boolean | null;
  orderMatched: boolean | null;
  isVerified: boolean;
  message: string;
};

type Report = {
  summary: string;
  recommendations: string;
  supplierRating: string;
  emailDraft: string;
  checklist: ChecklistItem[];
  findings: Finding[];
  evidence: EvidenceItem[];
  purchaseOrderVerification?: PurchaseOrderVerification;
};

type BoundingBox = {
  id: string;
  label: string;
  severityClass: 'critical' | 'high' | 'medium';
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
};

type InspectionContextType = {
  hudStats: { fps: number; streamStatus: string; battery: string };
  boundingBoxes: BoundingBox[];
  voiceModeActive: boolean;
  checklist: ChecklistItem[];
  findings: Finding[];
  evidence: EvidenceItem[];
  auditTimeline: TimelineItem[];
  scenarios: Scenario[];
  selectedScenario: Scenario;
  latestReport: Report;
  mediaAsset: MediaAsset | null;
  poDocument: MediaAsset | null;
  activeInputMode: 'live' | 'media';
  purchaseOrderDetails: PurchaseOrderDetails;
  purchaseOrderVerification: PurchaseOrderVerification;
  inspectMedia: (asset: MediaAsset) => void;
  uploadPoDocument: (asset: MediaAsset) => void;
  startLiveInspection: () => void;
  activateScenario: (id: string) => void;
  toggleMic: () => void;
  toggleVoiceMode: () => void;
  updatePurchaseOrderDetails: (field: keyof PurchaseOrderDetails, value: string) => void;
  verifyPurchaseOrderMatch: () => PurchaseOrderVerification;
  runAutoTest: (asset?: MediaAsset) => void;
  startVoiceMode: () => void;
  generateReport: () => Report;
  addEvidence: (evidence: EvidenceItem) => void;
};

const buildChecklistFromPO = (details: PurchaseOrderDetails): ChecklistItem[] => {
  const supplierName = details.supplierName.trim() || 'Supplier from PO';
  const orderNumber = details.orderNumber.trim() || 'PO pending verification';
  const invoiceNumber = details.invoiceNumber.trim() || 'Invoice pending verification';
  const materialList = details.materialList.trim() || 'Material list from PO';
  const quantity = details.quantity.trim() || 'Quantity from PO';

  return [
    { id: 'po_supplier', title: `Supplier match: ${supplierName}`, status: 'FLAGGED', source: 'OCR' },
    { id: 'po_order', title: `PO / Order match: ${orderNumber}`, status: 'FLAGGED', source: 'OCR' },
    { id: 'po_invoice', title: `Invoice match: ${invoiceNumber}`, status: 'FLAGGED', source: 'OCR' },
    { id: 'po_material', title: `Material match: ${materialList}`, status: 'FLAGGED', source: 'AI_CV' },
    { id: 'po_quantity', title: `Quantity match: ${quantity}`, status: 'FLAGGED', source: 'AI_CV' },
    { id: 'po_visual', title: 'Site image/video/live conformity to PO delivery', status: 'FLAGGED', source: 'AI_CV' }
  ];
};

const defaultScenarios: Scenario[] = [
  { id: 'pass', label: 'Pristine Delivery Pass', subtitle: 'No defects detected, shipment verified.', tags: ['clear', 'pass'] },
  { id: 'crushed', label: 'Crushed Crate & Structural Damage', subtitle: 'Critical exterior compression and frame distortion.', tags: ['damage', 'crate'] },
  { id: 'mismatch', label: 'PO Tag & Heat Number Mismatch', subtitle: 'Supplier labels do not match PO manifest.', tags: ['ocr', 'label'] },
  { id: 'shortage', label: 'Quantity Shortage & Bundle Variance', subtitle: 'Count variance detected against expected shipping manifest.', tags: ['quantity', 'bundle'] }
];

const poProfiles: Record<string, PurchaseOrderDetails> = {
  hospitality: {
    supplierName: 'Summit Hospitality Supplies',
    orderNumber: 'PO-2026-00874',
    invoiceNumber: 'INV-2026-00874',
    materialList: 'Commercial food service fittings, pipes, and installation kit',
    quantity: '50 units / 5 lots'
  },
  construction: {
    supplierName: 'Apex Builders & Infrastructure Pvt. Ltd.',
    orderNumber: 'ABI/PO/2026/01482',
    invoiceNumber: 'ABI/INV/2026/01482',
    materialList: 'OPC 53 grade cement, reinforcement bars, and concrete blocks',
    quantity: '240 bags / 30 pallets'
  }
};

const inferPoProfile = (asset?: MediaAsset | null) => {
  const uri = asset?.uri ?? '';
  const lower = uri.toLowerCase();

  if (lower.includes('hospitality') || lower.includes('summit') || lower.includes('00874')) {
    return poProfiles.hospitality;
  }

  if (lower.includes('apex') || lower.includes('construction') || lower.includes('01482')) {
    return poProfiles.construction;
  }

  return poProfiles.hospitality;
};

const defaultPurchaseOrderVerification: PurchaseOrderVerification = {
  supplierMatched: null,
  orderMatched: null,
  isVerified: false,
  message: 'No PO document has been uploaded yet. Please upload the purchase order or invoice first so the system can compare the supplier name, PO number, material list, quantity, and site evidence.'
};

const defaultReport: Report = {
  summary: 'No inspection report generated yet. Trigger report synthesis to create a detailed audit summary and vendor discrepancy draft.',
  recommendations: 'Run AI Auto-Test and capture evidence to generate action items.',
  supplierRating: 'N/A',
  emailDraft: 'No draft available until an inspection run is completed.',
  checklist: [],
  findings: [],
  evidence: [],
  purchaseOrderVerification: defaultPurchaseOrderVerification
};

const InspectionContext = createContext<InspectionContextType | undefined>(undefined);

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function InspectionProvider({ children }: { children: React.ReactNode }) {
  const [hudStats, setHudStats] = useState({ fps: 24, streamStatus: 'STREAMING 1080p', battery: '94%' });
  const [boundingBoxes, setBoundingBoxes] = useState<BoundingBox[]>([]);
  const [voiceModeActive, setVoiceModeActive] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(buildChecklistFromPO({
    supplierName: '',
    orderNumber: '',
    invoiceNumber: '',
    materialList: '',
    quantity: ''
  }));
  const [findings, setFindings] = useState<Finding[]>([]);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [auditTimeline, setAuditTimeline] = useState<TimelineItem[]>([]);
  const [scenarios] = useState<Scenario[]>(defaultScenarios);
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(defaultScenarios[2]);
  const [latestReport, setLatestReport] = useState<Report>(defaultReport);
  const [mediaAsset, setMediaAsset] = useState<MediaAsset | null>(null);
  const [poDocument, setPoDocument] = useState<MediaAsset | null>(null);
  const [activeInputMode, setActiveInputMode] = useState<'live' | 'media'>('live');
  const [purchaseOrderDetails, setPurchaseOrderDetails] = useState<PurchaseOrderDetails>({
    supplierName: '',
    orderNumber: '',
    invoiceNumber: '',
    materialList: '',
    quantity: ''
  });
  const [purchaseOrderVerification, setPurchaseOrderVerification] = useState<PurchaseOrderVerification>(defaultPurchaseOrderVerification);
  const [preferredVoice, setPreferredVoice] = useState<string | undefined>(undefined);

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
    async function loadBestVoice() {
      try {
        const voices = await Speech.getAvailableVoicesAsync();
        if (!voices?.length) return;

        const preferred = voices.find((voice) => {
          return /female|samantha|alloy|aria|ira|serena|olivia|zira/i.test(voice.name ?? '')
            && /en(-|_)?.*/i.test(voice.language);
        })?.identifier
          || voices.find((voice) => /en(-|_)?.*/i.test(voice.language))?.identifier
          || voices[0]?.identifier;

        setPreferredVoice(preferred);
      } catch (error) {
        console.warn('Could not load TTS voices:', error);
      }
    }

    loadBestVoice();
  }, []);

  const buildFinding = (title: string, description: string, category: string, severity: Finding['severity'], source: Finding['source']) => ({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    description,
    category,
    severity,
    status: 'AI_SUGGESTED' as const,
    source,
    confidence: Number((Math.random() * 0.2 + 0.76).toFixed(2)),
    timestamp: now()
  });

  const updateChecklistItem = (itemId: string, status: ChecklistItem['status'], source: ChecklistItem['source']) => {
    setChecklist((current) => current.map((item) => item.id === itemId ? { ...item, status, source } : item));
  };

  const addTimelineEvent = (event: string) => {
    setAuditTimeline((current) => [{ id: `${Date.now()}-${current.length}`, event, timestamp: now() }, ...current]);
  };

  const makeEvidence = (title: string, severity: string) => ({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    severity,
    thumbnail: `https://picsum.photos/seed/${Date.now()}-${Math.random().toString(16).slice(2)}/300/300`
  });

  const addEvidence = (evidence: EvidenceItem) => {
    setEvidence((current) => [evidence, ...current]);
  };

  const updatePurchaseOrderDetails = (field: keyof PurchaseOrderDetails, value: string) => {
    setPurchaseOrderDetails((current) => {
      const next = { ...current, [field]: value };
      setChecklist(buildChecklistFromPO(next));
      return next;
    });
  };

  const uploadPoDocument = (asset: MediaAsset) => {
    setPoDocument(asset);
    const poSnapshot = inferPoProfile(asset);

    setPurchaseOrderDetails(poSnapshot);
    setChecklist(buildChecklistFromPO(poSnapshot));
    setPurchaseOrderVerification({
      supplierMatched: null,
      orderMatched: null,
      isVerified: false,
      message: 'PO document uploaded. Upload or capture site media to verify materials, supplier, PO number, and quantity against the delivery.'
    });
    addTimelineEvent('PO document uploaded and checklist regenerated from the uploaded PO profile.');
  };

  const verifyPurchaseOrderMatch = () => {
    if (!poDocument) {
      const result: PurchaseOrderVerification = {
        supplierMatched: null,
        orderMatched: null,
        isVerified: false,
        message: 'No PO has been uploaded yet. The verification cannot start until the supplier name, PO number, material list, and quantity are available from the PO or invoice.'
      };
      setPurchaseOrderVerification(result);
      setChecklist(buildChecklistFromPO(purchaseOrderDetails).map((item) => ({ ...item, status: 'FAILED' })));
      return result;
    }

    const hasEvidence = Boolean(mediaAsset && mediaAsset.uri);
    const requiredPoFields = [
      purchaseOrderDetails.supplierName,
      purchaseOrderDetails.orderNumber,
      purchaseOrderDetails.materialList,
      purchaseOrderDetails.quantity
    ].filter(Boolean);
    const hasRequiredPoData = requiredPoFields.length >= 4;
    const isPassScenario = selectedScenario.id === 'pass';
    const mismatchScenario = selectedScenario.id !== 'pass';

    if (!hasEvidence) {
      const result: PurchaseOrderVerification = {
        supplierMatched: null,
        orderMatched: null,
        isVerified: false,
        message: 'A PO is uploaded, but no site image, video, or live feed has been captured yet. The system is waiting for site evidence before checking supplier match, material match, quantity, and order accuracy.'
      };
      setPurchaseOrderVerification(result);
      setChecklist(buildChecklistFromPO(purchaseOrderDetails).map((item) => ({ ...item, status: 'FLAGGED' })));
      return result;
    }

    if (!hasRequiredPoData || mismatchScenario) {
      const result: PurchaseOrderVerification = {
        supplierMatched: false,
        orderMatched: false,
        isVerified: false,
        message: 'The system cannot approve this delivery. Supplier name, PO number, material list, quantity, or site evidence is incomplete or inconsistent with the uploaded PO, so the receiving inspection is rejected.'
      };
      setPurchaseOrderVerification(result);
      setChecklist(buildChecklistFromPO(purchaseOrderDetails).map((item) => ({ ...item, status: 'FAILED' })));
      addTimelineEvent('PO verification failed because the uploaded PO data or site evidence was incomplete or inconsistent.');
      return result;
    }

    if (!isPassScenario) {
      const result: PurchaseOrderVerification = {
        supplierMatched: false,
        orderMatched: false,
        isVerified: false,
        message: 'The site evidence does not match the uploaded PO. Supplier name, PO number, material list, quantity, or delivery condition is inconsistent with the document, so the receiving inspection should be rejected.'
      };
      setPurchaseOrderVerification(result);
      setChecklist(buildChecklistFromPO(purchaseOrderDetails).map((item) => ({ ...item, status: 'FAILED' })));
      addTimelineEvent('PO verification failed against the construction site evidence.');
      return result;
    }

    const result: PurchaseOrderVerification = {
      supplierMatched: true,
      orderMatched: true,
      isVerified: true,
      message: `The site evidence matches the uploaded PO. Supplier name, PO number, material list, quantity, and receiving condition are consistent with the current ${mediaAsset?.isVideo ? 'video' : 'image'} evidence, so the delivery is acceptable for approval.`
    };

    setPurchaseOrderVerification(result);
    setChecklist(buildChecklistFromPO(purchaseOrderDetails).map((item) => ({ ...item, status: 'PASSED' })));
    addTimelineEvent('PO verification passed against the current site evidence.');
    return result;
  };

  const inspectMedia = (asset: MediaAsset) => {
    setMediaAsset(asset);
    setActiveInputMode('media');
    setChecklist(buildChecklistFromPO(purchaseOrderDetails));
    addTimelineEvent(`Media inspection started for ${asset.type}.`);
    runAutoTest(asset);
  };

  const startLiveInspection = () => {
    setMediaAsset(null);
    setActiveInputMode('live');
    addTimelineEvent('Resumed live inspection.');
  };

  const synthesizeSpeech = (message: string) => {
    Speech.speak(message, {
      language: 'en-US',
      pitch: 1.05,
      rate: 0.9,
      volume: 1.0,
      voice: preferredVoice,
      onError: (error) => console.warn('TTS error:', error),
    });
  };

  const runAutoTest = (asset?: MediaAsset) => {
    const scenario = selectedScenario.id;
    const findingsBatch: Finding[] = [];
    const boxes: BoundingBox[] = [];

    const dynamicChecklist = buildChecklistFromPO(purchaseOrderDetails);
    const poResult = verifyPurchaseOrderMatch();

    if (!poResult.isVerified) {
      findingsBatch.push(buildFinding('PO Verification Failed', 'Supplier name, PO number, material list, or quantity is not confirmed against the uploaded evidence.', 'PO_VERIFICATION', 'HIGH', 'OCR'));
      setChecklist(dynamicChecklist.map((item) => ({ ...item, status: 'FAILED' })));
      addEvidence(makeEvidence('PO Verification Failed', 'HIGH'));
      addTimelineEvent('PO verification did not pass, so the inspection remains failed pending evidence match.');
      synthesizeSpeech('Inspection not approved. Supplier and order details must match the uploaded document before the test can pass.');
      setFindings(findingsBatch);
      setBoundingBoxes([]);
      return;
    }

    if (scenario === 'crushed') {
      findingsBatch.push(buildFinding('Crushed Crate Detected', 'Exterior frame compression and structural platen deformation.', 'DAMAGE', 'CRITICAL', 'AI_CV'));
      setChecklist(dynamicChecklist.map((item) => item.id.startsWith('po_') ? { ...item, status: 'FLAGGED' } : item));
      boxes.push({ id: 'box1', label: 'Crush Zone', severityClass: 'critical', ymin: 0.18, xmin: 0.12, ymax: 0.48, xmax: 0.72 });
      addEvidence(makeEvidence('Crushed Crate', 'CRITICAL'));
      addTimelineEvent('AI Auto-Test flagged outer crate integrity as FAILED.');
      synthesizeSpeech('AI Test Result: structural damage detected. Checklist item Outer Crate Integrity set to FAILED.');
    } else if (scenario === 'mismatch') {
      findingsBatch.push(buildFinding('PO Tag Mismatch', 'Heat number and supplier barcode do not align with manifest.', 'LABEL_OCR_MISMATCH', 'HIGH', 'OCR'));
      findingsBatch.push(buildFinding('Supplier Nameplate Mismatch', 'Detected supplier label mismatch against purchase order.', 'GENERAL', 'MEDIUM', 'OCR'));
      setChecklist(dynamicChecklist.map((item) => ({ ...item, status: 'FAILED' })));
      boxes.push({ id: 'box2', label: 'Mismatched Tag', severityClass: 'high', ymin: 0.23, xmin: 0.52, ymax: 0.42, xmax: 0.88 });
      addEvidence(makeEvidence('PO Tag Mismatch', 'HIGH'));
      addTimelineEvent('AI Auto-Test flagged supplier label verification as FAILED.');
      synthesizeSpeech('AI Test Result: PO label mismatch detected. Checklist item Supplier Nameplate and PO Barcode set to FAILED.');
    } else if (scenario === 'shortage') {
      findingsBatch.push(buildFinding('Quantity Shortage', 'Bundle count variance exceeds acceptable tolerance.', 'QUANTITY_DISCREPANCY', 'HIGH', 'AI_CV'));
      findingsBatch.push(buildFinding('Loose Strap', 'Transit strap security appears insufficient.', 'SAFETY_PACKAGING', 'MEDIUM', 'AI_CV'));
      setChecklist(dynamicChecklist.map((item) => ({ ...item, status: 'FLAGGED' })));
      boxes.push({ id: 'box3', label: 'Missing Bundle', severityClass: 'high', ymin: 0.35, xmin: 0.08, ymax: 0.6, xmax: 0.39 });
      addEvidence(makeEvidence('Quantity Discrepancy', 'HIGH'));
      addTimelineEvent('AI Auto-Test flagged physical count as FLAGGED.');
      synthesizeSpeech('AI Test Result: quantity shortage detected. Checklist item Quantity and Physical Count set to FLAGGED.');
    } else {
      findingsBatch.push(buildFinding('Delivery Verified', 'Shipment appears intact with valid supplier markings.', 'GENERAL', 'LOW', 'AI_CV'));
      setChecklist(dynamicChecklist.map((item) => ({ ...item, status: 'PASSED' })));
      boxes.push({ id: 'box4', label: 'Verified Load', severityClass: 'medium', ymin: 0.32, xmin: 0.2, ymax: 0.65, xmax: 0.78 });
      addEvidence(makeEvidence('Pristine Delivery', 'LOW'));
      addTimelineEvent('AI Auto-Test confirmed delivery pass across all checklist items.');
      synthesizeSpeech('AI Test Result: delivery pass confirmed. All checklist items updated to PASSED.');
    }

    if (asset) {
      addTimelineEvent(`Auto-Test completed on uploaded ${asset.type}.`);
    } else {
      addTimelineEvent('Auto-Test completed on live feed.');
    }

    setFindings(findingsBatch);
    setBoundingBoxes(boxes);
  };

  const activateScenario = (id: string) => {
    const scenario = scenarios.find((item) => item.id === id);
    if (scenario) {
      setSelectedScenario(scenario);
      setChecklist(buildChecklistFromPO(purchaseOrderDetails));
      setFindings([]);
      setEvidence([]);
      setBoundingBoxes([]);
      setPurchaseOrderVerification(defaultPurchaseOrderVerification);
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
    const verification = verifyPurchaseOrderMatch();
    const report = {
      summary: `Inspection completed for scenario ${selectedScenario.label}. ${findings.length} findings were logged with severity from ${findings.map((item) => item.severity).join(', ')}. Purchase order verification: ${verification.message}`,
      recommendations: findings.length
        ? findings.map((item) => `Review ${item.title} and confirm with supplier before release.`).join(' ')
        : 'No findings were detected during this run. Confirm visual inspection and retest if needed.',
      supplierRating: findings.some((item) => item.severity === 'CRITICAL') ? 'Poor' : findings.some((item) => item.severity === 'HIGH') ? 'Fair' : 'Good',
      emailDraft: `Subject: Inspection Discrepancy Notice\n\nSupplier: ${purchaseOrderDetails.supplierName || 'Not provided'}\nOrder Number: ${purchaseOrderDetails.orderNumber || 'Not provided'}\nInvoice Number: ${purchaseOrderDetails.invoiceNumber || 'Not provided'}\nVerification: ${verification.message}\n\nWe have completed a receiving inspection and identified the following issues: ${findings.length ? findings.map((item) => item.title).join(', ') : 'No significant issues detected'}. Please review and provide corrective action if required.`,
      checklist,
      findings,
      evidence,
      purchaseOrderVerification: verification
    };
    setLatestReport(report);
    addTimelineEvent('Inspection report synthesized.');
    synthesizeSpeech('Inspection report generation complete. Review the audit summary on the report tab.');
    return report;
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
      mediaAsset,
      poDocument,
      activeInputMode,
      purchaseOrderDetails,
      purchaseOrderVerification,
      inspectMedia,
      uploadPoDocument,
      startLiveInspection,
      activateScenario,
      toggleMic,
      toggleVoiceMode,
      updatePurchaseOrderDetails,
      verifyPurchaseOrderMatch,
      runAutoTest,
      startVoiceMode,
      generateReport,
      addEvidence
    }),
    [hudStats, boundingBoxes, voiceModeActive, checklist, findings, evidence, auditTimeline, selectedScenario, latestReport, mediaAsset, poDocument, activeInputMode, purchaseOrderDetails, purchaseOrderVerification]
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
