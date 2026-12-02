import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface SelfHealingBoundaryProps {
  children: ReactNode;
  moduleName: string;
  isHi?: boolean;
  onAutoReset?: () => void;
}

interface SelfHealingBoundaryState {
  hasError: boolean;
  retryCount: number;
}

const CORRUPTED_STORAGE_KEYS = ['vw_pending_sync_reports', 'vw_theme'];

/**
 * ErrorBoundaryWatchdog — Autonomous Runtime UI Self-Healing Agent
 * Isolates runtime faults, purges corrupted localStorage state, logs telemetry,
 * and auto-recovers within <200ms on first anomaly so the app never white-screens.
 */
export class SelfHealingBoundary extends Component<
  SelfHealingBoundaryProps,
  SelfHealingBoundaryState
> {
  private autoRecoverTimer: number | null = null;

  constructor(props: SelfHealingBoundaryProps) {
    super(props);
    this.state = { hasError: false, retryCount: 0 };
  }

  static getDerivedStateFromError(): Partial<SelfHealingBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // 1. Quarantine & purge potentially corrupted localStorage keys
    try {
      for (const key of CORRUPTED_STORAGE_KEYS) {
        const val = localStorage.getItem(key);
        if (val && key === 'vw_pending_sync_reports') {
          try {
            JSON.parse(val);
          } catch {
            localStorage.removeItem(key);
          }
        }
      }
    } catch {
      // ignore storage access errors
    }

    // 2. Record silent telemetry
    try {
      const telemetryKey = 'vw_watchdog_telemetry';
      const existing = JSON.parse(sessionStorage.getItem(telemetryKey) || '[]');
      existing.push({
        module: this.props.moduleName,
        message: error.message,
        stack: info.componentStack?.slice(0, 240),
        timestamp: new Date().toISOString()
      });
      if (existing.length > 15) existing.shift();
      sessionStorage.setItem(telemetryKey, JSON.stringify(existing));
    } catch {
      // silent telemetry fallback
    }

    // 3. Autonomous <200ms recovery on first transient fault
    if (this.state.retryCount === 0 && typeof window !== 'undefined') {
      this.autoRecoverTimer = window.setTimeout(() => {
        this.handleRecover();
      }, 120);
    }
  }

  componentWillUnmount(): void {
    if (this.autoRecoverTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.autoRecoverTimer);
    }
  }

  handleRecover = (): void => {
    try {
      this.props.onAutoReset?.();
    } catch {
      // ignore reset errors
    }
    this.setState((prev) => ({
      hasError: false,
      retryCount: prev.retryCount + 1
    }));
  };

  render(): ReactNode {
    if (this.state.hasError) {
      const { isHi, moduleName } = this.props;
      return (
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border-2 border-[#DFC48C] dark:border-[#D4AF37]/35 text-center space-y-3 shadow-md my-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F7F1E3] dark:bg-[#0F172A] text-[#C59B27] dark:text-[#D4AF37] flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-base sm:text-lg font-bold text-[#14213D] dark:text-[#F8FAFC]">
            {isHi
              ? `${moduleName} को सुरक्षित रूप से रीसेट किया जा रहा है`
              : `Auto-Recovering ${moduleName}`}
          </h3>
          <p className="text-sm text-[#1F2937] dark:text-slate-300 max-w-md mx-auto">
            {isHi
              ? 'एक अस्थायी ब्राउज़र त्रुटि को रोक दिया गया है। नीचे टैप करके तुरंत पुनः प्रारंभ करें।'
              : 'A temporary browser anomaly was isolated safely. Tap below to restore this module immediately.'}
          </p>
          <button
            type="button"
            onClick={this.handleRecover}
            className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#D4AF37] text-[#0F172A] text-sm font-extrabold shadow-md cursor-pointer hover:opacity-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{isHi ? 'पुनः प्रारंभ करें (Recover)' : 'Restore Module'}</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
