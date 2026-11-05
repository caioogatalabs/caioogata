'use client'

import { useEffect, useState } from 'react'
import { useLazyVideo } from '@/hooks/useLazyVideo'
import posterRatios from '@/content/poster-ratios.json'

const POSTER_RATIOS: Record<string, string> = posterRatios

/**
 * A local screen recording (e.g. a menu in use): muted, looping, inline, so it
 * plays like an image would sit. Under reduced motion it never starts and the
 * poster stands in for it. Otherwise loading and playback are gated by
 * `useLazyVideo` — no network cost until the element is about to scroll into
 * view (see that hook for the two-observer rationale).
 *
 * The poster waits behind the same gate. A case used to fetch every gallery
 * still on open — ten requests and ~400 KB on Lukso before any scroll — only
 * because the poster was what gave the element its height. The box now holds
 * the poster's own ratio (`scripts/poster-ratios.mjs`, run before dev and
 * build). A poster missing from that map loads up front and sizes the box, as
 * it did before.
 */
export function LoopVideo({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const [reduced, setReduced] = useState(false)
  const { ref, videoSrc, preload } = useLazyVideo<HTMLVideoElement>(src)
  const ratio = poster ? POSTER_RATIOS[poster] : undefined

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  if (reduced && poster) {
    return <img src={poster} alt={title} loading="lazy" className="w-full h-auto block" />
  }

  return (
    <video
      ref={ref}
      src={videoSrc}
      poster={ratio && !videoSrc ? undefined : poster}
      aria-label={title}
      muted
      loop
      playsInline
      preload={preload}
      className="w-full h-auto block"
      style={ratio ? { aspectRatio: ratio } : undefined}
    />
  )
}
