import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { MapPin } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

interface LocationInfoProps {
  location: any;
}

export default function LocationInfo({ location }: LocationInfoProps) {
  if (!location) return null;

  return (
    <Animated.View entering={FadeIn.delay(300)} style={styles.container}>
      <BlurView intensity={15} style={styles.card}>
        <MapPin size={14} color="#00D9FF" />
        <Text style={styles.coordsText}>
          {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
        </Text>
      </BlurView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 120,
    right: 20,
    zIndex: 10,
  },
  card: {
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
});