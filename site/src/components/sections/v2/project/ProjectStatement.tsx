'use client'

import { Grid, GridItem } from '@/components/layout/Grid'
import { SplitText } from '@/components/motion/SplitText'
import type { ProjectSection } from '@/content/types'
import { CASE_INDENT } from './column'

interface ProjectStatementProps {
  section: ProjectSection
  /** Set inside the split template's case column, which supplies the grid. */
  column?: boolean
}

/**
 * A display-size line of copy between the numbers and the detail below, on the
 * template's usual eight columns with the first four left empty. It reads as a
 * door into the breakdown that follows, not as a section of its own.
 */
export function ProjectStatement({ section, column = false }: ProjectStatementProps) {
  if (!section.body) return null

  // In the case column the line opens one column in, like the hero line
  // above it (`CASE_INDENT`).
  const text = (
    <SplitText
      type="line"
      text={section.body}
      className="type-display text-text-primary"
      style={column ? { textIndent: 'var(--line1-indent)' } : undefined}
      staggerMs={120}
      durationMs={1100}
      baseDelayMs={100}
    />
  )

  if (column) return <section className={CASE_INDENT}>{text}</section>

  return (
    <section className="py-8">
      <Grid>
        <GridItem span={8} start={5} tabletSpan={8} mobileSpan={4}>
          {text}
        </GridItem>
      </Grid>
    </section>
  )
}
