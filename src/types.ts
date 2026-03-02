export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  threatLevel?: 'low' | 'medium' | 'high' | 'critical';
}

export interface ChatSession {
  id: string;
  messages: Message[];
}

export interface Vulnerability {
  id: string;
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  remediation: string;
}

export interface AppState {
  isLiveActive: boolean;
  isTtsEnabled: boolean;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  currentSession: ChatSession;
  vulnerabilities: Vulnerability[];
  encryptionMode: 'encrypt' | 'decrypt';
  operatorName: string;
  isClassifiedMode: boolean;
  currentVoice: string;
}
