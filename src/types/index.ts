// Types for the TV Identification App

export interface IdentificationResult {
  id: string;
  title: string;
  type: 'tv' | 'movie';
  tmdb_id: number;
  poster_url: string;
  description: string;
  match_confidence: number;
  created_at: string;
  type_of_identification: 'audio' | 'visual';
}

export interface HistoryItem {
  id: string;
  title: string;
  type: 'tv' | 'movie';
  poster_url: string;
  created_at: string;
  type_of_identification: 'audio' | 'visual';
}

export interface ApiError {
  status: 'error';
  message: string;
}

export interface ApiSuccess {
  status: 'success';
  result: Omit<IdentificationResult, 'id' | 'created_at'>;
}

export type ApiResponse = ApiError | ApiSuccess;

export type RootStackParamList = {
  Main: undefined;
  Result: { result: IdentificationResult };
};

export type MainTabParamList = {
  Capture: undefined;
  History: undefined;
  Settings: undefined;
};