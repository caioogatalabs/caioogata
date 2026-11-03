'use client'

import React from 'react'
import type { ProjectItem } from '@/content/types'
import { useLanguage } from '@/components/providers/LanguageProvider'
import { ProjectInfoBlock } from './ProjectInfoBlock'
import { ProjectSplit } from './ProjectSplit'
import { PageNavigation } from '@/components/sections/v2/PageNavigation'

interface ProjectPageShellProps {
  project: ProjectItem
}

/**
 * An open case: the split template (`ProjectSplit`) — the summary pinned on
 * the left, the case down columns 6–11 — then the navigation strip and the
 * credits. Every case is on it; the template it replaced (a text hero, the
 * media over a gradient, pinned galleries on the twelve columns) is kept at
 * the git tag `pre-split-rollout`.
 *
 * The whole case is the body, so the strip is pinned from the first screen
 * and the header steps aside as soon as the case reaches the top. HeaderBar
 * watches `data-project-body` for that.
 */
export function ProjectPageShell({ project: projectFromRoute }: ProjectPageShellProps) {
  // The route resolves the slug in its own language; the lookup here keeps the
  // lateral list and the index in the same file as the page.
  const { content } = useLanguage()
  const projects = content.projects.items
  const project = projects.find(p => p.slug === projectFromRoute.slug) ?? projectFromRoute
  const lateralItems = projects.map(p => ({
    href: `/projects/${p.slug}`,
    title: p.title,
  }))
  const projectIndex = projects.findIndex(p => p.slug === project.slug)
  const infoSection = (project.sections || []).find(s => s.type === 'info')

  return (
    <div className="min-h-screen bg-bg overflow-x-clip">
      <div data-project-body>
        <ProjectSplit project={project} projectIndex={projectIndex} />
        <PageNavigation
          sticky="bottom"
          grid
          back={{ href: '/', label: content.ui.project.backHome }}
          lateral={{
            items: lateralItems,
            currentIndex: projectIndex,
            scope: content.ui.pageNav.scopeProjects,
            label: content.ui.project.nextProject,
          }}
        />
        {infoSection && <ProjectInfoBlock project={project} />}
      </div>
    </div>
  )
}
