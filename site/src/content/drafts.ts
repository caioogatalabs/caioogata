import type { Content } from './types'

/**
 * Cases that are written and kept in the content but not yet on the live
 * site. Organne and Social Docs were held back from the deploy that took the
 * split case template to production (2026-11-03), to be published later;
 * Social Docs went live the same day, Organne is still held.
 *
 * A production build drops them from the content, so no list, route, lateral
 * navigation, sitemap or llms file names them; `next dev` keeps them in to be
 * worked on. Publishing one is taking its slug out of here and deploying.
 */
export const DRAFT_SLUGS: readonly string[] = ['organne']

const HIDE_DRAFTS = process.env.NODE_ENV === 'production'

/** Whether the case is held back from this build. */
export function isDraft(slug: string): boolean {
  return HIDE_DRAFTS && DRAFT_SLUGS.includes(slug)
}

/** The content with the held-back cases taken out of the project list. */
export function published(content: Content): Content {
  if (!HIDE_DRAFTS) return content
  return {
    ...content,
    projects: {
      ...content.projects,
      items: content.projects.items.filter(p => !isDraft(p.slug)),
    },
  }
}
