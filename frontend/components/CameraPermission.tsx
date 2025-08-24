import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Camera } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

interface CameraPermissionProps {
  onRequestPermission: () => void;
}

export default function CameraPermission({ onRequestPermission }: CameraPermissionProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View entering={FadeIn.duration(800)} style={styles.content}>
        <BlurView intensity={20} style={[styles.card, { backgroundColor: colors.surface + '80' }]}>
          <Animated.View entering={ZoomIn.delay(400).duration(600)}>
            <Camera size={64} color={colors.primary} />
          </Animated.View>
          
          <Text style={[styles.title, { color: colors.text }]}>Camera Access Required</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            We need camera access to capture billboard images for analysis and reporting
          </Text>
          
          <TouchableOpacity onPress={onRequestPermission} style={styles.button}>
            <LinearGradient colors={['#FF006E', '#C77DFF']} style={styles.buttonGradient}>
              <Text style={styles.buttonText}>Grant Camera Access</Text>
            </LinearGradient>
          </TouchableOpacity>
        </BlurView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    width: '100%',
    maxWidth: 350,
  },
  card: {
    padding: 40,
    borderRadius: 25,
    alignItems: 'center',
    overflow: 'hidden',
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  button: {
    borderRadius: 15,
    overflow: 'hidden',
    width: '100%',
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
});