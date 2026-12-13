import { useId, type ReactNode } from 'react'

export const inputClass =
  'w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-base outline-none transition focus:border-mint focus:ring-2 focus:ring-mint/30 aria-invalid:border-coral dark:border-white/10 dark:bg-obsidian'

interface FieldProps {
  label: string
  error?: string
  hint?: string
  /** Receives the ids to wire onto the input, so label and error are announced with it. */
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
}

/** Label + input + error message, with the accessibility attributes connected. */
export function Field({ label, error, hint, children }: FieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': message ? messageId : undefined })}
      {message && (
        <p id={messageId} className={`text-xs ${error ? 'font-semibold text-coral' : 'opacity-60'}`}>
          {message}
        </p>
      )}
    </div>
  )
}
