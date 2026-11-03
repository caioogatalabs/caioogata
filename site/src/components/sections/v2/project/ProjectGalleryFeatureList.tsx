'use client'

import type { ProjectSection, ProjectImage } from '@/content/types'
import { Grid, GridItem } from '@/components/layout/Grid'
import { LABEL, LABEL_TYPE } from '@/components/ui/label'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { useScrollParallax } from '@/hooks/useScrollParallax'
import VideoEmbed from '@/components/ui/VideoEmbed'
import { LoopVideo } from '@/components/ui/LoopVideo'
import { CASE_BEAT } from './column'

interface ProjectGalleryFeatureListProps {
  section: ProjectSection
  /** Set inside the split template's case column, which supplies the grid. */
  column?: boolean
  /** Column form only: hands each feature's media element to the case. */
  registerMedia?: (index: number, el: HTMLDivElement | null) => void
}

function ParallaxRevealImage({ src, alt }: { src: string; alt: string }) {
  const { ref: revealRef, clipPath } = useScrollReveal()
  const { ref: parallaxRef, transform } = useScrollParallax({ factor: 0.1 })

  return (
    <div
      ref={revealRef as React.RefObject<HTMLDivElement>}
      className="overflow-hidden"
      style={{ clipPath }}
    >
      <div ref={parallaxRef as React.RefObject<HTMLDivElement>}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="w-full h-auto block"
          style={{ transform }}
        />
      </div>
    </div>
  )
}

function LocalVideo({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const { ref: revealRef, clipPath } = useScrollReveal()

  return (
    <div
      ref={revealRef as React.RefObject<HTMLDivElement>}
      className="overflow-hidden"
      style={{ clipPath }}
    >
      <LoopVideo src={src} poster={poster} title={title} />
    </div>
  )
}

/**
 * `still` is the split case column's form: the media as it is, scrolling in
 * with the page — no scroll-linked reveal and no parallax drift.
 */
function FeatureMedia({ image, still = false }: { image: ProjectImage; still?: boolean }) {
  if (image.type === 'video' && !image.platform && image.src) {
    return still ? (
      <LoopVideo src={image.src} poster={image.poster} title={image.title} />
    ) : (
      <LocalVideo src={image.src} poster={image.poster} title={image.title} />
    )
  }

  if (image.type === 'video' && image.videoId && image.platform) {
    return (
      <div className="overflow-hidden">
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          <div className="absolute inset-0">
            <VideoEmbed platform={image.platform} videoId={image.videoId} centeredButton />
          </div>
        </div>
      </div>
    )
  }

  if (image.type === 'figma' && image.figmaEmbedUrl) {
    return (
      <div className="overflow-hidden">
        <iframe
          src={image.figmaEmbedUrl}
          title={image.title}
          className="w-full border-0"
          style={{ height: '450px' }}
          loading="lazy"
          allowFullScreen
        />
      </div>
    )
  }

  return still ? (
    <img src={image.src} alt={image.title} loading="lazy" className="w-full h-auto block" />
  ) : (
    <ParallaxRevealImage src={image.src} alt={image.title} />
  )
}

export function ProjectGalleryFeatureList({
  section,
  column = false,
  registerMedia,
}: ProjectGalleryFeatureListProps) {
  const features = section.features || []

  if (features.length === 0) return null

  // In the split template each feature is the media across the case column,
  // on the column's beat (`CASE_BEAT`) like every image in it. From `lg` up
  // its text is told by the case's left lane while the media is beside it
  // (`ProjectSplit` watches the media through `registerMedia`), so the copy
  // here goes `sr-only` — still in the document, next to its own media for
  // assistive tech, just not drawn twice. Below `lg` the lane is not pinned
  // and the text stays under the media, the name and the description
  // splitting a tablet's eight columns 4-4.
  if (column) {
    return (
      <section className={`flex flex-col ${CASE_BEAT}`}>
        {features.map((feature, index) => (
          <div key={index} className="flex flex-col gap-4">
            <div ref={el => registerMedia?.(index, el)}>
              <FeatureMedia image={feature.image} still />
            </div>
            <div className="flex flex-col gap-2 md:grid md:grid-cols-8 md:gap-5 lg:sr-only">
              <p className={`${LABEL} md:col-span-4`}>{feature.name}</p>
              <p className={`${LABEL_TYPE} md:col-span-4 md:col-start-5`}>{feature.description}</p>
            </div>
          </div>
        ))}
      </section>
    )
  }

  return (
    <section className="py-8">
      <div className="space-y-16">
        {features.map((feature, index) => {
          // On a tablet held upright the desktop 6/2 row does not fit, so each
          // feature stacks on the first six of eight columns — name, media,
          // description — and every feature starts on the same edge.
          return (
            <Grid key={index}>
              <GridItem span={4} tabletSpan={6} tabletStart={1} mobileSpan={4}>
                <p className={LABEL}>{feature.name}</p>
              </GridItem>
              <GridItem span={6} start={5} tabletSpan={6} tabletStart={1} mobileSpan={4}>
                <FeatureMedia image={feature.image} />
              </GridItem>
              <GridItem span={2} start={11} tabletSpan={5} tabletStart={1} mobileSpan={4}>
                <p className={LABEL_TYPE}>{feature.description}</p>
              </GridItem>
            </Grid>
          )
        })}
      </div>
    </section>
  )
}
