import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/ChatInterface';
import { LiveAssistant } from './components/LiveAssistant';
import { VulnerabilityScan } from './components/VulnerabilityScan';
import { EncryptionTools } from './components/EncryptionTools';
import { Settings } from './components/Settings';
import { Message, AppState } from './types';
import { gemini } from './services/gemini';

export default function App() {
  const [activeModule, setActiveModule] = useState('chat');
  const [state, setState] = useState<AppState>({
    isLiveActive: false,
    isTtsEnabled: true,
    threatLevel: 'high',
    currentSession: {
      id: 'session-1',
      messages: []
    },
    vulnerabilities: [],
    encryptionMode: 'encrypt',
    operatorName: 'Operator',
    isClassifiedMode: false,
    currentVoice: 'Zephyr'
  });

  const handleSendMessage = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now()
    };

    setState(prev => ({
      ...prev,
      currentSession: {
        ...prev.currentSession,
        messages: [...prev.currentSession.messages, userMessage]
      }
    }));

    // Analyze threat level
    const threatLevel = await gemini.analyzeThreatLevel(content);
    setState(prev => ({ ...prev, threatLevel }));

    const assistantMessageId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      threatLevel
    };

    setState(prev => ({
      ...prev,
      currentSession: {
        ...prev.currentSession,
        messages: [...prev.currentSession.messages, assistantMessage]
      }
    }));

    let fullResponse = "";
    await gemini.chat([...state.currentSession.messages, userMessage], (chunk) => {
      fullResponse += chunk;
      setState(prev => ({
        ...prev,
        currentSession: {
          ...prev.currentSession,
          messages: prev.currentSession.messages.map(m => 
            m.id === assistantMessageId ? { ...m, content: fullResponse } : m
          )
        }
      }));
    });

    // Handle TTS if enabled
    if (state.isTtsEnabled) {
      const audioData = await gemini.generateTTS(fullResponse, state.currentVoice);
      if (audioData) {
        playAudio(audioData);
      }
    }
  };

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playAudio = (base64Data: string) => {
    // Stop previous audio if any
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    const audio = new Audio(`data:audio/mp3;base64,${base64Data}`);
    audioRef.current = audio;
    audio.play().catch(e => console.error("Audio playback failed:", e));
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };

  const clearSession = () => {
    stopAudio();
    setState(prev => ({
      ...prev,
      threatLevel: 'high',
      currentSession: {
        ...prev.currentSession,
        messages: []
      }
    }));
  };

  const handleVoiceCommand = (command: string, args?: any) => {
    console.log("Voice command received:", command, args);
    switch (command) {
      case 'start_scan':
        setActiveModule('scan');
        break;
      case 'show_alerts':
      case 'switch_to_terminal':
        setActiveModule('chat');
        break;
      case 'switch_to_crypto':
        setActiveModule('crypto');
        break;
      case 'set_encryption_mode':
        setActiveModule('crypto');
        setState(prev => ({ ...prev, encryptionMode: args.mode || 'encrypt' }));
        break;
      case 'set_operator_name':
        setState(prev => ({ ...prev, operatorName: args.name || prev.operatorName }));
        break;
      case 'toggle_classified_mode':
        if (args.password?.toLowerCase() === 'fz') {
          setState(prev => ({ ...prev, isClassifiedMode: !prev.isClassifiedMode }));
        }
        break;
      case 'change_voice':
        setState(prev => ({ ...prev, currentVoice: args.voice || prev.currentVoice }));
        break;
      case 'switch_to_reports':
        setActiveModule('reports');
        break;
      case 'switch_to_settings':
        setActiveModule('settings');
        break;
      case 'stop_audio':
        stopAudio();
        break;
      default:
        console.warn("Unknown voice command:", command);
    }
  };

  return (
    <div className="flex h-screen w-full bg-cyber-bg text-white overflow-hidden selection:bg-cyber-accent selection:text-black">
      <Sidebar 
        activeModule={activeModule} 
        setActiveModule={setActiveModule} 
        threatLevel={state.threatLevel} 
        isClassifiedMode={state.isClassifiedMode}
      />
      
      <main className="flex-1 relative overflow-hidden">
        {activeModule === 'chat' && (
          <ChatInterface 
            messages={state.currentSession.messages} 
            onSendMessage={handleSendMessage}
            onClear={clearSession}
            onStopAudio={stopAudio}
            isTtsEnabled={state.isTtsEnabled}
            setIsTtsEnabled={(enabled) => setState(prev => ({ ...prev, isTtsEnabled: enabled }))}
            operatorName={state.operatorName}
          />
        )}
        {activeModule === 'live' && (
          <LiveAssistant 
            onCommand={handleVoiceCommand} 
            voiceName={state.currentVoice} 
          />
        )}
        {activeModule === 'scan' && <VulnerabilityScan />}
        {activeModule === 'crypto' && (
          <EncryptionTools 
            mode={state.encryptionMode} 
            setMode={(mode) => setState(prev => ({ ...prev, encryptionMode: mode }))} 
          />
        )}
        
        {/* Reports module placeholder */}
        {activeModule === 'reports' && (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4 opacity-40">
            <h2 className="text-xl font-mono uppercase tracking-widest">Intelligence Reports</h2>
            <p className="text-sm max-w-xs">Historical mission data and exported tactical briefings will appear here.</p>
          </div>
        )}
        {activeModule === 'settings' && (
          <Settings 
            operatorName={state.operatorName} 
            setOperatorName={(name) => setState(prev => ({ ...prev, operatorName: name }))} 
            isClassifiedMode={state.isClassifiedMode}
          />
        )}
      </main>
    </div>
  );
}

