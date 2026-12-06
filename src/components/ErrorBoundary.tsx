import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="shell flex h-full items-center justify-center p-4">
        <div role="alert" className="max-w-md rounded-panel bg-white p-6">
          <h1 className="text-lg font-bold">Terjadi kesalahan</h1>
          <p className="mt-2 rounded-input bg-danger-400/25 p-3 text-sm font-medium">{this.state.error.message}</p>
          <p className="mt-2 text-sm font-medium text-ink-600">Data Anda tetap tersimpan di perangkat ini.</p>
          <button type="button" className="press mt-4 h-12 w-full rounded-input bg-ink-900 font-bold text-white" onClick={() => location.reload()}>Muat Ulang</button>
        </div>
      </div>
    );
  }
}
