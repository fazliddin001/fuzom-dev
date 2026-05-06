'use client';
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('[ErrorBoundary] Caught error:', error, errorInfo);
    }
    // Log to Supabase analytics in production
    this.logErrorToSupabase(error, errorInfo);
  }

  private async logErrorToSupabase(error: Error, errorInfo: ErrorInfo) {
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      await supabase.from('error_logs').insert({
        error_message: error.message,
        error_stack: error.stack?.slice(0, 2000) || '',
        component_stack: errorInfo.componentStack?.slice(0, 2000) || '',
        page: typeof window !== 'undefined' ? window.location.pathname : '',
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 500) : '',
      });
    } catch {
      // Silently fail — logging should never break the app
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div
          style={{
            minHeight: '100vh',
            background: '#030303',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"JetBrains Mono", monospace',
            padding: '24px',
          }}
        >
          <div style={{ maxWidth: 480, textAlign: 'center' }}>
            <div
              style={{
                fontSize: 48,
                marginBottom: 16,
                filter: 'drop-shadow(0 0 12px rgba(255,60,60,0.4))',
              }}
            >
              ⚠
            </div>
            <h1
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: '#E8F4FF',
                marginBottom: 8,
                letterSpacing: '0.05em',
              }}
            >
              Something went wrong
            </h1>
            <p
              style={{
                fontSize: 12,
                color: 'rgba(232,244,255,0.4)',
                marginBottom: 24,
                lineHeight: 1.6,
              }}
            >
              An unexpected error occurred. The error has been logged automatically.
            </p>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <pre
                style={{
                  background: 'rgba(255,60,60,0.05)',
                  border: '1px solid rgba(255,60,60,0.15)',
                  borderRadius: 6,
                  padding: '12px 16px',
                  fontSize: 10,
                  color: 'rgba(255,120,120,0.8)',
                  textAlign: 'left',
                  overflow: 'auto',
                  maxHeight: 200,
                  marginBottom: 24,
                }}
              >
                {this.state.error.message}
              </pre>
            )}
            <button
              onClick={this.handleReset}
              style={{
                padding: '10px 24px',
                background: 'rgba(0,180,255,0.1)',
                border: '1px solid rgba(0,180,255,0.3)',
                borderRadius: 6,
                color: '#00B4FF',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.15em',
                cursor: 'pointer',
                marginRight: 12,
              }}
            >
              TRY AGAIN
            </button>
            <button
              onClick={() => (window.location.href = '/homepage')}
              style={{
                padding: '10px 24px',
                background: 'transparent',
                border: '1px solid rgba(232,244,255,0.1)',
                borderRadius: 6,
                color: 'rgba(232,244,255,0.5)',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              GO HOME
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
