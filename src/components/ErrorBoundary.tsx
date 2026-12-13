import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State {
  error: Error | null
}

/**
 * Catches render errors (for example IndexedDB being blocked in a private
 * window) and shows a friendly screen instead of a blank page.
 * Error boundaries still have to be class components in React 19.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SapaGuard crashed:', error, info.componentStack)
  }

  override render() {
    if (!this.state.error) return this.props.children
    return (
      <main className="mx-auto grid min-h-dvh max-w-md place-content-center gap-4 p-6 text-center">
        <p className="text-5xl" aria-hidden="true">
          🛡️
        </p>
        <h1 className="text-xl font-extrabold">Something went wrong</h1>
        <p className="opacity-70">
          SapaGuard stores your data in this browser. If you are in a private window or have blocked site
          storage, allow it and reload.
        </p>
        <p className="font-mono text-xs opacity-50">{this.state.error.message}</p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="mx-auto rounded-full bg-mint px-5 py-2 font-bold text-obsidian"
        >
          Reload
        </button>
      </main>
    )
  }
}
