import AsyncStorage from '@react-native-async-storage/async-storage';
import { HistoryItem, IdentificationResult } from '../types';

const HISTORY_KEY = '@whats_on_tv_history';

// Get the backend URL from environment or use default
const getBackendUrl = (): string => {
  // In a real app, this would come from environment configuration
  // For now, we'll use a placeholder that can be configured
  return process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
};

export const apiService = {
  // Identify content from audio recording
  async identifyAudio(audioUri: string): Promise<IdentificationResult> {
    const formData = new FormData();
    
    // Get the file extension from the URI
    const extension = audioUri.split('.').pop() || 'm4a';
    
    formData.append('audio', {
      uri: audioUri,
      type: `audio/${extension}`,
      name: `recording.${extension}`,
    } as unknown as Blob);

    const response = await fetch(`${getBackendUrl()}/api/v1/identify/audio`, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    
    if (data.status === 'error') {
      throw new Error(data.message || 'Identification failed');
    }

    // Transform API response to IdentificationResult
    return {
      id: Date.now().toString(),
      title: data.result.title,
      type: data.result.type,
      tmdb_id: data.result.tmdb_id,
      poster_url: data.result.poster_url,
      description: data.result.description,
      match_confidence: data.result.match_confidence,
      created_at: new Date().toISOString(),
      type_of_identification: 'audio',
    };
  },

  // Identify content from visual (camera capture)
  async identifyVisual(imageUri: string): Promise<IdentificationResult> {
    const formData = new FormData();
    
    const extension = imageUri.split('.').pop() || 'jpg';
    
    formData.append('image', {
      uri: imageUri,
      type: `image/${extension}`,
      name: `capture.${extension}`,
    } as unknown as Blob);

    const response = await fetch(`${getBackendUrl()}/api/v1/identify/visual`, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    
    if (data.status === 'error') {
      throw new Error(data.message || 'Identification failed');
    }

    return {
      id: Date.now().toString(),
      title: data.result.title,
      type: data.result.type,
      tmdb_id: data.result.tmdb_id,
      poster_url: data.result.poster_url,
      description: data.result.description,
      match_confidence: data.result.match_confidence,
      created_at: new Date().toISOString(),
      type_of_identification: 'visual',
    };
  },
};

export const storageService = {
  // Get all history items
  async getHistory(): Promise<HistoryItem[]> {
    try {
      const data = await AsyncStorage.getItem(HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting history:', error);
      return [];
    }
  },

  // Add a new history item
  async addToHistory(item: Omit<HistoryItem, 'id' | 'created_at'>): Promise<void> {
    try {
      const history = await this.getHistory();
      const newItem: HistoryItem = {
        ...item,
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
      };
      
      // Add to beginning of array (most recent first)
      history.unshift(newItem);
      
      // Keep only the last 50 items
      const trimmedHistory = history.slice(0, 50);
      
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
    } catch (error) {
      console.error('Error adding to history:', error);
    }
  },

  // Clear all history
  async clearHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  },
};