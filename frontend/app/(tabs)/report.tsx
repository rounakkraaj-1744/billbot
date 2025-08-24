import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, TextInput, Dimensions, Platform } from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Camera, Video, Eclipse as Flip, MapPin, Send, X } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, SlideInUp, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import SuccessModal from '../../components/SuccessModal'; // You'll need to create this file
import ReportStorageService from '../../services/ReportStorageService'; // You'll need to create this file

const { width, height } = Dimensions.get('window');

// API Configuration
const API_BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost:8000' 
  : 'http://192.168.29.118:8000'; // Replace with your actual IP

export default function ReportScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState<boolean>(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [mediaType, setMediaType] = useState<'photo' | 'video'>('photo');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [location, setLocation] = useState<any>(null);
  const [capturedMedia, setCapturedMedia] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const cameraRef = useRef<any>(null);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    requestLocationPermission();
    getCurrentLocation();
  }, []);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocationPermission(status === 'granted');
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const hapticFeedback = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const toggleCameraFacing = () => {
    hapticFeedback();
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const toggleMediaType = () => {
    hapticFeedback();
    setMediaType(current => current === 'photo' ? 'video' : 'photo');
  };

  const captureMedia = async () => {
    hapticFeedback();
    if (mediaType === 'photo') {
      const result = await cameraRef.current?.takePictureAsync();
      setCapturedMedia(result?.uri);
    } else {
      if (isRecording) {
        cameraRef.current?.stopRecording();
        setIsRecording(false);
        clearInterval(intervalRef.current);
        setRecordingTime(0);
      } else {
        setIsRecording(true);
        setRecordingTime(0);
        intervalRef.current = setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);
        const result = await cameraRef.current?.recordAsync();
        setCapturedMedia(result?.uri);
      }
    }
  };

  const submitReport = async () => {
    if (!capturedMedia) {
      Alert.alert('Error', 'Please capture a photo or video first');
      return;
    }

    setIsSubmitting(true);
    hapticFeedback();

    try {
      console.log('Submitting report for:', capturedMedia);

      // First, save the report as "analyzing" status
      const newReport = await ReportStorageService.addReport({
        status: 'analyzing',
        violations: ['Analysis in progress...'],
        location: location ? 
          ReportStorageService.formatLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude
          }) : 'Location unavailable',
        coordinates: location ? {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        } : undefined,
        description: description.trim() || undefined,
      });

      // Create FormData for API call
      const formData = new FormData();
      const fileExtension = mediaType === 'photo' ? 'jpg' : 'mp4';
      const fileName = `billboard_${Date.now()}.${fileExtension}`;
      
      const fileObject = {
        uri: capturedMedia,
        type: mediaType === 'photo' ? 'image/jpeg' : 'video/mp4',
        name: fileName,
      } as any;

      formData.append('file', fileObject);
      console.log('Uploading to:', `${API_BASE_URL}/analyze`);

      // Submit to backend
      const response = await fetch(`${API_BASE_URL}/analyze`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error:', errorText);
        
        // Update report with error status
        await ReportStorageService.updateReport(newReport.id, {
          status: 'pending',
          violations: ['Analysis failed - pending manual review']
        });
        
        throw new Error(`Server returned ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('Analysis result:', result);
      
      if (result.ok) {
        const violations = result.violations || ['No violations detected'];
        
        // Determine status based on violations
        const hasViolations = violations.some((v: string) => 
          !v.includes('No violations detected') && 
          !v.includes('compliant')
        );
        
        // Update the report with final results
        await ReportStorageService.updateReport(newReport.id, {
          status: hasViolations ? 'flagged' : 'verified',
          violations,
          imageUrl: result.image?.original,
          redactedImageUrl: result.image?.redacted,
          analysisResult: result
        });

        // Show success modal
        setAnalysisResult({ ...result, reportId: newReport.id });
        setShowSuccessModal(true);
        
      } else {
        throw new Error(result.error || 'Failed to analyze image');
      }
    } catch (error:any) {
      console.error('Submit error:', error);
      
      let errorMessage = 'Failed to submit report. Please try again.';
      
      if (error.message.includes('Network request failed')) {
        errorMessage = 'Network error. Please check your connection and ensure the backend server is running.';
      } else if (error.message.includes('500')) {
        errorMessage = 'Server error during analysis. Please try again.';
      } else if (error.message.includes('413')) {
        errorMessage = 'File too large. Please try with a smaller image.';
      } else if (error.message.includes('400')) {
        errorMessage = 'Invalid file format. Please use JPG, PNG, or similar image formats.';
      }
      
      Alert.alert('Upload Error', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setCapturedMedia(null);
    setDescription('');
    setRecordingTime(0);
    setAnalysisResult(null);
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    resetForm();
  };

  const handleViewDashboard = () => {
    setShowSuccessModal(false);
    resetForm();
    router.push('/dashboard');
  };

  // Test API connection
  const testConnection = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const result = await response.json();
      Alert.alert('Connection Test', result.ok ? 'Backend is reachable!' : 'Backend responded with error');
    } catch (error) {
      Alert.alert('Connection Test', 'Cannot reach backend server. Please check the URL and ensure the server is running.');
    }
  };

  if (!permission) {
    return (
      <View style={[styles.permissionContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.permissionText, { color: colors.text }]}>Loading camera permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.permissionContainer, { backgroundColor: colors.background }]}>
        <BlurView intensity={20} style={styles.permissionCard}>
          <Camera size={64} color={colors.primary} />
          <Text style={[styles.permissionTitle, { color: colors.text }]}>Camera Access Required</Text>
          <Text style={[styles.permissionDescription, { color: colors.textSecondary }]}>
            We need camera access to capture billboard images for analysis
          </Text>
          <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
            <LinearGradient colors={['#FF006E', '#C77DFF']} style={styles.buttonGradient}>
              <Text style={styles.permissionButtonText}>Grant Permission</Text>
            </LinearGradient>
          </TouchableOpacity>
        </BlurView>
      </View>
    );
  }

  if (capturedMedia) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Animated.View entering={SlideInUp} style={styles.previewContainer}>
          <View style={styles.previewHeader}>
            <TouchableOpacity onPress={resetForm} style={styles.backButton}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.previewTitle, { color: colors.text }]}>Review & Submit</Text>
            <TouchableOpacity onPress={testConnection} style={styles.testButton}>
              <Text style={[styles.testButtonText, { color: colors.primary }]}>Test</Text>
            </TouchableOpacity>
          </View>

          <BlurView intensity={15} style={[styles.previewCard, { backgroundColor: colors.surface + '80' }]}>
            <View style={styles.locationInfo}>
              <MapPin size={16} color={colors.primary} />
              <Text style={[styles.locationText, { color: colors.textSecondary }]}>
                {location ? `${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)}` : 'Getting location...'}
              </Text>
            </View>

            <TextInput
              style={[styles.descriptionInput, { color: colors.text, borderColor: colors.border }]}
              placeholder="Add a description (optional)"
              placeholderTextColor={colors.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <TouchableOpacity 
              onPress={submitReport}
              disabled={isSubmitting}
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            >
              <LinearGradient 
                colors={isSubmitting ? ['#666', '#444'] : ['#00D9FF', '#0099CC']} 
                style={styles.buttonGradient}
              >
                <Send size={20} color="white" />
                <Text style={styles.submitButtonText}>
                  {isSubmitting ? 'Analyzing...' : 'Submit Report'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <Text style={[styles.apiInfo, { color: colors.textSecondary }]}>
              API: {API_BASE_URL}
            </Text>
          </BlurView>
        </Animated.View>

        {/* Success Modal */}
        <SuccessModal
          visible={showSuccessModal}
          onClose={handleSuccessModalClose}
          onViewDashboard={handleViewDashboard}
          violations={analysisResult?.violations || []}
          analysisResult={analysisResult}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView 
        ref={cameraRef}
        style={styles.camera} 
        facing={facing}
        mode={mediaType}
      >
        {/* Header Controls */}
        <Animated.View entering={FadeIn} style={styles.cameraHeader}>
          <BlurView intensity={20} style={styles.headerBlur}>
            <TouchableOpacity onPress={toggleMediaType} style={styles.mediaToggle}>
              {mediaType === 'photo' ? (
                <Camera size={20} color="white" />
              ) : (
                <Video size={20} color="white" />
              )}
              <Text style={styles.mediaToggleText}>
                {mediaType === 'photo' ? 'Photo' : 'Video'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={toggleCameraFacing} style={styles.flipButton}>
              <Flip size={20} color="white" />
            </TouchableOpacity>
          </BlurView>
        </Animated.View>

        {/* Location Overlay */}
        {location && (
          <Animated.View entering={FadeIn.delay(500)} style={styles.locationOverlay}>
            <BlurView intensity={15} style={styles.locationCard}>
              <MapPin size={14} color="#00D9FF" />
              <Text style={styles.coordsText}>
                {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
              </Text>
            </BlurView>
          </Animated.View>
        )}

        {/* Recording Timer */}
        {isRecording && (
          <Animated.View entering={ZoomIn} style={styles.recordingOverlay}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>
              {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
            </Text>
          </Animated.View>
        )}

        {/* Capture Controls */}
        <View style={styles.captureControls}>
          <TouchableOpacity 
            onPress={captureMedia}
            style={[
              styles.captureButton,
              isRecording && styles.recordingButton
            ]}
          >
            <View style={[
              styles.captureButtonInner,
              isRecording && styles.recordingButtonInner
            ]} />
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionCard: {
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    maxWidth: 300,
  },
  permissionTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  permissionDescription: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  permissionButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  permissionText: {
    fontSize: 18,
    fontFamily: 'Inter-Regular',
  },
  camera: {
    flex: 1,
  },
  cameraHeader: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  headerBlur: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 25,
    overflow: 'hidden',
  },
  mediaToggle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mediaToggleText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 8,
  },
  flipButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationOverlay: {
    position: 'absolute',
    top: 120,
    right: 20,
    zIndex: 10,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    overflow: 'hidden',
  },
  coordsText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    marginLeft: 6,
  },
  recordingOverlay: {
    position: 'absolute',
    top: 180,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF006E',
    marginRight: 8,
  },
  recordingText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
  captureControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
  },
  recordingButton: {
    backgroundColor: 'rgba(255, 0, 110, 0.3)',
  },
  recordingButtonInner: {
    borderRadius: 10,
    backgroundColor: '#FF006E',
  },
  previewContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  testButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  testButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  previewCard: {
    margin: 20,
    padding: 25,
    borderRadius: 20,
    overflow: 'hidden',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    borderRadius: 10,
  },
  locationText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginLeft: 8,
  },
  descriptionInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 25,
  },
  submitButton: {
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 15,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 10,
  },
  apiInfo: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    marginTop: 10,
  },
});