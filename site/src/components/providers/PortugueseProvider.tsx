'use client'

import type { ReactNode } from 'react'
import pt from '@/content/pt-br.json'
import type { Content } from '@/content/types'
import { published } from '@/content/drafts'
import { LanguageProvider } from './LanguageProvider'

const content = published(pt as unknown as Content)

/** The Portuguese content, in a module of its own so English pages never load it. */
export function PortugueseProvider({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider language="pt-br" content={content}>
      {children}
    </LanguageProvider>
  )
}
