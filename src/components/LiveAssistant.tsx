import React from 'react';
import { Mic, MicOff, Activity, Shield, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useLiveAssistant } from '../hooks/useLiveAssistant';

interface LiveAssistantProps {
  onCommand?: (command: string, args?: any) => void;
  voiceName: string;
}

export function LiveAssistant({ onCommand, voiceName }: LiveAssistantProps) {
  const { isActive, isConnecting, startLive, stopLive, audioLevel } = useLiveAssistant(voiceName, onCommand);

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-mono font-bold tracking-tighter terminal-glow">FZ TACTICAL ASSISTANT</h2>
        <p className="text-white/40 max-w-md mx-auto text-sm">
          Establish a real-time, full-duplex audio link with FZ for immediate strategic guidance.
        </p>
      </div>

      <div className="relative">
        {/* Visualizer Rings */}
        <div className="absolute inset-0 flex items-center justify-center">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="absolute border border-cyber-accent/20 rounded-full"
              animate={{
                width: isActive ? [200, 200 + audioLevel * 200] : 200,
                height: isActive ? [200, 200 + audioLevel * 200] : 200,
                opacity: isActive ? [0.5, 0] : 0.2,
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.4,
              }}
            />
          ))}
        </div>

        {/* Main Button */}
        <button
          onClick={isActive ? stopLive : startLive}
          disabled={isConnecting}
          className={`relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-500 border-2 ${
            isActive 
              ? 'bg-cyber-accent text-black border-cyber-accent shadow-[0_0_50px_rgba(0,255,65,0.3)]' 
              : 'bg-transparent text-cyber-accent border-cyber-accent/40 hover:border-cyber-accent hover:bg-cyber-accent/5'
          }`}
        >
          {isConnecting ? (
            <Activity className="w-10 h-10 animate-spin" />
          ) : isActive ? (
            <Mic className="w-10 h-10" />
          ) : (
            <MicOff className="w-10 h-10" />
          )}
          <span className="mt-2 text-[10px] font-bold font-mono">
            {isConnecting ? 'CONNECTING' : isActive ? 'ACTIVE' : 'OFFLINE'}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-2xl">
        <div className="cyber-card p-4 bg-black/40 space-y-2">
          <div className="flex items-center gap-2 text-cyber-accent">
            <Shield className="w-4 h-4" />
            <span className="text-[10px] font-mono font-bold uppercase">Encryption</span>
          </div>
          <p className="text-[10px] text-white/40">End-to-end encrypted voice channel established via secure WebSocket.</p>
        </div>
        <div className="cyber-card p-4 bg-black/40 space-y-2">
          <div className="flex items-center gap-2 text-cyber-accent">
            <Activity className="w-4 h-4" />
            <span className="text-[10px] font-mono font-bold uppercase">Latency</span>
          </div>
          <p className="text-[10px] text-white/40">Real-time processing with sub-200ms response time for tactical speed.</p>
        </div>
        <div className="cyber-card p-4 bg-black/40 space-y-2">
          <div className="flex items-center gap-2 text-cyber-accent">
            <AlertCircle className="w-4 h-4" />
            <span className="text-[10px] font-mono font-bold uppercase">Voice VAD</span>
          </div>
          <p className="text-[10px] text-white/40">Automatic voice activity detection. No push-to-talk required once active.</p>
        </div>
      </div>

      {isActive && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 text-cyber-accent font-mono text-xs"
        >
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(i => (
              <motion.div
                key={i}
                className="w-1 bg-cyber-accent"
                animate={{ height: [4, 4 + Math.random() * 16, 4] }}
                transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
              />
            ))}
          </div>
          LISTENING FOR COMMANDS...
        </motion.div>
      )}
    </div>
  );
}
