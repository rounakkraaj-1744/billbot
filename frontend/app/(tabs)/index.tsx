import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Camera, Eye, Moon, Sun } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={isDark ? ['#1a1a2e', '#16213e', '#0f3460'] : ['#ffffff', '#f8f9fa', '#e9ecef']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {/* Header */}
          <Animated.View 
            entering={FadeInDown.delay(200)}
            style={styles.header}
          >
            <View style={styles.headerContent}>
              <View>
                <Text style={[styles.appName, { color: colors.text }]}>BillBot</Text>
                <Text style={[styles.tagline, { color: colors.textSecondary }]}>
                  Spot It. Flag It. Fix It.
                </Text>
              </View>
              <TouchableOpacity 
                onPress={toggleTheme}
                style={[styles.themeToggle, { backgroundColor: colors.surface }]}
              >
                {isDark ? <Sun size={20} color={colors.primary} /> : <Moon size={20} color={colors.primary} />}
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Hero Section */}
          <Animated.View 
            entering={FadeInUp.delay(400)}
            style={styles.heroSection}
          >
            <BlurView intensity={20} style={styles.heroCard}>
              <View style={styles.heroContent}>
                <Text style={[styles.heroTitle, { color: colors.text }]}>
                  Report Unauthorized Billboards
                </Text>
                <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
                  Help keep your city compliant by reporting billboard violations with AI-powered detection
                </Text>
              </View>
            </BlurView>
          </Animated.View>

          {/* Action Buttons */}
          <Animated.View 
            entering={FadeInUp.delay(600)}
            style={styles.actionSection}
          >
            <TouchableOpacity 
              onPress={() => router.push('/report')}
              style={styles.primaryButton}
            >
              <LinearGradient
                colors={['#FF006E', '#C77DFF']}
                style={styles.buttonGradient}
              >
                <Camera size={24} color="white" />
                <Text style={styles.primaryButtonText}>Report Billboard</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => router.push('/dashboard')}
              style={[styles.secondaryButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Eye size={24} color={colors.primary} />
              <Text style={[styles.secondaryButtonText, { color: colors.text }]}>View Reports</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Features Grid */}
          <Animated.View 
            entering={FadeInUp.delay(800)}
            style={styles.featuresSection}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>How It Works</Text>
            <View style={styles.featuresGrid}>
              <FeatureCard 
                icon="📸" 
                title="Capture" 
                description="Take photos or videos of billboards"
                colors={colors}
              />
              <FeatureCard 
                icon="🤖" 
                title="AI Analysis" 
                description="Our AI detects violations automatically"
                colors={colors}
              />
              <FeatureCard 
                icon="📍" 
                title="Location Tag" 
                description="GPS coordinates are captured"
                colors={colors}
              />
              <FeatureCard 
                icon="🏛️" 
                title="Report" 
                description="Submit to city authorities"
                colors={colors}
              />
            </View>
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function FeatureCard({ icon, title, description, colors }: any) {
  return (
    <BlurView intensity={15} style={[styles.featureCard, { backgroundColor: colors.surface + '40' }]}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={[styles.featureTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>{description}</Text>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 60,
    marginBottom: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appName: {
    fontSize: 32,
    fontFamily: 'Inter-Bold',
  },
  tagline: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    marginTop: 5,
  },
  themeToggle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroSection: {
    marginBottom: 40,
  },
  heroCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  heroContent: {
    padding: 30,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  heroSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 24,
  },
  actionSection: {
    marginBottom: 40,
  },
  primaryButton: {
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 10,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderRadius: 15,
    borderWidth: 2,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 10,
  },
  featuresSection: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: (width - 60) / 2,
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 30,
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 5,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 16,
  },
});