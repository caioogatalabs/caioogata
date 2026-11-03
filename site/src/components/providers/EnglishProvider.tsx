'use client'

import type { ReactNode } from 'react'
import en from '@/content/en.json'
import type { Content } from '@/content/types'
import { published } from '@/content/drafts'
import { LanguageProvider } from './LanguageProvider'

const content = published(en as unknown as Content)

/** The English content, in a module of its own so Portuguese pages never load it. */
export function EnglishProvider({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider language="en" content={content}>
      {children}
    </LanguageProvider>
  )
}
