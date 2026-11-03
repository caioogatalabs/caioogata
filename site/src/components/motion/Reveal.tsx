'use client'

import { useEffect, useState } from 'react'

/**
 * Copy that changes in place — the home list's active project, a case's
 * caption — revealed on the site's own entrance system.
 *
 * `-inview` is what fires `-entrance`, and it only means anything if the
 * element was mounted without it first — so the class is withheld for two
 * frames after `token` changes: one for the browser to paint the hidden state,
 * one to flip it. Without the double frame the class is already there on the
 * first paint and the reveal is skipped.
 *
 * There is no exit. Keyed by the caller, the outgoing text is unmounted and is
 * simply gone; it never travels with the image.
 */
export function Reveal({
  token,
  className = '',
  children,
}: {
  token: string
  className?: string
  children: React.ReactNode
}) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    setShown(false)
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setShown(true))
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [token])

  return <div className={`${className} ${shown ? '-inview' : ''}`.trim()}>{children}</div>
}
