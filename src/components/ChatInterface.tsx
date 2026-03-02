import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Volume2, VolumeX, Download, Trash2, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { Message } from '../types';
import { gemini } from '../services/gemini';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  onClear: () => void;
  onStopAudio: () => void;
  isTtsEnabled: boolean;
  setIsTtsEnabled: (enabled: boolean) => void;
  operatorName: string;
}

export function ChatInterface({ messages, onSendMessage, onClear, onStopAudio, isTtsEnabled, setIsTtsEnabled, operatorName }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input);
    setInput("");
  };

  const handleExport = () => {
    const content = messages.map(m => `[${m.role.toUpperCase()}] ${new Date(m.timestamp).toLocaleString()}\n${m.content}\n`).join('\n---\n\n');
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fz-report-${Date.now()}.md`;
    a.click();
  };

  return (
    <div className="flex flex-col h-full bg-cyber-bg relative">
      {/* Header */}
      <header className="glass-header px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-cyber-accent animate-pulse" />
          <h2 className="font-mono text-sm font-bold tracking-widest uppercase">Mission Control</h2>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onStopAudio}
            className="p-2 rounded hover:bg-white/5 transition-colors text-white/60 hover:text-cyber-accent"
            title="Stop Voice Briefing"
          >
            <VolumeX className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setIsTtsEnabled(!isTtsEnabled)}
            className="p-2 rounded hover:bg-white/5 transition-colors text-white/60 hover:text-cyber-accent"
            title={isTtsEnabled ? "Disable Voice Briefing" : "Enable Voice Briefing"}
          >
            {isTtsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button 
            onClick={handleExport}
            className="p-2 rounded hover:bg-white/5 transition-colors text-white/60 hover:text-cyber-accent"
            title="Export Report"
          >
            <Download className="w-4 h-4" />
          </button>
          <button 
            onClick={onClear}
            className="p-2 rounded hover:bg-white/5 transition-colors text-white/60 hover:text-red-500"
            title="Clear Session"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
            <AlertCircle className="w-12 h-12 text-cyber-accent" />
            <div className="space-y-1">
              <p className="font-mono text-sm uppercase tracking-widest">Awaiting Command</p>
              <p className="text-xs max-w-xs">Initialize tactical briefing or request vulnerability analysis.</p>
            </div>
          </div>
        )}
        
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className={`max-w-[85%] p-4 rounded-lg border ${
                message.role === 'user' 
                  ? 'bg-cyber-accent/5 border-cyber-accent/20 text-white' 
                  : 'bg-cyber-surface border-cyber-border text-white/90'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-mono uppercase tracking-widest ${
                    message.role === 'user' ? 'text-cyber-accent' : 'text-white/40'
                  }`}>
                    {message.role === 'user' ? (operatorName || 'Operator') : 'FZ Assistant'}
                  </span>
                  <span className="text-[10px] text-white/20 font-mono">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  {message.threatLevel && (
                    <span className={`text-[8px] px-1 rounded border ${
                      message.threatLevel === 'critical' ? 'border-red-500 text-red-500' :
                      message.threatLevel === 'medium' ? 'border-yellow-500 text-yellow-500' :
                      'border-cyber-accent text-cyber-accent'
                    }`}>
                      {message.threatLevel.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="prose prose-invert prose-sm max-w-none font-sans leading-relaxed">
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isTyping && (
          <div className="flex items-center gap-2 text-cyber-accent font-mono text-xs">
            <span className="animate-pulse">_</span> ANALYZING DATA...
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 border-t border-cyber-border bg-black/20">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter tactical command..."
              className="w-full cyber-input pr-12 py-3"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-white/40 hover:text-cyber-accent transition-colors"
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
          <button
            type="submit"
            disabled={!input.trim()}
            className="cyber-button-primary h-[46px] px-6"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">EXECUTE</span>
          </button>
        </form>
        <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-white/20">
          <span>OWASP COMPLIANT ENGINE</span>
          <span>SECURE CHANNEL ACTIVE</span>
        </div>
      </div>
    </div>
  );
}
