import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-6 text-center">
          <div className="w-24 h-24 rounded-full bg-red-500/20 flex items-center justify-center mb-6 animate-pulse">
            <AlertTriangle size={48} className="text-red-500" />
          </div>
          <h1 className="text-2xl font-display font-bold mb-2">System Malfunction</h1>
          <p className="text-gray-400 font-tech mb-8 max-w-xs">
            A critical rendering error occurred. The interface has been suspended to prevent data corruption.
          </p>
          <div className="bg-gray-900 p-4 rounded-lg text-xs font-mono text-left w-full max-w-md overflow-auto mb-8 border border-gray-800">
             {this.state.error?.toString()}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-8 py-3 bg-[var(--primary)] rounded-full font-bold uppercase tracking-widest hover:scale-105 transition-transform"
          >
            <RotateCcw size={18} />
            Reboot System
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}