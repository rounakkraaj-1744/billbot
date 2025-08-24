import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { CheckCircle, Eye, X } from 'lucide-react-native';
import Animated, { FadeIn, SlideInUp, ZoomIn } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

interface SuccessModalProps {
  visible: boolean;
  onClose: () => void;
  onViewDashboard: () => void;
  violations: string[];
  analysisResult?: any;
}

export default function SuccessModal({ 
  visible, 
  onClose, 
  onViewDashboard, 
  violations,
  analysisResult 
}: SuccessModalProps) {
  const violationCount = violations?.length || 0;
  const hasViolations = violationCount > 0 && !violations.some(v => v.includes('No violations detected'));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        <BlurView intensity={20} style={styles.blurContainer}>
          <Animated.View 
            entering={ZoomIn.duration(400)}
            style={styles.modalContainer}
          >
            <LinearGradient
              colors={hasViolations ? ['#FF006E', '#C77DFF'] : ['#00D9FF', '#0099CC']}
              style={styles.modalGradient}
            >
              {/* Header */}
              <Animated.View entering={FadeIn.delay(200)} style={styles.modalHeader}>
                <View style={styles.iconContainer}>
                  <CheckCircle size={48} color="white" />
                </View>
                <Text style={styles.modalTitle}>
                  Analysis Complete!
                </Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <X size={20} color="white" />
                </TouchableOpacity>
              </Animated.View>

              {/* Content */}
              <Animated.View entering={SlideInUp.delay(300)} style={styles.modalContent}>
                <Text style={styles.statusText}>
                  Report submitted successfully
                </Text>

                <View style={styles.resultContainer}>
                  <View style={styles.resultRow}>
                    <Text style={styles.resultLabel}>Status:</Text>
                    <View style={[styles.statusBadge, { 
                      backgroundColor: hasViolations ? '#FF6B6B' : '#4ECDC4' 
                    }]}>
                      <Text style={styles.statusBadgeText}>
                        {hasViolations ? 'Violations Found' : 'Compliant'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.resultRow}>
                    <Text style={styles.resultLabel}>Issues detected:</Text>
                    <Text style={styles.resultValue}>{violationCount}</Text>
                  </View>
                </View>

                {/* Violations List */}
                {hasViolations && violations.length > 0 && (
                  <View style={styles.violationsContainer}>
                    <Text style={styles.violationsTitle}>Detected Issues:</Text>
                    {violations.slice(0, 3).map((violation, index) => (
                      <Animated.View 
                        key={index}
                        entering={FadeIn.delay(500 + index * 100)}
                        style={styles.violationItem}
                      >
                        <View style={styles.violationDot} />
                        <Text style={styles.violationText} numberOfLines={2}>
                          {violation}
                        </Text>
                      </Animated.View>
                    ))}
                    {violations.length > 3 && (
                      <Text style={styles.moreViolations}>
                        +{violations.length - 3} more issues
                      </Text>
                    )}
                  </View>
                )}

                {/* Action Buttons */}
                <View style={styles.buttonContainer}>
                  <TouchableOpacity 
                    onPress={onViewDashboard}
                    style={styles.primaryButton}
                  >
                    <LinearGradient
                      colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
                      style={styles.buttonGradient}
                    >
                      <Eye size={18} color="white" />
                      <Text style={styles.primaryButtonText}>View in Dashboard</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    onPress={onClose}
                    style={styles.secondaryButton}
                  >
                    <Text style={styles.secondaryButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </LinearGradient>
          </Animated.View>
        </BlurView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  blurContainer: {
    width: width * 0.9,
    maxWidth: 400,
    borderRadius: 25,
    overflow: 'hidden',
  },
  modalContainer: {
    width: '100%',
  },
  modalGradient: {
    padding: 0,
  },
  modalHeader: {
    alignItems: 'center',
    paddingTop: 30,
    paddingHorizontal: 25,
    paddingBottom: 20,
    position: 'relative',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: 'white',
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    paddingHorizontal: 25,
    paddingVertical: 30,
  },
  statusText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
  },
  resultContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 15,
    padding: 20,
    marginBottom: 25,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
  },
  resultValue: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#FF006E',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: 'white',
  },
  violationsContainer: {
    marginBottom: 25,
  },
  violationsTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: '#333',
    marginBottom: 15,
  },
  violationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  violationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF006E',
    marginTop: 6,
    marginRight: 12,
  },
  violationText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: '#666',
    lineHeight: 18,
  },
  moreViolations: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#999',
    fontStyle: 'italic',
    marginTop: 5,
  },
  buttonContainer: {
    gap: 15,
  },
  primaryButton: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  primaryButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: 'white',
    marginLeft: 8,
  },
  secondaryButton: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#666',
  },
});