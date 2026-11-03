import { NextResponse } from 'next/server'
import { generateSocialDocsCaseStudy } from '@/lib/case-study-generator'
import { isDraft } from '@/content/drafts'

export const dynamic = 'force-static'

export async function GET() {
  // Held back from the live site with the case itself (`content/drafts.ts`).
  if (isDraft('social-docs')) return new NextResponse('Not Found', { status: 404 })

  const markdown = generateSocialDocsCaseStudy('pt-br')

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
