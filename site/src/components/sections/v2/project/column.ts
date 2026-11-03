/**
 * The one vertical beat of the split case column (`ProjectSplit`): between its
 * blocks, between the lead media and the hero line, between stacked screens
 * and between features — but not inside a module of paired details, which
 * keeps the Grid's gutter both ways (`ProjectColumnGallery`). 128px
 * from `md` up, so the screens of a case read one at a time; 64px on a phone,
 * where 128 would be over half the height of an image drawn at that width.
 *
 * A `row-gap`, which flex columns and grids both read. On the case Grid it
 * also has to win over the Grid's own `gap-4 md:gap-5`, which it does: within
 * one breakpoint Tailwind emits `row-gap` after the `gap` shorthand.
 */
export const CASE_BEAT = 'gap-y-16 md:gap-y-32'

/**
 * The first-line indent of every display line in the case column — the hero
 * line under the lead media and each statement: the line steps in by one of
 * the column's own columns, the indent every headline on the site opens with
 * (see ExperienceHero). Only the display size takes it; labels, captions and
 * the summary do not.
 *
 * Set on a wrapper, with `style={{ textIndent: 'var(--line1-indent)' }}` on the
 * `SplitText` inside, which reads the indent and puts it on the first line
 * only. One column of a track of n with gap g is (100% + g) / n: six of 20px
 * from `lg`, eight of 20px on a tablet, four of 16px on a phone.
 */
export const CASE_INDENT =
  '[--line1-indent:calc(25%_+_4px)] md:[--line1-indent:calc(12.5%_+_2.5px)] lg:[--line1-indent:calc(16.6667%_+_3.333px)]'
