import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

interface Colors {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
}

const lightColors: Colors = {
  background: '#ffffff',
  surface: '#f8f9fa',
  primary: '#FF006E',
  secondary: '#00D9FF',
  accent: '#FF5722',
  text: '#1a1a1a',
  textSecondary: '#6c757d',
  border: '#e9ecef',
  success: '#28a745',
  warning: '#FFD700',
  error: '#dc3545',
};

const darkColors: Colors = {
  background: '#1a1a2e',
  surface: '#16213e',
  primary: '#FF006E',
  secondary: '#00D9FF',
  accent: '#FF5722',
  text: '#ffffff',
  textSecondary: '#adb5bd',
  border: '#495057',
  success: '#20c997',
  warning: '#FFD700',
  error: '#e74c3c',
};

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemColorScheme === 'dark');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme) {
        setIsDark(savedTheme === 'dark');
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const toggleTheme = async () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    try {
      await AsyncStorage.setItem('theme', newTheme ? 'dark' : 'light');
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  return {
    isDark,
    colors: isDark ? darkColors : lightColors,
    toggleTheme,
  };
}