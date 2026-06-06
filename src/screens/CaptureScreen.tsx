import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, spacing, borderRadius, typography, shadows } from '../theme';
import { RootStackParamList } from '../types';
import { apiService, storageService } from '../services/api';

type CaptureScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

type IdentificationMode = 'audio' | 'visual';

export const CaptureScreen: React.FC = () => {
  const navigation = useNavigation<CaptureScreenNavigationProp>();
  
  const [mode, setMode] = useState<IdentificationMode>('audio');
  const [isRecording, setIsRecording] = useState(false);
  const [isIdentifying, setIsIdentifying] = useState(false);
  
  const recordingRef = useRef<Audio.Recording | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const micPermissionResult = Audio.usePermissions();
  const micStatus = micPermissionResult[0]?.status;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => {
      pulseAnim.setValue(1);
    };
  }, []);

  const startAudioRecording = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      recordingRef.current = recording;
      setIsRecording(true);

      setTimeout(async () => {
        await stopAudioRecording();
      }, 8000);
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start audio recording');
    }
  };

  const stopAudioRecording = async () => {
    if (!recordingRef.current) return;

    try {
      setIsRecording(false);
      setIsIdentifying(true);
      
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;

      if (uri) {
        const result = await apiService.identifyAudio(uri);
        await storageService.addToHistory({
          title: result.title,
          type: result.type,
          poster_url: result.poster_url,
          type_of_identification: 'audio',
        });
        navigation.navigate('Result', { result });
      }
    } catch (error) {
      console.error('Identification failed:', error);
      Alert.alert(
        'Identification Failed',
        error instanceof Error ? error.message : 'Could not identify the content. Please try again.'
      );
    } finally {
      setIsIdentifying(false);
    }
  };

  const captureImage = async () => {
    if (!cameraRef.current) return;

    try {
      setIsIdentifying(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });

      if (photo?.uri) {
        const result = await apiService.identifyVisual(photo.uri);
        await storageService.addToHistory({
          title: result.title,
          type: result.type,
          poster_url: result.poster_url,
          type_of_identification: 'visual',
        });
        navigation.navigate('Result', { result });
      }
    } catch (error) {
      console.error('Visual identification failed:', error);
      Alert.alert(
        'Identification Failed',
        error instanceof Error ? error.message : 'Could not identify the content. Please try again.'
      );
    } finally {
      setIsIdentifying(false);
    }
  };

  const renderAudioMode = () => (
    <View style={styles.audioContainer}>
      <View style={styles.audioVisualizer}>
        <Animated.View
          style={[
            styles.recordingIndicator,
            {
              transform: [{ scale: pulseAnim }],
              opacity: isRecording ? 1 : 0.3,
            },
          ]}
        />
        <Text style={styles.instructionText}>
          {isRecording
            ? 'Listening... 8 seconds'
            : isIdentifying
            ? 'Identifying...'
            : 'Tap to identify by audio'}
        </Text>
      </View>
      
      <TouchableOpacity
        style={[styles.captureButton, isRecording && styles.captureButtonActive]}
        onPress={isRecording ? stopAudioRecording : startAudioRecording}
        disabled={isIdentifying}
        activeOpacity={0.7}
      >
        {isIdentifying ? (
          <ActivityIndicator color={colors.text} size="large" />
        ) : (
          <View
            style={[
              styles.captureButtonInner,
              isRecording && styles.captureButtonInnerActive,
            ]}
          />
        )}
      </TouchableOpacity>
    </View>
  );

  const renderVisualMode = () => (
    <View style={styles.cameraContainer}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
      >
        <View style={styles.cameraOverlay}>
          <Text style={styles.cameraInstruction}>
            Point at TV screen and tap to capture
          </Text>
        </View>
      </CameraView>
      
      <TouchableOpacity
        style={styles.captureButton}
        onPress={captureImage}
        disabled={isIdentifying}
        activeOpacity={0.7}
      >
        {isIdentifying ? (
          <ActivityIndicator color={colors.text} size="large" />
        ) : (
          <View style={styles.captureButtonInner} />
        )}
      </TouchableOpacity>
    </View>
  );

  if (!cameraPermission?.granted || micStatus !== 'granted') {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionTitle}>Permissions Required</Text>
        <Text style={styles.permissionText}>
          We need camera and microphone access to identify TV content.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={async () => {
            await requestCameraPermission();
          }}
        >
          <Text style={styles.permissionButtonText}>Grant Permissions</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.modeSelector}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'audio' && styles.modeButtonActive]}
          onPress={() => setMode('audio')}
        >
          <Text
            style={[
              styles.modeButtonText,
              mode === 'audio' && styles.modeButtonTextActive,
            ]}
          >
            Audio
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'visual' && styles.modeButtonActive]}
          onPress={() => setMode('visual')}
        >
          <Text
            style={[
              styles.modeButtonText,
              mode === 'visual' && styles.modeButtonTextActive,
            ]}
          >
            Camera
          </Text>
        </TouchableOpacity>
      </View>

      {mode === 'audio' ? renderAudioMode() : renderVisualMode()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modeSelector: {
    flexDirection: 'row',
    margin: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xs,
  },
  modeButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.md,
  },
  modeButtonActive: {
    backgroundColor: colors.primary,
  },
  modeButtonText: {
    ...typography.body,
    color: colors.textMuted,
    fontWeight: '600',
  },
  modeButtonTextActive: {
    color: colors.text,
  },
  audioContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  audioVisualizer: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  recordingIndicator: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.error,
    marginBottom: spacing.lg,
  },
  instructionText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: colors.primary,
    ...shadows.medium,
  },
  captureButtonActive: {
    borderColor: colors.error,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
  },
  captureButtonInnerActive: {
    backgroundColor: colors.error,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  cameraInstruction: {
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  permissionTitle: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  permissionText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  permissionButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  permissionButtonText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
});