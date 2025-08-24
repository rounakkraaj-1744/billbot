import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { ZoomIn, withRepeat, withTiming, useAnimatedStyle } from 'react-native-reanimated';

interface RecordingTimerProps {
  recordingTime: number;
}

export default function RecordingTimer({ recordingTime }: RecordingTimerProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withRepeat(withTiming(0.3, { duration: 500 }), -1, true),
  }));

  return (
    <Animated.View entering={ZoomIn} style={styles.container}>
      <Animated.View style={[styles.recordingDot, animatedStyle]} />
      <Text style={styles.recordingText}>
        {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});