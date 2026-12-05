import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let display = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        display = `Database permission or sync issue (${parsed.operationType || 'read'} on ${parsed.path || 'collection'}): ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return {
      hasError: true,
      message: display,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08090C] text-[#F4E8D0] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#C9A45C]/30 bg-[#0E121B] p-8 text-center">
            <AlertTriangle className="h-10 w-10 text-[#C9A45C] mx-auto mb-4" />
            <h1 className="font-serif text-2xl font-semibold mb-2">Something went wrong</h1>
            <p className="text-sm text-[#A0A0A0] leading-relaxed mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C9A45C] px-5 py-2.5 text-sm font-semibold text-[#08090C] hover:bg-[#d8b56f] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Reload View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
