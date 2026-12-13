import type { ComponentProps } from 'react'

type CardProps = ComponentProps<'section'> & {
  /** Hex colour for a soft glow in the top-left corner. */
  tint?: string
}

/** Frosted "glass" surface used by every dashboard panel. */
export function Card({ tint, className = '', style, children, ...rest }: CardProps) {
  return (
    <section
      {...rest}
      className={`rounded-3xl border border-black/5 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04] ${className}`}
      style={{
        ...style,
        // `22` on the end of a hex colour is ~13% alpha.
        backgroundImage: tint ? `radial-gradient(120% 90% at 0% 0%, ${tint}22, transparent 60%)` : undefined,
      }}
    >
      {children}
    </section>
  )
}
