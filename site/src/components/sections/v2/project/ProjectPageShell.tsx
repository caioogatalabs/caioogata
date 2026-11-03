'use client'

import React from 'react'
import type { ProjectItem, ProjectSection } from '@/content/types'
import { useLanguage } from '@/components/providers/LanguageProvider'
import { ProjectHero } from './ProjectHero'
import { ProjectChallenge } from './ProjectChallenge'
import { ProjectImpact } from './ProjectImpact'
import { ProjectStatement } from './ProjectStatement'
import { ProjectInfoBlock } from './ProjectInfoBlock'
import { ProjectGalleryStaggered } from './ProjectGalleryStaggered'
import { ProjectGalleryFeatureList } from './ProjectGalleryFeatureList'
import { ProjectGalleryFullDetail } from './ProjectGalleryFullDetail'
import { ProjectGalleryFullBleed } from './ProjectGalleryFullBleed'
import { ProjectGalleryStick } from './ProjectGalleryStick'
import { ProjectSplit } from './ProjectSplit'
import { PageNavigation } from '@/components/sections/v2/PageNavigation'

/**
 * Cases on the split template (`ProjectSplit`): the summary pinned on the left,
 * the case down columns 6–11. A pilot — the rest stay on the
 * template below until this one is approved for all of them.
 */
const SPLIT_TEMPLATE = new Set(['lukso'])

interface ProjectPageShellProps {
  project: ProjectItem
}

function SectionBlock({
  section,
  index,
  project,
  projectIndex,
}: {
  section: ProjectSection
  index: number
  project: ProjectItem
  projectIndex: number
}) {
  switch (section.type) {
    case 'hero':
      return (
        <ProjectHero
          key={index}
          project={project}
          section={section}
          index={projectIndex}
        />
      )
    case 'challenge':
      return (
        <ProjectChallenge
          key={index}
          section={section}
          project={project}
          projectIndex={projectIndex}
        />
      )
    case 'impact':
      return <ProjectImpact key={index} section={section} />
    case 'statement':
      return <ProjectStatement key={index} section={section} />
    case 'gallery-staggered':
      return <ProjectGalleryStaggered key={index} section={section} />
    case 'gallery-feature-list':
      return <ProjectGalleryFeatureList key={index} section={section} />
    case 'gallery-full-detail':
      return <ProjectGalleryFullDetail key={index} section={section} />
    case 'gallery-full-bleed':
      return <ProjectGalleryFullBleed key={index} section={section} />
    case 'gallery-stick':
      return <ProjectGalleryStick key={index} section={section} />
    case 'info':
      return <ProjectInfoBlock key={index} project={project} />
    default:
      return null
  }
}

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
  const sections = project.sections || []
  const projectIndex = projects.findIndex(p => p.slug === project.slug)

  // The stats travel with the challenge row, so the two have to be paired
  // before either is rendered.

  const heroSection = sections.find(s => s.type === 'hero')
  const heroIndex = sections.findIndex(s => s.type === 'hero')
  const restSections = sections.filter(s => s.type !== 'hero' && s.type !== 'info')
  const infoSection = sections.find(s => s.type === 'info')

  const navigation = (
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
  )

  // The whole split case is the body, so the strip is pinned from the first
  // screen and the header steps aside as soon as the case reaches the top.
  if (SPLIT_TEMPLATE.has(project.slug)) {
    return (
      <div className="min-h-screen bg-bg overflow-x-clip">
        <div data-project-body>
          <ProjectSplit project={project} projectIndex={projectIndex} />
          {navigation}
          {infoSection && <ProjectInfoBlock project={project} />}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg overflow-x-clip">
      {/* Hero zone — no background of its own: the page's `bg-bg` runs from the
          header straight through the hero, as on the home intro. A
          `surface-secondary` wrapper here drew a seam under the header.
          HeaderBar carries its own top padding — none needed here. */}
      <div>
        {heroSection && (
          <SectionBlock
            section={heroSection}
            index={heroIndex}
            project={project}
            projectIndex={projectIndex}
          />
        )}
      </div>

      {/* Case body — everything after the hero. The navigation strip sits
          in it just before the credits, pinned to the foot of the viewport:
          confined to this wrapper, it rises in from the bottom edge as the
          hero ends, holds there through the case, and comes to rest on top of
          the credits as they arrive. HeaderBar watches `data-project-body` to
          step aside once the body reaches the top. */}
      <div data-project-body>
        {restSections.map((section, i) => (
          <SectionBlock
            key={i}
            section={section}
            index={i}
            project={project}
            projectIndex={projectIndex}
          />
        ))}

        {navigation}

        {infoSection && (
          <SectionBlock
            section={infoSection}
            index={restSections.length}
            project={project}
            projectIndex={projectIndex}
          />
        )}
      </div>
    </div>
  )
}
