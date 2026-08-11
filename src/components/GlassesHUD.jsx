import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useInspection } from '../services/inspectionService.js';

const window = Dimensions.get('window');

export function GlassesHUD() {
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [cameraType, setCameraType] = useState(CameraType.back);
  const { hudStats, boundingBoxes, voiceModeActive, toggleMic, toggleVoiceMode, runAutoTest, selectedScenario } = useInspection();

  useEffect(() => {
    requestPermission();
  }, []);

  if (!permission?.granted) {
    return (
      <View style={styles.permissionOverlay}>
        <Text style={styles.permissionText}>Camera permission is required to run Sightline AI.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera style={styles.camera} type={cameraType} ratio="16:9">
        <View style={styles.overlay}> 
          <View style={styles.telemetryBar}>
            <Text style={styles.telemetryText}>FPS: {hudStats.fps}</Text>
            <Text style={styles.telemetryText}>Lens: {hudStats.streamStatus}</Text>
            <Text style={styles.telemetryText}>Battery: {hudStats.battery}</Text>
            <Text style={[styles.telemetryText, voiceModeActive ? styles.voiceActive : styles.voiceIdle]}>{voiceModeActive ? 'VOICE ACTIVE' : 'VOICE IDLE'}</Text>
          </View>
          <View style={styles.boundingBoxLayer} pointerEvents="none">
            {boundingBoxes.map((box) => (
              <View key={box.id} style={[styles.boundingBox, styles[box.severityClass], {
                top: `${box.ymin * 100}%`,
                left: `${box.xmin * 100}%`,
                width: `${(box.xmax - box.xmin) * 100}%`,
                height: `${(box.ymax - box.ymin) * 100}%`
              }]}> 
                <Text style={styles.boxLabel}>{box.label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.controlBar}>
            <TouchableOpacity style={styles.controlButton} onPress={toggleMic}>
              <Ionicons name="mic" size={18} color="#f8fafc" />
              <Text style={styles.controlLabel}>Mic</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton} onPress={toggleVoiceMode}>
              <Ionicons name={voiceModeActive ? 'radio' : 'radio-outline'} size={18} color="#f8fafc" />
              <Text style={styles.controlLabel}>Voice AI</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton} onPress={runAutoTest}>
              <Ionicons name="flash" size={18} color="#f8fafc" />
              <Text style={styles.controlLabel}>Auto-Test</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton} onPress={() => {}}>
              <Ionicons name="reader" size={18} color="#f8fafc" />
              <Text style={styles.controlLabel}>OCR</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.scenarioBadge}>
            <Text style={styles.badgeText}>{selectedScenario.label}</Text>
          </View>
        </View>
      </Camera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#020617' },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'space-between' },
  permissionOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#020617' },
  permissionText: { color: '#cbd5e1', padding: 20, textAlign: 'center' },
  telemetryBar: { position: 'absolute', top: 16, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', padding: 12, backgroundColor: 'rgba(15, 23, 42, 0.8)', borderRadius: 16, borderColor: '#0f172a', borderWidth: 1 },
  telemetryText: { color: '#e2e8f0', fontSize: 12, fontFamily: 'Menlo' },
  voiceActive: { color: '#22c55e' },
  voiceIdle: { color: '#94a3b8' },
  boundingBoxLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  boundingBox: { position: 'absolute', borderWidth: 2, borderRadius: 10, padding: 4 },
  boxLabel: { color: '#f8fafc', fontSize: 10, fontFamily: 'Menlo', backgroundColor: 'rgba(15, 23, 42, 0.75)', paddingHorizontal: 4, borderRadius: 4, overflow: 'hidden' },
  critical: { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.18)' },
  high: { borderColor: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.18)' },
  medium: { borderColor: '#22c55e', backgroundColor: 'rgba(34, 197, 94, 0.18)' },
  controlBar: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, margin: 16, backgroundColor: 'rgba(15, 23, 42, 0.88)', borderRadius: 18, borderWidth: 1, borderColor: '#334155' },
  controlButton: { alignItems: 'center', flex: 1 },
  controlLabel: { color: '#cbd5e1', fontSize: 11, marginTop: 4 },
  scenarioBadge: { position: 'absolute', bottom: 18, left: 16, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: 'rgba(2, 6, 23, 0.9)', borderRadius: 16, borderColor: '#0891b2', borderWidth: 1 },
  badgeText: { color: '#81e6d9', fontWeight: '700' }
});
