import { getLenis } from '@/components/layout/SmoothScroll'

/**
 * The cover flight: a project's cover leaving the home list and settling where
 * the open case shows its lead media, while the route changes underneath —
 * no reload and no blank frame between the two pages. Reference:
 * brandonyasin.com, opening a case from its home.
 *
 * It runs outside React on purpose. The cover has to outlive the page it comes
 * from, and only the root layout survives a soft navigation, so the moving
 * copy is a plain element on `<body>` rather than a component in either page.
 *
 * 1. `takeOff`, on the click: a copy of the cover's window is laid over it and
 *    the list goes — `html.-in-flight` fades `#main-content` and shrinks the
 *    other covers (globals.css). Once it has gone the page is put back at its
 *    top, out of sight, and the route changes.
 * 2. `land`, called by the case's lead once it is mounted: when the lead knows
 *    its size the copy flies to its box, the case fades in under it and its
 *    entrances play from the start, and the copy dissolves into the lead —
 *    the same recording on some cases, a different still, loop or embed on
 *    others.
 *
 * Under reduced motion there is no flight; the link changes the route as it
 * would anyway.
 */

/** The list going, before the route changes. */
const LEAVE_MS = 400
/** The copy travelling from the list to the case. */
const FLY_MS = 900
/** The copy giving way to the lead it landed on. */
const DISSOLVE_MS = 350
/** The case fading in under the copy (`#main-content` in globals.css). */
const PAGE_IN_MS = 450
/** Longest the copy waits for the lead to know its size, and later to paint. */
const WAIT_MS = 700
/** A flight that never lands — the route failed, the reader went back — clears itself. */
const ABANDON_MS = 5000

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)' // --ease-fiddle

interface Flight {
  slug: string
  layer: HTMLDivElement
  cover: HTMLElement
  abandon: number
  landing: boolean
}

let flight: Flight | null = null

/** The case a cover is flying into, if any. The lead reads it to hold its own entrance. */
export function arrivingSlug() {
  return flight?.slug ?? null
}

/**
 * Lifts the cover off the list. `go` changes the route and is called once the
 * list has gone. Returns false when there is nothing to fly — reduced motion,
 * a cover with no image, a flight already under way — and the caller lets its
 * link navigate on its own.
 */
export function takeOff(slug: string, cover: HTMLElement, go: () => void): boolean {
  if (flight || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const rect = cover.getBoundingClientRect()
  if (!rect.width || !rect.height) return false

  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: getComputedStyle(cover).borderRadius,
    overflow: 'hidden',
    zIndex: '60',
    pointerEvents: 'none',
  })

  // The window as it is — its still and its loop — stretched to the layer,
  // which is what changes size from here on.
  const copy = cover.cloneNode(true) as HTMLElement
  Object.assign(copy.style, { width: '100%', height: '100%', aspectRatio: 'auto', borderRadius: '0' })
  layer.appendChild(copy)
  document.body.appendChild(layer)

  // The loop carries on from the frame it was on.
  const playing = cover.querySelector('video')
  const loop = copy.querySelector('video')
  if (playing && loop) {
    loop.muted = true
    loop.currentTime = playing.currentTime
    void loop.play().catch(() => {})
  }

  cover.style.visibility = 'hidden'
  document.documentElement.classList.add('-in-flight')
  getLenis()?.stop()

  flight = { slug, layer, cover, abandon: window.setTimeout(clear, ABANDON_MS), landing: false }

  window.setTimeout(() => {
    // The case opens at its top. The list is out of sight by now, so the jump
    // does not show.
    getLenis()?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)
    go()
  }, LEAVE_MS)

  return true
}

/**
 * Brings the copy down on the case's lead. `target` is the lead media's box;
 * null when the case has none, and the copy simply gives way to the page.
 */
export function land(slug: string, target: HTMLElement | null) {
  const f = flight
  if (!f || f.slug !== slug || f.landing) return
  f.landing = true
  window.clearTimeout(f.abandon)

  const media = target?.querySelector<HTMLElement>('video, img, iframe') ?? null

  const arrive = () => {
    const main = document.getElementById('main-content')
    document.documentElement.classList.remove('-in-flight')
    if (main) replayEntrances(main)
    getLenis()?.start()
    // The copy stays until the case is fully back and the lead has a frame to
    // show, then dissolves into it.
    Promise.all([wait(PAGE_IN_MS), ready(media, 'paint')]).then(() => {
      f.layer
        .animate([{ opacity: 1 }, { opacity: 0 }], { duration: DISSOLVE_MS, easing: 'linear', fill: 'forwards' })
        .finished.then(clear, clear)
    })
  }

  if (!target) {
    arrive()
    return
  }

  ready(media, 'size').then(() => {
    const to = target.getBoundingClientRect()
    const s = f.layer.style
    f.layer
      .animate(
        [
          { left: s.left, top: s.top, width: s.width, height: s.height, borderRadius: s.borderRadius },
          { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px`, borderRadius: '0px' },
        ],
        { duration: FLY_MS, easing: EASE, fill: 'forwards' },
      )
      .finished.then(arrive, arrive)
  })
}

/** Ends the flight from wherever it got to and gives the page back. */
function clear() {
  const f = flight
  if (!f) return
  window.clearTimeout(f.abandon)
  f.layer.remove()
  f.cover.style.visibility = ''
  flight = null
  document.documentElement.classList.remove('-in-flight')
  getLenis()?.start()
}

/**
 * Resolves once the lead media knows its size (`size`) or has a frame to show
 * (`paint`), or after `WAIT_MS` either way. An embed's box is set by its own
 * padding, so it is ready as it mounts.
 */
function ready(media: HTMLElement | null, what: 'size' | 'paint'): Promise<void> {
  return new Promise(resolve => {
    const done = () => {
      window.clearTimeout(timer)
      resolve()
    }
    const timer = window.setTimeout(done, WAIT_MS)
    if (media instanceof HTMLVideoElement) {
      if (media.readyState >= (what === 'size' ? 1 : 2)) return done()
      media.addEventListener(what === 'size' ? 'loadedmetadata' : 'loadeddata', done, { once: true })
    } else if (media instanceof HTMLImageElement) {
      if (media.complete && media.naturalWidth) return done()
      media.addEventListener('load', done, { once: true })
    } else {
      done()
    }
  })
}

const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms))

/**
 * Plays a page's entrances again from the start. They fired while the page
 * was hidden under the flight, so by the time it fades in they would only be
 * standing there: `.-hold` (globals.css) takes the transition off while each
 * `-inview` is removed, and the next frame puts them back.
 */
function replayEntrances(root: HTMLElement) {
  const shown = Array.from(root.querySelectorAll<HTMLElement>('.-inview'))
  root.classList.add('-hold')
  shown.forEach(el => el.classList.remove('-inview'))
  void root.offsetHeight
  root.classList.remove('-hold')
  requestAnimationFrame(() => shown.forEach(el => el.classList.add('-inview')))
}
