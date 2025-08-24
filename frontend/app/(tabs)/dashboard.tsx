import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, RefreshControl, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { TrendingUp, CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, MapPin, Clock, Trash2, RefreshCw } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import ReportStorageService, { Report, ReportStats } from '../../services/ReportStorageService'; // You'll need to create this

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { colors, isDark } = useTheme();
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState<ReportStats>({
    total: 0,
    pending: 0,
    verified: 0,
    flagged: 0,
    mostCommon: 'No data',
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [reportsData, statsData] = await Promise.all([
        ReportStorageService.getRecentReports(20),
        ReportStorageService.getStats()
      ]);
      
      setReports(reportsData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const clearAllReports = async () => {
    Alert.alert(
      'Clear All Reports',
      'Are you sure you want to delete all reports? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await ReportStorageService.clearReports();
            await loadDashboardData();
          }
        }
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return '#00D9FF';
      case 'pending': return '#FFD700';
      case 'analyzing': return '#FFA500';
      case 'flagged': return '#FF006E';
      default: return colors.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle size={16} color="#00D9FF" />;
      case 'pending': return <Clock size={16} color="#FFD700" />;
      case 'analyzing': return <RefreshCw size={16} color="#FFA500" />;
      case 'flagged': return <AlertTriangle size={16} color="#FF006E" />;
      default: return null;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (loading && reports.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <LinearGradient
          colors={isDark ? ['#1a1a2e', '#16213e'] : ['#ffffff', '#f8f9fa']}
          style={styles.gradient}
        >
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, { color: colors.text }]}>Loading dashboard...</Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={isDark ? ['#1a1a2e', '#16213e'] : ['#ffffff', '#f8f9fa']}
        style={styles.gradient}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.header}>
            <View style={styles.headerContent}>
              <View>
                <Text style={[styles.title, { color: colors.text }]}>Dashboard</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                  Track your impact on city compliance
                </Text>
              </View>
              <TouchableOpacity onPress={clearAllReports} style={[styles.clearButton, { backgroundColor: colors.surface }]}>
                <Trash2 size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Stats Cards */}
          <Animated.View entering={FadeInUp.delay(400)} style={styles.statsSection}>
            <View style={styles.statsGrid}>
              <StatCard
                title="Total Reports"
                value={stats.total.toString()}
                gradient={['#FF006E', '#C77DFF']}
                icon={<TrendingUp size={24} color="white" />}
              />
              <StatCard
                title="Flagged Issues"
                value={stats.flagged.toString()}
                gradient={['#FFD700', '#FFA500']}
                icon={<AlertTriangle size={24} color="white" />}
              />
            </View>
            <View style={styles.statsGrid}>
              <StatCard
                title="Verified"
                value={stats.verified.toString()}
                gradient={['#00D9FF', '#0099CC']}
                icon={<CheckCircle size={24} color="white" />}
              />
              <StatCard
                title="Pending"
                value={stats.pending.toString()}
                gradient={['#9C27B0', '#673AB7']}
                icon={<Clock size={24} color="white" />}
              />
            </View>
            <StatCard
              title="Most Common Issue"
              value={stats.mostCommon}
              gradient={['#4CAF50', '#2196F3']}
              icon={<AlertTriangle size={24} color="white" />}
              full
            />
          </Animated.View>

          {/* Reports List */}
          <Animated.View entering={FadeInUp.delay(600)} style={styles.reportsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Reports</Text>
            
            {reports.length === 0 ? (
              <BlurView intensity={15} style={[styles.emptyCard, { backgroundColor: colors.surface + '80' }]}>
                <TrendingUp size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>No Reports Yet</Text>
                <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
                  Start reporting billboards to see your impact here
                </Text>
              </BlurView>
            ) : (
              reports.map((report, index) => (
                <Animated.View 
                  key={report.id}
                  entering={FadeInUp.delay(800 + index * 50)}
                >
                  <ReportCard 
                    report={report} 
                    colors={colors} 
                    getStatusColor={getStatusColor} 
                    getStatusIcon={getStatusIcon}
                    formatTimeAgo={formatTimeAgo}
                  />
                </Animated.View>
              ))
            )}
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function StatCard({ title, value, gradient, icon, full = false }: any) {
  return (
    <TouchableOpacity style={[styles.statCard, full && styles.fullWidthCard]}>
      <LinearGradient colors={gradient} style={styles.statCardGradient}>
        <View style={styles.statCardContent}>
          <View style={styles.statCardHeader}>
            {icon}
            <Text style={styles.statCardValue}>{value}</Text>
          </View>
          <Text style={styles.statCardTitle}>{title}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function ReportCard({ report, colors, getStatusColor, getStatusIcon, formatTimeAgo }: any) {
  const hasViolations = report.violations.some((v: string) => 
    !v.includes('No violations detected') && 
    !v.includes('compliant') &&
    !v.includes('Analysis in progress')
  );

  return (
    <BlurView intensity={15} style={[styles.reportCard, { backgroundColor: colors.surface + '80' }]}>
      <View style={styles.reportHeader}>
        <View style={styles.statusBadge}>
          {getStatusIcon(report.status)}
          <Text style={[styles.statusText, { color: getStatusColor(report.status) }]}>
            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
          </Text>
        </View>
        <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
          {formatTimeAgo(report.timestamp)}
        </Text>
      </View>

      <View style={styles.locationRow}>
        <MapPin size={14} color={colors.textSecondary} />
        <Text style={[styles.locationText, { color: colors.textSecondary }]} numberOfLines={1}>
          {report.location}
        </Text>
      </View>

      {report.description && (
        <Text style={[styles.description, { color: colors.text }]} numberOfLines={2}>
          {report.description}
        </Text>
      )}

      <View style={styles.violationsContainer}>
        {report.violations.slice(0, 2).map((violation: string, index: number) => {
          // Don't show generic messages as violations
          if (violation.includes('Analysis in progress') || 
              violation.includes('No violations detected') ||
              violation.includes('compliant')) {
            return null;
          }
          
          return (
            <View key={index} style={[styles.violationTag, { 
              backgroundColor: hasViolations ? '#FF006E20' : '#00D9FF20',
              borderColor: hasViolations ? '#FF006E' : '#00D9FF'
            }]}>
              <Text style={[styles.violationText, { 
                color: hasViolations ? '#FF006E' : '#00D9FF'
              }]} numberOfLines={1}>
                {violation}
              </Text>
            </View>
          );
        })}
        
        {report.violations.length > 2 && (
          <Text style={[styles.moreViolations, { color: colors.textSecondary }]}>
            +{report.violations.length - 2} more
          </Text>
        )}
      </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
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
  title: {
    fontSize: 32,
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    marginTop: 5,
  },
  clearButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsSection: {
    marginBottom: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statCard: {
    width: (width - 60) / 2,
    borderRadius: 15,
    overflow: 'hidden',
  },
  fullWidthCard: {
    width: '100%',
  },
  statCardGradient: {
    padding: 20,
  },
  statCardContent: {
    alignItems: 'center',
  },
  statCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statCardValue: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: 'white',
    marginLeft: 10,
  },
  statCardTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: 'white',
    textAlign: 'center',
  },
  reportsSection: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    marginBottom: 20,
  },
  emptyCard: {
    padding: 40,
    borderRadius: 15,
    alignItems: 'center',
    overflow: 'hidden',
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    marginTop: 15,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  reportCard: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    overflow: 'hidden',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 6,
  },
  timestamp: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  locationText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginLeft: 6,
    flex: 1,
  },
  description: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    lineHeight: 18,
    marginBottom: 15,
  },
  violationsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  violationTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  violationText: {
    fontSize: 11,
    fontFamily: 'Inter-SemiBold',
  },
  moreViolations: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    fontStyle: 'italic',
  },
});