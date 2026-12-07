import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F4EA] flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3">
            <h1 className="text-lg font-bold text-[#1C2433]">Something went wrong</h1>
            <p className="text-sm text-[#1C2433]/80">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="min-h-[48px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold"
            >
              Reload Ninaivu
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
