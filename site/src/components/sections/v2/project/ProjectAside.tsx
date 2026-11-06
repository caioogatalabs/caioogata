'use client'

import { useEffect, useRef } from 'react'
import { useInView } from '@/hooks/useInView'
import { Reveal } from '@/components/motion/Reveal'
import { useLanguage } from '@/components/providers/LanguageProvider'
import type { ProjectItem, ProjectSection } from '@/content/types'
import { LABEL_TYPE } from '@/components/ui/label'

interface ProjectAsideProps {
  project: ProjectItem
  projectIndex: number
  challenge?: ProjectSection
  /** The described image beside the lane right now, whose text replaces the summary. */
  caption?: { name: string; description: string }
  /** False once the case's described images have begun: the summary does not come back after them. */
  summaryShown?: boolean
}

/**
 * The case's running copy: 12px, the size of the site's small sans text (the
 * navigation strip's), in the secondary tone. Both it and the label are
 * trimmed to the cap height, so a row's two first lines start level.
 */
export const COPY = 'text-pretty text-[12px] leading-[1.5] text-text-secondary [text-box:trim-start_cap_alphabetic]'
export const ROW_LABEL = `${LABEL_TYPE} [text-box:trim-start_cap_alphabetic]`
export const ROW_COPY = `col-span-3 md:col-span-5 lg:col-span-3 ${COPY}`

/** The rows' grid: the lane's own columns, four on a phone, six of a tablet's eight, four from `lg`. */
export const ROWS = 'grid grid-cols-4 gap-x-4 gap-y-6 md:grid-cols-6 md:gap-x-5 lg:grid-cols-4'

/**
 * Publishes the aside's own height as `--aside-h`, which its sticky `top`
 * needs (see below). Measured, because the copy rewraps with the width and
 * differs from case to case by a factor of two.
 */
function useOwnHeight() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const apply = () => el.style.setProperty('--aside-h', `${el.offsetHeight}px`)
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    apply()
    return () => ro.disconnect()
  }, [])

  return ref
}

/**
 * One row: the label on the lane's first column, the copy from the second.
 *
 * The rows fade in rather than mask down: `-mask-down` leaves `clip-path:
 * inset(0)` on the element, and with the box trimmed to the cap height the
 * ascenders that rise above it (f, k, the T's bar at small sizes) were cut.
 */
function Row({ label, children, step }: { label: string; children: React.ReactNode; step: number }) {
  return (
    <>
      {/* The 50% on an inner span: the entrance ends at full opacity. */}
      <h2 className={`-entrance -fade -a-${step} ${ROW_LABEL}`}>
        <span className="opacity-50">{label}</span>
      </h2>
      <p className={`-entrance -fade -a-${step + 1} ${ROW_COPY}`}>
        {children}
      </p>
    </>
  )
}

/**
 * The left lane of the split case template: what the project is, the problem
 * and the answer, held on screen while the case scrolls beside it.
 *
 * The data stamp and the title as the home list's caption sets them, then one
 * row per subject — the label on the first of the lane's four columns, the
 * copy on the other three, on the page's own tracks (huyml.co/project/wonjyou
 * is the reference). The rows' grid follows the lane: four columns on a
 * phone, six of a tablet's eight, four from `lg` up.
 *
 * From `lg` up it is sticky and sits at the foot of the screen, its last line
 * 32px above the navigation strip (41px). That is what the `top` works out:
 * the screen's height less the aside's own and that clearance. Sticky moves
 * the aside down to it from the first frame, so it never starts under the
 * header either. A summary taller than the room between the header and the
 * strip keeps its place below the header and scrolls with the page until its
 * last line reaches the same clearance, then pins there.
 *
 * While a described image is beside it (`caption`, from `ProjectSplit`), the
 * lane tells that image instead: its name as the label and its description
 * as the copy, one row in the same grid. The summary fades out and the
 * caption fades in over it, both set on the same grid cell and both standing
 * on its foot, so the caption's last line lands where the summary's was and
 * the lane keeps the summary's height — its `top` never moves under the
 * reader. The caption is `aria-hidden`: the same text is in
 * the column, `sr-only` beside its own media.
 *
 * The summary only holds the lane before the first described image. Past the
 * last one the lane is left empty (`summaryShown` false, no caption), and the
 * summary returns only if the reader scrolls back above the run. Hidden, it
 * is only transparent, so the h1 stays in the accessibility tree.
 */
export function ProjectAside({
  project,
  projectIndex,
  challenge,
  caption,
  summaryShown = true,
}: ProjectAsideProps) {
  const t = useLanguage().content.ui.project
  const stickyRef = useOwnHeight()
  const inViewRef = useInView({ threshold: 0 })

  return (
    <div
      ref={stickyRef}
      className="lg:sticky"
      style={{ top: 'calc(100svh - var(--aside-h, 0px) - 2rem - 41px)' }}
    >
      <div className="grid">
        {/* The fade sits on a wrapper: the element under it takes `-inview`
            from its observer, and a className React rewrote there would
            drop that class and hide the summary for good. */}
        <div
          className={`col-start-1 row-start-1 self-end transition-opacity duration-300 ${
            summaryShown ? '' : 'opacity-0'
          }`}
        >
          <div ref={inViewRef as React.RefObject<HTMLDivElement>} className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <span className={`-entrance -mask-down -a-0 ${LABEL_TYPE}`}>
                <span className="opacity-50">
                  {['prj', project.year].filter(Boolean).join('_')} // {String(projectIndex + 1).padStart(3, '0')}
                </span>
              </span>
              <h1 className="-entrance -mask-down -a-1 text-balance text-2xl font-semibold text-text-primary">
                {project.title}
              </h1>
            </div>

            <div className={ROWS}>
              <Row label={t.project} step={2}>
                {project.description}
              </Row>
              {challenge?.challenge && (
                <Row label={challenge.heading || t.challenge} step={4}>
                  {challenge.challenge}
                </Row>
              )}
              {challenge?.solution && (
                <Row label={challenge.solutionHeading || t.solution} step={6}>
                  {challenge.solution}
                </Row>
              )}
            </div>
          </div>
        </div>

        {caption && (
          <div aria-hidden className="col-start-1 row-start-1 self-end">
            <Reveal key={caption.name} token={caption.name} className={ROWS}>
              <p className={`-entrance -fade -a-0 ${ROW_LABEL}`}>
                <span className="opacity-50">{caption.name}</span>
              </p>
              <p className={`-entrance -fade -a-1 ${ROW_COPY}`}>{caption.description}</p>
            </Reveal>
          </div>
        )}
      </div>
    </div>
  )
}
