
export interface ProcessedRecord {
  id: string;
  originalText: string;
  translation: string;
  summary: string;
  keywords: string[];
  diagnosis: string;
  timestamp: number;
}

export interface GeminiResponse {
  translation: string;
  summary: string;
  keywords: string[];
  diagnosis: string;
}
