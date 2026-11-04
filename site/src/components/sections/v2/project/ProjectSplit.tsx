'use client'

import { useEffect, useRef, useState } from 'react'
import type { ProjectItem, ProjectSection } from '@/content/types'
import { useInView } from '@/hooks/useInView'
import { Grid, GridItem } from '@/components/layout/Grid'
import { SplitText } from '@/components/motion/SplitText'
import { HeroMedia } from './ProjectHero'
import { ProjectAside } from './ProjectAside'
import { ProjectImpact } from './ProjectImpact'
import { ProjectStatement } from './ProjectStatement'
import { ProjectColumnGallery } from './ProjectColumnGallery'
import { ProjectGalleryFeatureList } from './ProjectGalleryFeatureList'
import { CASE_BEAT, CASE_INDENT } from './column'
import { arrivingLoop, arrivingSlug, land } from '@/lib/cover-flight'

interface ProjectSplitProps {
  project: ProjectItem
  projectIndex: number
}

type Feature = NonNullable<ProjectSection['features']>[number]

/** The entry line has not reached the first described image yet. */
const BEFORE = -1
/** The block after the last described image has crossed the entry line. */
const AFTER = -2

/**
 * Where a described image takes the left lane: 85% down the screen. The image
 * has just come in at the foot — 15% of the screen's height of it in view —
 * when its caption replaces the lane's text.
 */
const ENTRY_LINE = 0.85

/**
 * Which described image owns the left lane: the last one whose top has risen
 * past the entry line. The caption changes as the image comes in from the
 * foot of the screen — at the middle line, the home list's rule, it changed
 * once the image was half-way up and already being read. It holds through the
 * gap to the next image. Above the run the lane is the summary's (`BEFORE`).
 * Once the block that follows the run's last image has crossed the same line,
 * the lane is left empty (`AFTER`): the summary opens the case and is not told
 * again at its end, and the last caption does not ride on beside media it does
 * not describe. Only from `lg` up, where the lane is pinned beside the images
 * — below it the captions stay under their media and the lane is never
 * handed over.
 *
 * A scroll listener rather than an observer: the decision also reads the
 * block after the run, which is not one of the registered media.
 */
function useEntryLine(media: React.MutableRefObject<(HTMLElement | null)[]>, count: number) {
  const [active, setActive] = useState(BEFORE)

  useEffect(() => {
    const els = media.current.slice(0, count).filter(Boolean) as HTMLElement[]
    if (els.length === 0) return
    const wide = window.matchMedia('(min-width: 64rem)')

    // What ends each image's turn. An image with another after it in its own
    // list needs none — the next one takes over. The last of a list hands over
    // to the block after the list (media → feature → list → next block), or,
    // at the very foot of the column, to its own bottom edge.
    const ends = els.map(el => {
      const feature = el.parentElement
      if (feature?.nextElementSibling) return null
      const next = feature?.parentElement?.nextElementSibling
      return next ? { el: next, edge: 'top' as const } : { el, edge: 'bottom' as const }
    })

    let ticking = false
    const resolve = () => {
      ticking = false
      if (!wide.matches) {
        setActive(BEFORE)
        return
      }
      const line = window.innerHeight * ENTRY_LINE
      let last = BEFORE
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= line) last = i
      })
      if (last === BEFORE) {
        setActive(BEFORE)
        return
      }
      const end = ends[last]
      const ended = end && end.el.getBoundingClientRect()[end.edge] <= line
      setActive(ended ? AFTER : last)
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(resolve)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    wide.addEventListener('change', resolve)
    resolve()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      wide.removeEventListener('change', resolve)
    }
  }, [media, count])

  return active
}

/**
 * What the case opens on: its lead media, the project's own work before any
 * copy, and the hero line under it. The media runs the column's full width
 * with no gradient behind it.
 *
 * From `lg` up the first screen is the media and the summary beside it,
 * standing on one line: the media's foot sits level with the summary's last
 * line, 32px above the navigation strip (41px). Its box takes the room from
 * the top of the case (the header, then the Grid's 32px) down to that line
 * and sets the media at the bottom of it. The hero line falls below the fold
 * and arrives with the scroll, as every statement in the column does. A media
 * taller than that room keeps its place under the header.
 *
 * The hero line is a beat (`CASE_BEAT`) under the media, its first line
 * stepped in by one column (`CASE_INDENT`).
 *
 * The lead is the hero section's own `image` — the hero of the site that was
 * built, where there is one — and falls back to the project's first image,
 * which is what the old template's hero shows.
 *
 * Opened from the home list, the case arrives under its cover, flying in from
 * the list (`lib/cover-flight`): the lead tells the flight where to land and
 * skips its own entrance, since the cover is already standing on it. When the
 * lead is the cover's own loop, it renders no video of its own: the box is
 * left empty at the loop's shape and the cover's loop moves into it, still
 * playing.
 */
