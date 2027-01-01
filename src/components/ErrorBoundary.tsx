import React from 'react';

interface State {
  hasError: boolean;
}

const SAFE_ERROR_MESSAGE =
  'An unexpected error occurred. Please reload the page and try again.';

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(_error: Error): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-[#1D1D1D] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#E5E5E0] p-8">
            <h1 className="text-2xl font-bold mb-3">TANEEN – Unexpected Error</h1>
            <p className="text-sm text-[#525252] mb-6 leading-relaxed break-words">
              {SAFE_ERROR_MESSAGE}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-semibold hover:bg-[#E5AC00] transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
