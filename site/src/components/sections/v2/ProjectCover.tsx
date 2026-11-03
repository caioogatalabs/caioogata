'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useLazyVideo } from '@/hooks/useLazyVideo'

/**
 * The frame every project cover sits in.
 *
 * The covers are not a consistent shape — 2.11 on the Azion site, 1.00 on the
 * Console Kit, 1.51 on Huia, and the Design System has no image at all. Dropped
 * straight into a fixed box under `object-cover`, the square one was gutted,
 * the panoramic one lost its top and bottom, and the one without an image was
 * an empty rectangle. So the frame is constant and the image sits inside it:
 * a neutral panel, and a window at screen proportion floating on it.
 *
 * The window is 16:10 at 86% of the panel width. The panel is taller than the
 * window, after bymonolog.com's Success Stories: 3:2 from tablet up, which
 * leaves a near-even margin (47px sides, 44px top and bottom at 1440 — a 16:10
 * panel gave only 30px vertically and the box read squat), and square on
 * mobile, where a 16:10 panel was a thin strip. The image fills the window
 * rather than fitting inside it — the window is already a screen shape, so
 * cropping to it is what makes every project read the same. Assets are 16:10
 * 1920x1200 (PROJECTS-GUIDE.md › Home Cover).
 *
 * No browser chrome. The margin and the corner do the work; drawing a title bar
 * with three dots is a portfolio cliché and fights the rest of the page.
 *
 * The panel is `surface-primary` and not `secondary`: secondary sits at L 0.15
 * against the page's 0.17, so it read as a hole rather than as ground. Primary
 * is 0.22 and lifts away from the page, which is what a ground has to do.
 *
 * With no image the panel stands on its own, which is the whole point of having
 * a panel rather than a bare box.
 *
 * A `.mp4`/`.webm` cover plays as a muted loop. Its still is the same path as
 * `.webp`, shown before playback and instead of it under reduced motion.
 * Loading and playback are gated by `useLazyVideo` — the poster fills the
 * frame until the cover is about to scroll into view.
 */
export function ProjectCover({
  src,
  alt = '',
  priority = false,
}: {
  src?: string
  alt?: string
  /** The first cover in a list: fetched at high priority instead of lazily. */
  priority?: boolean
}) {
  const isVideo = !!src && /\.(mp4|webm)$/.test(src)
  const poster = isVideo ? src.replace(/\.(mp4|webm)$/, '.webp') : undefined
  const [reduced, setReduced] = useState(false)
  const { ref, videoSrc, preload } = useLazyVideo<HTMLVideoElement>(src ?? '')

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  return (
    // `data-cover` and `data-cover-window` are what the cover flight
    // (`lib/cover-flight`) finds: the window is the part that flies into the
    // case, and the panel shrinks away with the rest of the list.
    <div data-cover className="relative flex aspect-square w-full items-center md:aspect-[3/2] justify-center overflow-hidden bg-bg-surface-primary">
      {src && (
        <div data-cover-window className="relative aspect-[16/10] w-[86%] overflow-hidden rounded-[3px] bg-bg-surface-secondary">
          {isVideo && !reduced ? (
            <>
              {/* The still goes through the image optimiser instead of riding
                  on the video's `poster` attribute. As a poster it was served
                  at its authored 1920x1200 into a box of about 544x340, which
                  Lighthouse counted as ~217 KiB of waste on the home alone;
                  as an <Image> the browser picks the variant that fits.
                  It sits under the video rather than inside it, so it is what
                  shows until the file has enough to paint. */}
              <Image
                src={poster!}
                alt=""
                aria-hidden
                fill
                sizes="(min-width: 1024px) 43vw, 78vw"
                quality={90}
                priority={priority}
                loading={priority ? undefined : 'eager'}
                className="object-cover"
              />
              <video
                ref={ref}
                src={videoSrc}
                aria-label={alt || undefined}
                muted
                loop
                playsInline
                preload={preload}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </>
          ) : (
            <Image
              src={isVideo ? poster! : src}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 43vw, 78vw"
              quality={90}
              priority={priority}
              loading={priority ? undefined : 'eager'}
              className="object-cover"
            />
          )}
        </div>
      )}
    </div>
  )
}
