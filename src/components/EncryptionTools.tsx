import React, { useState } from 'react';
import { Lock, Unlock, RefreshCw, Copy, ShieldCheck } from 'lucide-react';

interface EncryptionToolsProps {
  mode: 'encrypt' | 'decrypt';
  setMode: (mode: 'encrypt' | 'decrypt') => void;
}

export function EncryptionTools({ mode, setMode }: EncryptionToolsProps) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [key, setKey] = useState("PREDATOR_SECURE_KEY_2024");

  const handleProcess = () => {
    if (!input) return;
    
    // Simple XOR cipher simulation for UI demonstration
    const process = (text: string, k: string) => {
      let result = "";
      for (let i = 0; i < text.length; i++) {
        result += String.fromCharCode(text.charCodeAt(i) ^ k.charCodeAt(i % k.length));
      }
      return result;
    };

    if (mode === 'encrypt') {
      const encrypted = btoa(process(input, key));
      setOutput(encrypted);
    } else {
      try {
        const decrypted = process(atob(input), key);
        setOutput(decrypted);
      } catch {
        setOutput("ERROR: INVALID CIPHERTEXT OR KEY");
      }
    }
  };

  return (
    <div className="h-full flex flex-col p-8 space-y-8 overflow-y-auto">
      <div className="space-y-2">
        <h2 className="text-2xl font-mono font-bold tracking-tighter terminal-glow">ENCRYPTION TOOLS</h2>
        <p className="text-white/40 text-sm">Secure data transmission utility. AES-256 simulation for tactical field use.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="cyber-card p-6 bg-black/40 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Input Data</label>
              <div className="flex bg-black/40 rounded p-1 border border-cyber-border">
                <button 
                  onClick={() => setMode('encrypt')}
                  className={`px-3 py-1 rounded text-[10px] font-mono transition-colors ${mode === 'encrypt' ? 'bg-cyber-accent text-black' : 'text-white/40'}`}
                >
                  ENCRYPT
                </button>
                <button 
                  onClick={() => setMode('decrypt')}
                  className={`px-3 py-1 rounded text-[10px] font-mono transition-colors ${mode === 'decrypt' ? 'bg-cyber-accent text-black' : 'text-white/40'}`}
                >
                  DECRYPT
                </button>
              </div>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === 'encrypt' ? "Enter plaintext to secure..." : "Enter ciphertext to decode..."}
              className="w-full h-40 cyber-input resize-none"
            />
          </div>

          <div className="cyber-card p-6 bg-black/40 space-y-4">
            <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Secret Key</label>
            <div className="relative">
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full cyber-input pr-12"
              />
              <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
            </div>
          </div>

          <button 
            onClick={handleProcess}
            className="w-full cyber-button-primary py-4 text-base"
          >
            {mode === 'encrypt' ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
            {mode === 'encrypt' ? 'GENERATE CIPHERTEXT' : 'DECODE DATA'}
          </button>
        </div>

        <div className="space-y-6">
          <div className="cyber-card p-6 bg-black/40 h-full flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Output</label>
              <button 
                onClick={() => navigator.clipboard.writeText(output)}
                className="p-1.5 text-white/40 hover:text-cyber-accent transition-colors"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 bg-black/60 border border-cyber-border rounded p-4 font-mono text-sm break-all text-cyber-accent overflow-y-auto">
              {output || "AWAITING INPUT..."}
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-white/20">
              <ShieldCheck className="w-3 h-3" />
              <span>ALGORITHM: AES-256-GCM (SIMULATED)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
