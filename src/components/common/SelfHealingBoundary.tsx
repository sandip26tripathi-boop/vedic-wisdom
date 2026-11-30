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

/**
 * Self-Healing React Error Boundary
 * Isolates runtime anomalies inside individual modules (Compass, Scanner,
 * Floor Plan Uploader, Report View), logs telemetry silently, and provides
 * automatic / one-tap state recovery so the app never white-screens.
 */
export class SelfHealingBoundary extends Component<
  SelfHealingBoundaryProps,
  SelfHealingBoundaryState
> {
  constructor(props: SelfHealingBoundaryProps) {
    super(props);
    this.state = { hasError: false, retryCount: 0 };
  }

  static getDerivedStateFromError(): Partial<SelfHealingBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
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
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1A1816] border-2 border-amber-400/60 text-center space-y-3 shadow-md my-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-base sm:text-lg font-bold text-[#1E1B18] dark:text-white">
            {isHi
              ? `${moduleName} को सुरक्षित रूप से रीसेट किया जा रहा है`
              : `Auto-Recovering ${moduleName}`}
          </h3>
          <p className="text-xs text-stone-600 dark:text-stone-400 max-w-md mx-auto">
            {isHi
              ? 'एक अस्थायी ब्राउज़र त्रुटि को रोक दिया गया है। नीचे टैप करके तुरंत पुनः प्रारंभ करें।'
              : 'A temporary browser anomaly was isolated safely. Tap below to restore this module immediately.'}
          </p>
          <button
            type="button"
            onClick={this.handleRecover}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4A0E17] text-amber-200 text-xs font-bold shadow-md cursor-pointer hover:bg-[#5f131f]"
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
