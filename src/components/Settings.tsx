import React from 'react';
import { User, Shield, Bell, Lock } from 'lucide-react';

interface SettingsProps {
  operatorName: string;
  setOperatorName: (name: string) => void;
  isClassifiedMode: boolean;
}

export function Settings({ operatorName, setOperatorName, isClassifiedMode }: SettingsProps) {
  return (
    <div className="h-full flex flex-col p-8 space-y-8 overflow-y-auto bg-cyber-bg">
      <div className="space-y-2">
        <h2 className="text-2xl font-mono font-bold tracking-tighter terminal-glow uppercase">System Settings</h2>
        <p className="text-white/40 text-sm">Configure tactical interface and operator credentials.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <div className="cyber-card p-6 bg-black/40 space-y-6">
          <div className="flex items-center gap-3 border-b border-cyber-border pb-4">
            <User className="w-5 h-5 text-cyber-accent" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-widest">Operator Profile</h3>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Operator Designation</label>
              <input 
                type="text" 
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
                className="w-full cyber-input"
                placeholder="Enter new designation..."
              />
            </div>
            <div className="p-3 bg-cyber-accent/5 border border-cyber-accent/20 rounded text-[10px] text-cyber-accent/60 font-mono">
              SYSTEM NOTE: Changing designation will update all tactical logs and communication headers.
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="cyber-card p-6 bg-black/40 space-y-6 opacity-50 cursor-not-allowed">
          <div className="flex items-center gap-3 border-b border-cyber-border pb-4">
            <Shield className="w-5 h-5 text-cyber-accent" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-widest">Security Protocol</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono">Two-Factor Auth</span>
              <div className="w-10 h-5 bg-white/10 rounded-full relative">
                <div className="absolute left-1 top-1 w-3 h-3 bg-white/40 rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono">Auto-Lock Terminal</span>
              <div className="w-10 h-5 bg-cyber-accent/20 rounded-full relative">
                <div className="absolute right-1 top-1 w-3 h-3 bg-cyber-accent rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="cyber-card p-6 bg-black/40 space-y-6 opacity-50 cursor-not-allowed">
          <div className="flex items-center gap-3 border-b border-cyber-border pb-4">
            <Bell className="w-5 h-5 text-cyber-accent" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-widest">Tactical Alerts</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono">Critical Threat Audio</span>
              <div className="w-10 h-5 bg-cyber-accent/20 rounded-full relative">
                <div className="absolute right-1 top-1 w-3 h-3 bg-cyber-accent rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="cyber-card p-6 bg-black/40 space-y-6">
          <div className="flex items-center gap-3 border-b border-cyber-border pb-4">
            <Lock className="w-5 h-5 text-cyber-accent" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-widest">System Info</h3>
          </div>
          
          <div className="space-y-2 font-mono text-[10px] text-white/40">
            <div className="flex justify-between">
              <span>VERSION:</span>
              <span className="text-cyber-accent">v2.4.0-STABLE</span>
            </div>
            <div className="flex justify-between">
              <span>KERNEL:</span>
              <span>PREDATOR-CORE-X64</span>
            </div>
            <div className="flex justify-between">
              <span>UPTIME:</span>
              <span>04:12:33:09</span>
            </div>
          </div>
        </div>

        {/* Classified Data - Only visible in Classified Mode */}
        {isClassifiedMode && (
          <div className="cyber-card p-6 bg-red-500/5 border-red-500/20 space-y-6 col-span-full">
            <div className="flex items-center gap-3 border-b border-red-500/20 pb-4">
              <Lock className="w-5 h-5 text-red-500" />
              <h3 className="font-mono text-sm font-bold uppercase tracking-widest text-red-500">Classified Intelligence</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-black/40 border border-red-500/10 rounded space-y-2">
                <span className="text-[10px] font-mono text-red-500/60 uppercase">Hidden Assets</span>
                <p className="text-xs font-mono">Encrypted storage nodes active in 4 regions.</p>
              </div>
              <div className="p-4 bg-black/40 border border-red-500/10 rounded space-y-2">
                <span className="text-[10px] font-mono text-red-500/60 uppercase">Secure Comms</span>
                <p className="text-xs font-mono">End-to-end tunnel established via FZ-PROTOCOL.</p>
              </div>
              <div className="p-4 bg-black/40 border border-red-500/10 rounded space-y-2">
                <span className="text-[10px] font-mono text-red-500/60 uppercase">Active Missions</span>
                <p className="text-xs font-mono">Operation 'Shadow Strike' in progress.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
