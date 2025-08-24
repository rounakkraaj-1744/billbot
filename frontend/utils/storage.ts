import AsyncStorage from '@react-native-async-storage/async-storage';
import { Report } from '@/types/report';

const REPORTS_KEY = 'BillBot_reports';

export class StorageService {
  static async saveReport(report: Report): Promise<void> {
    try {
      const existingReports = await this.getReports();
      const updatedReports = [...existingReports, report];
      await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(updatedReports));
    } catch (error) {
      console.error('Error saving report:', error);
      throw error;
    }
  }

  static async getReports(): Promise<Report[]> {
    try {
      const reports = await AsyncStorage.getItem(REPORTS_KEY);
      return reports ? JSON.parse(reports) : [];
    } catch (error) {
      console.error('Error getting reports:', error);
      return [];
    }
  }

  static async updateReport(reportId: string, updates: Partial<Report>): Promise<void> {
    try {
      const reports = await this.getReports();
      const updatedReports = reports.map(report => 
        report.id === reportId ? { ...report, ...updates } : report
      );
      await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(updatedReports));
    } catch (error) {
      console.error('Error updating report:', error);
      throw error;
    }
  }

  static async deleteReport(reportId: string): Promise<void> {
    try {
      const reports = await this.getReports();
      const filteredReports = reports.filter(report => report.id !== reportId);
      await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(filteredReports));
    } catch (error) {
      console.error('Error deleting report:', error);
      throw error;
    }
  }
}