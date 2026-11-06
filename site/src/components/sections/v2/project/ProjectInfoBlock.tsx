'use client'

import { useInView } from '@/hooks/useInView'
import { useLanguage } from '@/components/providers/LanguageProvider'
import { Grid, GridItem } from '@/components/layout/Grid'
import { ExternalLink } from '@/components/ui/ExternalLink'
import { ROWS, ROW_COPY, ROW_LABEL } from '@/components/sections/v2/project/ProjectAside'
import type { ProjectItem } from '@/content/types'

interface ProjectInfoBlockProps {
  project: ProjectItem
}

/** One row as `ProjectAside` sets it: the label on the lane's first column, the copy on the other three. */
function Row({ label, step, children }: { label: string; step: number; children: React.ReactNode }) {
  return (
    <>
      {/* The 50% on an inner span: the entrance ends at full opacity. */}
      <p className={`-entrance -fade -a-${step} ${ROW_LABEL}`}>
        <span className="opacity-50">{label}</span>
      </p>
      <div className={`-entrance -fade -a-${step + 1} ${ROW_COPY}`}>{children}</div>
    </>
  )
}

/**
 * The foot of the case, on the case's own structure: two lanes of the aside's
 * rows, at its 12px. The first holds columns 1-4 under the aside; the second
 * starts at column 6, the left edge of the images above it. Below `lg` they
 * stack, on the same tracks the aside uses there.
 *
 * A row with nothing to say is left out rather than set as a label over a dash.
 */
export function ProjectInfoBlock({ project }: ProjectInfoBlockProps) {
  const sectionRef = useInView()
  const t = useLanguage().content.ui.project

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="pt-24 pb-8 border-t border-border-subtle"
    >
      <Grid className="gap-y-6 md:gap-y-6">
        <GridItem span={4} start={1} tabletSpan={6} mobileSpan={4}>
          <div className={ROWS}>
            <Row label={t.project} step={0}>{project.title}</Row>
            {project.role && <Row label={t.clientRole} step={2}>{project.role}</Row>}
            {project.year && <Row label={t.year} step={4}>{project.year}</Row>}
          </div>
        </GridItem>

        <GridItem span={4} start={6} tabletSpan={6} mobileSpan={4}>
          <div className={ROWS}>
            {project.technologies && (
              <Row label={t.technologies} step={1}>{project.technologies}</Row>
            )}
            {project.credits && project.credits.length > 0 && (
              <Row label={t.credits} step={3}>
                {project.credits.map((credit, i) => (
                  <p key={i}>
                    {credit.url ? (
                      <a
                        href={credit.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-text-primary focus-visible:text-text-primary transition-colors"
                      >
                        {credit.name}
                      </a>
                    ) : (
                      credit.name
                    )}
                    {/* Names only. `credit.role` stays in the content, unshown:
                        a title per person turned the list into an org chart. */}
                  </p>
                ))}
              </Row>
            )}
            {project.links && project.links.length > 0 && (
              <Row label={t.links} step={5}>
                {project.links.map((link, i) => (
                  <p key={i}>
                    <ExternalLink href={link.url} size="xs">
                      {link.label}
                    </ExternalLink>
                  </p>
                ))}
              </Row>
            )}
          </div>
        </GridItem>
      </Grid>
    </section>
  )
}
