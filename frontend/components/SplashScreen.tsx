import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSequence,
  withDelay,
  Easing
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const logoScale = useSharedValue(0);
  const logoRotation = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const waveOpacity = useSharedValue(0);

  useEffect(() => {
    // Logo animation
    logoScale.value = withSequence(
      withTiming(1.2, { duration: 800, easing: Easing.out(Easing.back()) }),
      withTiming(1, { duration: 200 })
    );

    logoRotation.value = withTiming(360, { duration: 1500, easing: Easing.out(Easing.cubic) });

    // Wave effect
    waveOpacity.value = withDelay(
      500,
      withTiming(1, { duration: 500 })
    );

    // Text animation
    textOpacity.value = withDelay(
      1200,
      withTiming(1, { duration: 800 })
    );
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotation.value}deg` }
    ],
  }));

  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [
      { translateY: withTiming(textOpacity.value === 1 ? 0 : 30, { duration: 800 }) }
    ],
  }));

  const waveAnimatedStyle = useAnimatedStyle(() => ({
    opacity: waveOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FF006E', '#8B5CF6', '#00D9FF']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Animated Wave Background */}
        <Animated.View style={[styles.wave, waveAnimatedStyle]}>
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.1)', 'transparent']}
            style={styles.waveGradient}
          />
        </Animated.View>

        {/* Logo */}
        <View style={styles.logoContainer}>
          <Animated.View style={[styles.logo, logoAnimatedStyle]}>
            <Text style={styles.logoEmoji}>🚩</Text>
          </Animated.View>
        </View>

        {/* Text */}
        <Animated.View style={[styles.textContainer, textAnimatedStyle]}>
          <Text style={styles.appName}>BillBot</Text>
          <Text style={styles.tagline}>Spot It! Flag It! Fix It!</Text>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wave: {
    position: 'absolute',
    top: height * 0.3,
    left: -width * 0.5,
    width: width * 2,
    height: width * 2,
    borderRadius: width,
  },
  waveGradient: {
    flex: 1,
    borderRadius: width,
  },
  logoContainer: {
    marginBottom: 40,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoEmoji: {
    fontSize: 60,
  },
  textContainer: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 48,
    fontFamily: 'Inter-Bold',
    color: 'white',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: 18,
    fontFamily: 'Inter-Regular',
    color: 'white',
    textAlign: 'center',
    opacity: 0.9,
  },
});