import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado na aplicação.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-app text-fg p-6">
          <div className="max-w-md w-full rounded-2xl border border-line bg-card p-6 space-y-4 shadow-lg">
            <div className="flex items-center gap-3 text-gold-deep dark:text-gold">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h1 className="font-display text-2xl font-bold text-fg">Algo interrompeu esta sessão</h1>
            </div>
            <p className="text-sm text-muted leading-relaxed">{this.state.message}</p>
            <p className="text-xs text-muted">
              Os seus dados locais (IndexedDB) não foram apagados. Se o problema persistir, exporte um backup em
              Perfil → Definições antes de recarregar.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="tap-target inline-flex items-center justify-center gap-2 rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
            >
              <RotateCcw className="h-4 w-4" /> Voltar ao Início
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
