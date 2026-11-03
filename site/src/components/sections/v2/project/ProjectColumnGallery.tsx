'use client'

import type { ProjectSection } from '@/content/types'
import { StaggeredMedia } from './ProjectGalleryStaggered'
import { CASE_BEAT } from './column'

interface ProjectColumnGalleryProps {
  section: ProjectSection
  /**
   * `pairs` — two to a row, for the detail images and loops
   * (`gallery-staggered`). `stack` — one under the other across the column,
   * for the screens of the site itself (`gallery-stick`).
   */
  layout: 'pairs' | 'stack'
}

/**
 * The galleries of the split case template. Every item simply scrolls in with
 * the page — no scroll-linked reveal, the clip the staggered gallery opens its
 * images with — and nothing pins.
 *
 * The column sets the width and the image its own height. The twelve-column
 * gallery capped images at 500px and cropped the rest, which on a wide screen
 * cut the top and foot off a 16:10 capture once the column ran past 800px; a
 * taller capture — a whole section of a site — runs as tall as it is.
 *
 * In pairs, an odd one out keeps its half and sits on the left; it is not
 * stretched to the full row to fill the space. Below `md` the pairs stack too,
 * where half of a phone's width would turn them into thumbnails.
 *
 * The authored `spans` and `colStart` belong to the twelve-column gallery and
 * are not read here; the rows are flattened into one run of items.
 *
 * Stacked screens sit one under the next on the case's own beat
 * (`CASE_BEAT`), the same gap as between the case's blocks. Pairs are details,
 * read as one module: inside it the rows are as far apart as the two halves
 * are — the Grid's gutter both ways — and the beat only falls before and after
 * the module, where the column puts it.
 */
export function ProjectColumnGallery({ section, layout }: ProjectColumnGalleryProps) {
  const items = (section.rows || []).flatMap(row => row.images)
  if (items.length === 0) return null

  return (
    <section
      className={`grid grid-cols-1 items-start ${
        layout === 'pairs' ? 'gap-4 md:grid-cols-2 md:gap-5' : CASE_BEAT
      }`}
    >
      {items.map((item, i) => (
        <StaggeredMedia key={i} item={item} still />
      ))}
    </section>
  )
}
