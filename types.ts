export interface ParsedTag {
  id: string;
  original: string;
  key: string;
}

export interface ProcessingStatus {
  state: 'idle' | 'parsing' | 'ready' | 'generating' | 'success' | 'error';
  message?: string;
}
