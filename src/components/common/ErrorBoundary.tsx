import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="rounded border border-[#A31C1B]/50 bg-[#242424] p-6 text-sm text-[#F5F5F5]">
          <p className="font-semibold text-[#A31C1B]">Visualization Fallback Activated</p>
          <p className="mt-1 text-xs text-[#A0A0A0]">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
