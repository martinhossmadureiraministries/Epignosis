import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  details?: string;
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
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed && parsed.operationType) {
        return {
          hasError: true,
          message: 'Erro de permissão ou sincronização com a nuvem Firebase.',
          details: `${parsed.operationType.toUpperCase()} em ${parsed.path ?? 'desconhecido'}: ${parsed.error ?? ''}`,
        };
      }
    } catch {
      // Non-JSON runtime error
    }
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado na aplicação.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4] dark:bg-[#111318] p-6">
          <div className="max-w-md w-full rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center gap-3 text-[#B45309] dark:text-amber-400">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h1 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                Algo interrompeu esta sessão
              </h1>
            </div>
            <p className="text-sm text-[#57534E] dark:text-slate-300 leading-relaxed">
              {this.state.message}
            </p>
            {this.state.details && (
              <p className="text-xs font-mono text-[#78716C] dark:text-slate-400 break-words">
                {this.state.details}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '', details: undefined });
                window.location.href = '/';
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4E89] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163C6A]"
            >
              <RotateCcw className="h-4 w-4" />
              Voltar ao Início
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