function ProjectLead({ project, hero }: { project: ProjectItem; hero?: ProjectSection }) {
  // The observer on the wrapper and the entrance on the media inside it:
  // `-mask-down` clips its own element, and an observed element wearing it
  // reports ratio 0 and never fires.
  const ref = useInView({ threshold: 0 })
  const media = hero?.image ?? project.images[0]
  const [arriving] = useState(() => arrivingSlug() === project.slug)
  const [loop] = useState(() => (arriving && media?.type === 'video' ? arrivingLoop(media.src) : null))
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (arriving) land(project.slug, box.current, loop && media ? { label: media.title } : undefined)
  }, [arriving, loop, media, project.slug])

  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className={`flex flex-col ${CASE_BEAT}`}>
      {media && (
        <div className="lg:flex lg:min-h-[calc(100svh-var(--header-h)-4rem-41px)] lg:flex-col lg:justify-end">
          <div
            ref={box}
            className={arriving ? undefined : '-entrance -mask-down'}
            style={loop ? { aspectRatio: loop } : undefined}
          >
            {!loop && <HeroMedia media={media} />}
          </div>
        </div>
      )}
      {hero?.body && (
        <div className={CASE_INDENT}>
          <SplitText
            type="line"
            text={hero.body}
            className="type-display text-text-primary"
            style={{ textIndent: 'var(--line1-indent)' }}
            staggerMs={120}
            durationMs={1100}
            baseDelayMs={100}
          />
        </div>
      )}
    </div>
  )
}

/** One block of the case column, in its column form. */
function ColumnBlock({
  section,
  registerMedia,
}: {
  section: ProjectSection
  registerMedia: (index: number, el: HTMLDivElement | null) => void
}) {
  switch (section.type) {
    // Nothing pins in this template: the screens stack and scroll in.
    case 'gallery-stick':
      return <ProjectColumnGallery section={section} layout="stack" />
    case 'impact':
      return <ProjectImpact section={section} column />
    case 'statement':
      return <ProjectStatement section={section} column />
    case 'gallery-staggered':
      return <ProjectColumnGallery section={section} layout="pairs" />
    case 'gallery-feature-list':
      return <ProjectGalleryFeatureList section={section} column registerMedia={registerMedia} />
    // `gallery-full-detail` and `gallery-full-bleed` are in no case today;
    // they get a column form when one uses them.
    default:
      return null
  }
}

/**
 * The split case template: the summary on the left, the case on the right.
 *
 * From `lg` up the case runs down six columns (6–11) — lead media, hero line,
 * galleries, numbers, statements — and `ProjectAside` holds the first four,
 * sticky. Column 5 is air between the two, and column 12 is air at the right
 * edge, so the case does not run into the side of the screen. Below `lg` it is
 * one column: the lead first, so a phone still opens on the work, then the
 * summary, then the rest of the case.
 *
 * That order is why the case column is two grid items, not one. On a phone
 * the aside has to land between the lead and the rest; from `lg` up the two
 * stack in rows 1 and 2 of columns 6–11 and the aside spans both rows beside
 * them, which also gives its sticky child the whole case to travel through.
 * The row gap is the column's own beat, so the seam between the two items
 * reads like any other gap in the column.
 *
 * The lane is shared. Once a described image (a `gallery-feature-list`
 * entry) comes in from the foot of the screen, the lane tells that image's
 * name and description instead of the summary (`useEntryLine`).
 */
export function ProjectSplit({ project, projectIndex }: ProjectSplitProps) {
  const sections = project.sections || []
  const hero = sections.find(s => s.type === 'hero')
  const challenge = sections.find(s => s.type === 'challenge')
  const body = sections.filter(s => s.type !== 'hero' && s.type !== 'challenge' && s.type !== 'info')

  // Every described image of the case in reading order, across however many
  // feature lists it has, and their media elements at the same indices.
  const features: Feature[] = body.flatMap(s => (s.type === 'gallery-feature-list' ? s.features ?? [] : []))
  const featureMedia = useRef<(HTMLElement | null)[]>([])
  const active = useEntryLine(featureMedia, features.length)

  // Each feature list's first index in `features`.
  let offset = 0
  const starts = body.map(s => {
    const start = offset
    if (s.type === 'gallery-feature-list') offset += s.features?.length ?? 0
    return start
  })

  return (
    <Grid className={`${CASE_BEAT} pt-8 pb-16`}>
      <GridItem span={6} start={6} tabletSpan={8} mobileSpan={4} className="lg:row-start-1">
        <ProjectLead project={project} hero={hero} />
      </GridItem>

      <GridItem span={4} start={1} tabletSpan={6} mobileSpan={4} className="lg:row-span-2 lg:row-start-1">
        <ProjectAside
          project={project}
          projectIndex={projectIndex}
          challenge={challenge}
          caption={active >= 0 ? features[active] : undefined}
          summaryShown={active === BEFORE}
        />
      </GridItem>

      <GridItem span={6} start={6} tabletSpan={8} mobileSpan={4} className={`flex flex-col ${CASE_BEAT} lg:row-start-2`}>
        {body.map((section, i) => (
          <ColumnBlock
            key={i}
            section={section}
            registerMedia={(index, el) => {
              featureMedia.current[starts[i] + index] = el
            }}
          />
        ))}
      </GridItem>
    </Grid>
  )
}
