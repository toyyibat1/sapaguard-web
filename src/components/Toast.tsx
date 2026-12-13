import { useEffect } from 'react'

export interface ToastMessage {
  /** Changing the id restarts the timer, even if the text is the same. */
  id: number
  text: string
  action?: { label: string; run: () => void }
}

interface ToastProps {
  toast: ToastMessage | null
  onDismiss: () => void
  durationMs?: number
}

/** Bottom-of-screen message with an optional action such as "Undo". */
export function Toast({ toast, onDismiss, durationMs = 5000 }: ToastProps) {
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(onDismiss, durationMs)
    return () => clearTimeout(timer)
  }, [toast, onDismiss, durationMs])

  return (
    // The live region is always in the DOM so screen readers announce new text.
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      {toast && (
        <div className="pointer-events-auto flex items-center gap-4 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl dark:bg-white dark:text-slate-900">
          <span>{toast.text}</span>
          {toast.action && (
            <button
              type="button"
              className="font-bold text-mint uppercase"
              onClick={() => {
                toast.action?.run()
                onDismiss()
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
