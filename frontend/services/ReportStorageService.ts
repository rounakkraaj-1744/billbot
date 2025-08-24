import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Report {
  id: string;
  status: 'pending' | 'analyzing' | 'verified' | 'flagged';
  violations: string[];
  timestamp: string;
  location: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  description?: string;
  imageUrl?: string;
  redactedImageUrl?: string;
  analysisResult?: any;
}

export interface ReportStats {
  total: number;
  pending: number;
  verified: number;
  flagged: number;
  mostCommon: string;
}

class ReportStorageService {
  private static STORAGE_KEY = 'billboard_reports';
  private static STATS_KEY = 'billboard_stats';

  // Get all reports
  static async getReports(): Promise<Report[]> {
    try {
      const reportsJson = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (reportsJson) {
        return JSON.parse(reportsJson);
      }
      return [];
    } catch (error) {
      console.error('Error getting reports:', error);
      return [];
    }
  }

  // Add a new report
  static async addReport(report: Omit<Report, 'id' | 'timestamp'>): Promise<Report> {
    try {
      const reports = await this.getReports();
      const newReport: Report = {
        ...report,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
      };
      
      reports.unshift(newReport); // Add to beginning
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(reports));
      
      // Update stats
      await this.updateStats(reports);
      
      return newReport;
    } catch (error) {
      console.error('Error adding report:', error);
      throw error;
    }
  }

  // Update report status
  static async updateReport(reportId: string, updates: Partial<Report>): Promise<void> {
    try {
      const reports = await this.getReports();
      const reportIndex = reports.findIndex(r => r.id === reportId);
      
      if (reportIndex !== -1) {
        reports[reportIndex] = { ...reports[reportIndex], ...updates };
        await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(reports));
        await this.updateStats(reports);
      }
    } catch (error) {
      console.error('Error updating report:', error);
      throw error;
    }
  }

  // Get report statistics
  static async getStats(): Promise<ReportStats> {
    try {
      const reports = await this.getReports();
      return this.calculateStats(reports);
    } catch (error) {
      console.error('Error getting stats:', error);
      return {
        total: 0,
        pending: 0,
        verified: 0,
        flagged: 0,
        mostCommon: 'No data',
      };
    }
  }

  // Calculate statistics from reports
  private static calculateStats(reports: Report[]): ReportStats {
    const stats: ReportStats = {
      total: reports.length,
      pending: 0,
      verified: 0,
      flagged: 0,
      mostCommon: 'Size violations',
    };

    // Count by status
    reports.forEach(report => {
      switch (report.status) {
        case 'pending':
        case 'analyzing':
          stats.pending++;
          break;
        case 'verified':
          stats.verified++;
          break;
        case 'flagged':
          stats.flagged++;
          break;
      }
    });

    // Find most common violation
    const violationCounts: Record<string, number> = {};
    reports.forEach(report => {
      report.violations.forEach(violation => {
        // Normalize violation text
        let normalizedViolation = violation.toLowerCase();
        if (normalizedViolation.includes('size') || normalizedViolation.includes('dimension')) {
          normalizedViolation = 'size violations';
        } else if (normalizedViolation.includes('content') || normalizedViolation.includes('inappropriate')) {
          normalizedViolation = 'content violations';
        } else if (normalizedViolation.includes('nsfw') || normalizedViolation.includes('adult')) {
          normalizedViolation = 'adult content';
        } else {
          normalizedViolation = 'other violations';
        }
        
        violationCounts[normalizedViolation] = (violationCounts[normalizedViolation] || 0) + 1;
      });
    });

    const mostCommonViolation = Object.entries(violationCounts)
      .sort(([,a], [,b]) => b - a)[0];
    
    if (mostCommonViolation) {
      stats.mostCommon = mostCommonViolation[0].charAt(0).toUpperCase() + 
                        mostCommonViolation[0].slice(1);
    }

    return stats;
  }

  // Update cached stats
  private static async updateStats(reports: Report[]): Promise<void> {
    try {
      const stats = this.calculateStats(reports);
      await AsyncStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
    } catch (error) {
      console.error('Error updating stats:', error);
    }
  }

  // Clear all reports (for testing)
  static async clearReports(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.STORAGE_KEY);
      await AsyncStorage.removeItem(this.STATS_KEY);
    } catch (error) {
      console.error('Error clearing reports:', error);
    }
  }

  // Get recent reports (last 10)
  static async getRecentReports(limit: number = 10): Promise<Report[]> {
    try {
      const reports = await this.getReports();
      return reports.slice(0, limit);
    } catch (error) {
      console.error('Error getting recent reports:', error);
      return [];
    }
  }

  // Format location for display
  static formatLocation(coordinates?: { latitude: number; longitude: number }): string {
    if (!coordinates) return 'Location unavailable';
    
    return `${coordinates.latitude.toFixed(4)}, ${coordinates.longitude.toFixed(4)}`;
  }

  // Simulate processing workflow
  static async processReport(reportId: string): Promise<void> {
    // Simulate analysis delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const reports = await this.getReports();
    const report = reports.find(r => r.id === reportId);
    
    if (report && report.status === 'analyzing') {
      // Determine final status based on violations
      const hasViolations = report.violations.some(v => 
        !v.includes('No violations detected') && 
        !v.includes('compliant')
      );
      
      const newStatus = hasViolations ? 'flagged' : 'verified';
      await this.updateReport(reportId, { status: newStatus });
    }
  }
}

export default ReportStorageService;