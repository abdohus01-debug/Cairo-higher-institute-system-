import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { CHILogo } from './CHILogo';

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
    let parsedMessage = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        parsedMessage = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'database'})`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: parsedMessage };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('CHI Portal ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-neutral-200 rounded-xl p-8">
            <div className="flex items-center gap-4 mb-6">
              <CHILogo size="md" />
              <div>
                <h1 className="text-lg font-bold text-neutral-900">
                  Cairo Higher Institute · CHI Student Portal
                </h1>
                <p className="text-xs text-neutral-500">
                  معهد القاهرة العالي للهندسة وعلوم الحاسب والإدارة
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-[#FDF2F4] border border-[#7C1232]/20 text-neutral-800 mb-6">
              <AlertTriangle className="w-5 h-5 text-[#7C1232] shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed">
                <p className="font-semibold text-[#7C1232] mb-1">
                  Portal Session Interrupted
                </p>
                <p className="text-neutral-700 break-words">{this.state.message}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] text-white text-sm font-medium transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload CHI Portal</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
