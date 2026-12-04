import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('CareerOS ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyText = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.operationType && parsed?.error) {
          friendlyText = `Database ${parsed.operationType} error on ${parsed.path || 'workspace'}: ${parsed.error}`;
        }
      } catch {
        // standard message
      }

      return (
        <div className="min-h-screen bg-[#080D18] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#101726] border border-white/[0.08] rounded-xl p-8 space-y-5">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h1 className="text-lg font-display font-semibold text-white">
                Workspace Interrupted
              </h1>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {friendlyText}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Reload CareerOS
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
