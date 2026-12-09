import { Component } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled UI error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-6 text-[var(--text-primary)]">
          <div className="max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-xs">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[var(--danger)]">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h1 className="mt-4 text-lg font-semibold tracking-tight">Something went wrong</h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              An unexpected display error occurred. Reload the page to return to your gallery.
            </p>
            <Button
              variant="primary"
              size="sm"
              className="mt-6"
              onClick={() => window.location.reload()}
            >
              <RotateCw className="h-3.5 w-3.5" />
              Reload gallery
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
