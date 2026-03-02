import React from 'react';
import { 
  Shield, 
  Terminal as TerminalIcon, 
  Mic, 
  Search, 
  Lock, 
  Settings, 
  Activity,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  activeModule: string;
  setActiveModule: (module: string) => void;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  isClassifiedMode: boolean;
}

export function Sidebar({ activeModule, setActiveModule, threatLevel, isClassifiedMode }: SidebarProps) {
  const modules = [
    { id: 'chat', icon: TerminalIcon, label: 'Terminal' },
    { id: 'live', icon: Mic, label: 'Live Assistant' },
    { id: 'scan', icon: Search, label: 'Vulnerability Scan' },
    { id: 'crypto', icon: Lock, label: 'Encryption Tools' },
    { id: 'reports', icon: FileText, label: 'Reports' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className="w-64 bg-cyber-surface border-r border-cyber-border flex flex-col h-full z-10">
      <div className="p-6 flex items-center gap-3 border-b border-cyber-border">
        <div className="w-10 h-10 bg-cyber-accent/10 border border-cyber-accent flex items-center justify-center rounded-lg">
          <Shield className="w-6 h-6 text-cyber-accent" />
        </div>
        <div>
          <h1 className="font-mono font-bold text-sm tracking-tighter terminal-glow">FZ ASSISTANT</h1>
          <p className="text-[10px] text-cyber-accent/60 font-mono">v3.1 ELITE</p>
        </div>
      </div>

      {/* Classified Mode Indicator */}
      {isClassifiedMode && (
        <div className="px-6 mb-4">
          <div className="flex items-center gap-2 p-2 bg-red-500/5 border border-red-500/20 rounded-lg animate-pulse">
            <Lock className="w-3 h-3 text-red-500" />
            <span className="text-[9px] font-mono text-red-500 uppercase tracking-widest">Classified Mode</span>
          </div>
        </div>
      )}

      <nav className="flex-1 p-4 space-y-2">
        <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest px-2 mb-4">Modules</div>
        {modules.map((module) => (
          <button
            key={module.id}
            onClick={() => setActiveModule(module.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-mono text-sm transition-all group",
              activeModule === module.id 
                ? "bg-cyber-accent text-black" 
                : "text-white/60 hover:text-cyber-accent hover:bg-cyber-accent/5"
            )}
          >
            <module.icon className={cn("w-4 h-4", activeModule === module.id ? "text-black" : "group-hover:text-cyber-accent")} />
            {module.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-cyber-border">
        <div className="cyber-card p-3 space-y-3 bg-black/40">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-white/40 uppercase">System Status</span>
            <Activity className="w-3 h-3 text-cyber-accent animate-pulse" />
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-white/60">Threat Level</span>
              <span className={cn(
                "px-1.5 py-0.5 rounded uppercase font-bold",
                threatLevel === 'low' && "bg-cyber-accent/20 text-cyber-accent",
                threatLevel === 'medium' && "bg-yellow-500/20 text-yellow-500",
                threatLevel === 'high' && "bg-orange-500/20 text-orange-500",
                threatLevel === 'critical' && "bg-red-500/20 text-red-500"
              )}>
                {threatLevel}
              </span>
            </div>
            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full transition-all duration-500",
                  threatLevel === 'low' && "bg-cyber-accent w-1/4",
                  threatLevel === 'medium' && "bg-yellow-500 w-2/4",
                  threatLevel === 'high' && "bg-orange-500 w-3/4",
                  threatLevel === 'critical' && "bg-red-500 w-full"
                )} 
              />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
