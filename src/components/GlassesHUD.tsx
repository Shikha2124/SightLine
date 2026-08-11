import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image, TextInput, Platform } from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import { Video, ResizeMode } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import { useInspection } from '../services/inspectionService';

const window = Dimensions.get('window');

export function GlassesHUD() {
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = ImagePicker.useMediaLibraryPermissions();
  const [cameraType, setCameraType] = useState(CameraType.front);
  const [selectedMedia, setSelectedMedia] = useState<{ uri: string; isVideo: boolean } | null>(null);
  const [questionText, setQuestionText] = useState('');
  const [assistantReply, setAssistantReply] = useState<string | null>(null);
  const { hudStats, boundingBoxes, voiceModeActive, toggleMic, toggleVoiceMode, runAutoTest, selectedScenario, addEvidence, inspectMedia, startLiveInspection, activeInputMode, mediaAsset } = useInspection();

  useEffect(() => {
    (async () => {
      await requestPermission();
      await requestMediaPermission();
    })();
  }, []);

  const pickMedia = async () => {
    if (mediaPermission?.status !== 'granted') {
      const requestResult = await requestMediaPermission();
      if (requestResult.status !== 'granted') {
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: false,
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      if (asset.uri) {
        const isVideo = asset.type === 'video';
        const evidence = {
          id: `${Date.now()}`,
          title: isVideo ? 'Video evidence' : 'Photo evidence',
          severity: 'USER',
          thumbnail: asset.uri,
        };
        setSelectedMedia({ uri: asset.uri, isVideo });
        addEvidence(evidence);
        inspectMedia({ uri: asset.uri, isVideo, type: isVideo ? 'video' : 'photo' });
      }
    }
  };

  const askAiQuestion = () => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const normalized = trimmed.toLowerCase();
    let reply = 'I am listening. Please provide a specific inspection question about damage, quantity, or supplier information.';

    if (normalized.includes('damage')) {
      reply = 'I am analyzing the frame for structural damage. The current scenario checks the crate corners and frame integrity.';
    } else if (normalized.includes('quantity') || normalized.includes('count')) {
      reply = 'I am verifying bundle counts and shipment quantity. Please upload a photo of the tags or counts for more accurate results.';
    } else if (normalized.includes('supplier') || normalized.includes('tag') || normalized.includes('ocr')) {
      reply = 'I can help confirm supplier nameplate and PO tag validity. Use the upload option to send a close-up image of the label.';
    } else if (normalized.includes('status') || normalized.includes('report')) {
      reply = 'The inspection status is active. Generate a PDF report at the end to share your findings.';
    }

    setAssistantReply(reply);
    setQuestionText('');
    Speech.speak(reply, { language: 'en-US', pitch: 1.0, rate: 1.0 });
  };

  const toggleCamera = () => {
    setCameraType((prev) => (prev === CameraType.back ? CameraType.front : CameraType.back));
  };

  if (!permission?.granted) {
    return (
      <View style={styles.permissionOverlay}>
        <Text style={styles.permissionText}>Camera permission is required to run Sightline AI.</Text>
      </View>
    );
  }

  const renderVideoPlayer = (uri: string, style: any, shouldAutoplay = false) => {
    if (Platform.OS === 'web') {
      return (
        <video
          src={uri}
          controls
          autoPlay={shouldAutoplay}
          muted={!shouldAutoplay}
          loop={shouldAutoplay}
          style={{ width: '100%', height: '100%', objectFit: 'cover', backgroundColor: '#020617' }}
        />
      );
    }

    return (
      <Video
        source={{ uri }}
        style={style}
        shouldPlay={shouldAutoplay}
        resizeMode={ResizeMode.COVER}
        useNativeControls
        isLooping={shouldAutoplay}
      />
    );
  };

  const renderMediaPreviewBlock = () => {
    if (!mediaAsset) return null;

    return (
      <View style={styles.mediaLayer}>
        {mediaAsset.isVideo ? renderVideoPlayer(mediaAsset.uri, styles.previewVideoLarge, true) : (
          <Image source={{ uri: mediaAsset.uri }} style={styles.previewImageLarge} resizeMode="cover" />
        )}
      </View>
    );
  };

  const renderOverlayContent = () => (
    <>
      {activeInputMode === 'media' && mediaAsset ? (
        <View style={styles.mediaBanner}>
          <Text style={styles.mediaBannerText}>Inspecting uploaded media only — live camera paused.</Text>
        </View>
      ) : null}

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
        <TouchableOpacity style={styles.controlButton} onPress={toggleCamera}>
          <Ionicons name="camera-reverse" size={18} color="#f8fafc" />
          <Text style={styles.controlLabel}>Flip</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={toggleMic}>
          <Ionicons name="mic" size={18} color="#f8fafc" />
          <Text style={styles.controlLabel}>Mic</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={toggleVoiceMode}>
          <Ionicons name={voiceModeActive ? 'radio' : 'radio-outline'} size={18} color="#f8fafc" />
          <Text style={styles.controlLabel}>Voice AI</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={() => runAutoTest(mediaAsset ?? undefined)}>
          <Ionicons name="flash" size={18} color="#f8fafc" />
          <Text style={styles.controlLabel}>Auto-Test</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={pickMedia}>
          <Ionicons name="images" size={18} color="#f8fafc" />
          <Text style={styles.controlLabel}>Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={startLiveInspection}>
          <Ionicons name="eye" size={18} color="#f8fafc" />
          <Text style={styles.controlLabel}>Live</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.aiQuestionBox}>
        <TextInput
          value={questionText}
          onChangeText={setQuestionText}
          placeholder="Ask Sightline AI a question"
          placeholderTextColor="#94a3b8"
          style={styles.questionInput}
          returnKeyType="send"
          onSubmitEditing={askAiQuestion}
        />
        <TouchableOpacity style={styles.askButton} onPress={askAiQuestion}>
          <Ionicons name="chatbubble-ellipses" size={18} color="#f8fafc" />
        </TouchableOpacity>
      </View>
      {assistantReply ? (
        <View style={styles.assistantReply}>
          <Text style={styles.replyText}>{assistantReply}</Text>
        </View>
      ) : null}
      {selectedMedia ? (
        <View style={styles.mediaPreview}>
          {selectedMedia.isVideo ? renderVideoPlayer(selectedMedia.uri, styles.videoPreview, false) : (
            <Image source={{ uri: selectedMedia.uri }} style={styles.previewImage} resizeMode="cover" />
          )}
          <Text style={styles.previewLabel}>{selectedMedia.isVideo ? 'Selected video evidence' : 'Selected photo evidence'}</Text>
        </View>
      ) : null}
      <View style={styles.scenarioBadge}>
        <Text style={styles.badgeText}>{selectedScenario.label}</Text>
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      {activeInputMode === 'live' ? (
        <Camera style={styles.camera} type={cameraType}>
          <View style={styles.overlay}>{renderOverlayContent()}</View>
        </Camera>
      ) : (
        <View style={styles.camera}>
          <View style={styles.overlay}>
            {renderOverlayContent()}
            {renderMediaPreviewBlock()}
          </View>
        </View>
      )}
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
  controlBar: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, margin: 16, backgroundColor: 'rgba(15, 23, 42, 0.88)', borderRadius: 18, borderWidth: 1, borderColor: '#334155', zIndex: 5 },
  mediaBanner: { position: 'absolute', top: 16, left: 16, right: 16, padding: 12, backgroundColor: '#0f172a', borderRadius: 16, borderWidth: 1, borderColor: '#2563eb', marginBottom: 12, zIndex: 6 },
  mediaBannerText: { color: '#93c5fd', fontSize: 12, textAlign: 'center' },
  mediaLayer: { position: 'absolute', top: 84, left: 16, right: 16, bottom: 16, borderRadius: 18, borderWidth: 1, borderColor: '#334155', overflow: 'hidden', backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center', zIndex: 4 },
  mediaPreviewText: { color: '#cbd5e1', fontSize: 14 },
  previewImageLarge: { width: '100%', height: '100%' },
  controlButton: { alignItems: 'center', flex: 1 },
  controlLabel: { color: '#cbd5e1', fontSize: 11, marginTop: 4 },
  scenarioBadge: { position: 'absolute', bottom: 18, left: 16, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: 'rgba(2, 6, 23, 0.9)', borderRadius: 16, borderColor: '#0891b2', borderWidth: 1 },
  badgeText: { color: '#81e6d9', fontWeight: '700' },
  aiQuestionBox: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginHorizontal: 16, marginBottom: 12, backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: 16, borderWidth: 1, borderColor: '#334155' },
  questionInput: { flex: 1, color: '#e2e8f0', fontSize: 12, paddingVertical: Platform.OS === 'web' ? 10 : 6, paddingHorizontal: 12, backgroundColor: '#020617', borderRadius: 14, borderWidth: 1, borderColor: '#334155' },
  askButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#0f766e', justifyContent: 'center', alignItems: 'center' },
  assistantReply: { marginHorizontal: 16, padding: 12, borderRadius: 16, backgroundColor: 'rgba(2, 6, 23, 0.9)', borderWidth: 1, borderColor: '#1f2937' },
  replyText: { color: '#e2e8f0', fontSize: 12, lineHeight: 18 },
  mediaPreview: { position: 'absolute', bottom: 80, left: 16, width: 120, height: 80, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#334155', backgroundColor: '#020617' },
  previewImage: { width: '100%', height: '100%' },
  videoPreview: { width: '100%', height: '100%' },
  previewVideoLarge: { width: '100%', height: '100%' },
  previewLabel: { position: 'absolute', bottom: 4, left: 4, right: 4, color: '#e2e8f0', fontSize: 10, fontFamily: 'Menlo', backgroundColor: 'rgba(15, 23, 42, 0.7)', paddingHorizontal: 4, borderRadius: 6 }
});
