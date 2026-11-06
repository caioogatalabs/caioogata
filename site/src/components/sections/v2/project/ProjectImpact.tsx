'use client'

import { useInView } from '@/hooks/useInView'
import { useLanguage } from '@/components/providers/LanguageProvider'
import { Grid, GridItem } from '@/components/layout/Grid'
import type { ProjectSection } from '@/content/types'
import { LABEL_TYPE, LABEL_LG } from '@/components/ui/label'
import { AnimatedDivider, RevealGroup } from '@/components/motion/SplitText'

interface ProjectImpactProps {
  section: ProjectSection
  /** Set inside the split template's case column, which supplies the grid. */
  column?: boolean
}

/**
 * The numbers sit on the middle third of the page: the first four columns stay
 * empty, and the next four split 2-2 into two stacked blocks (from 1680 up;
 * below that they stack in one). The left block
 * fills first, so three stats read two and one — the same shape as the Figma.
 * Each stat is a rule with the number under it and its caption alongside,
 * aligned to the same top. The rule is the site's `AnimatedDivider`, drawn on
 * the same 4px step the rest of the page uses: 16px above the number and 24px
 * below it, 24 and 32 from `md` up.
 */
function splitIntoColumns<T>(stats: T[]): [T[], T[]] {
  const left = Math.ceil(stats.length / 2)
  return [stats.slice(0, left), stats.slice(left)]
}

/**
 * On a phone the block is the page's own four columns — same gap as the Grid —
 * with the caption on the left two and the number on the right two, both on
 * the rule's top. From `md` up it is a row again, number first.
 *
 * Both texts are trimmed to cap height and baseline, so the caption's first
 * line starts at the number's cap top rather than at the top of its own line
 * box — the two line boxes differ by ~20px of leading and ascender at 72px.
 */
function StatBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="relative grid grid-cols-4 items-start gap-4 pt-4 pb-6 md:flex md:gap-3 md:pt-6 md:pb-8">
      <AnimatedDivider />
      <p className="type-display-lg [text-box:trim-both_cap_alphabetic] col-span-2 col-start-3 row-start-1 whitespace-nowrap text-text-primary md:shrink-0">{value}</p>
      <p className={`${LABEL_LG} [text-box:trim-both_cap_alphabetic] col-span-2 col-start-1 row-start-1 md:flex-1`}>{label}</p>
    </div>
  )
}

export function ProjectImpact({ section, column = false }: ProjectImpactProps) {
  const sectionRef = useInView()
  const t = useLanguage().content.ui.project
  const stats = section.stats

  if (!stats || stats.length === 0) return null

  const columns = splitIntoColumns(stats)

  const groups = columns.map((group, columnIdx) =>
    group.length === 0 ? null : (
      // One group per column: its rules draw together, the way an
      // Education or Skills row does.
      <RevealGroup key={columnIdx} className="flex flex-col">
        {group.map((stat, i) => (
          <StatBlock key={i} value={stat.value} label={stat.label} />
        ))}
      </RevealGroup>
    )
  )

  // In the split template the left lane holds the case summary, so the label
  // moves above the numbers. The case column is six columns wide from `lg`
  // up — two blocks of three fit a 72px number and its caption there, which
  // the four-column track below could not.
  if (column) {
    return (
      <section ref={sectionRef as React.RefObject<HTMLElement>} className="flex flex-col gap-3">
        <span className={`block ${LABEL_TYPE} -entrance -fade -a-0`}>
          <span className="opacity-50">{section.heading || t.results}</span>
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-5">{groups}</div>
      </section>
    )
  }

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="py-8"
    >
      <Grid>
        {/* The label reads from the empty first columns, level with the first
            number — the page's labels sit beside their content, never on a
            line above it. The offset matches the stat's own top padding. */}
        <GridItem span={4} tabletSpan={8} mobileSpan={4} className="pt-4 md:pt-6">
          <span className={`block ${LABEL_TYPE} -entrance -fade -a-0`}>
            <span className="opacity-50">{section.heading || t.results}</span>
          </span>
        </GridItem>

        {/* One track of four columns (5–8). It splits 2-2 only from 1680 up:
            below that — tablets held sideways, laptops — two columns of
            two are too narrow for a 72px number and its caption, and the
            caption ran into the next number. So there the stats stack, each
            using all four columns. An upright tablet has the whole 8-column
            row, so it splits 4-4 again. The inner gap is the Grid's, which
            keeps the split on the page's columns. */}
        <GridItem span={4} start={5} tabletSpan={8} mobileSpan={4}>
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-5 lg:grid-cols-1 min-[105rem]:grid-cols-2">
            {groups}
          </div>
        </GridItem>
      </Grid>
    </section>
  )
}
