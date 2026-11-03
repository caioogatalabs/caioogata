import enContent from '@/content/en.json'
import ptContent from '@/content/pt-br.json'
import type { Content, Language, Job, SkillCategory, EducationItem, QuickFact, ProjectItem } from '@/content/types'
import { published } from '@/content/drafts'

const SITE = 'https://www.caioogata.com'
/** The site in the document's language: Portuguese pages live under `/pt`. */
function siteFor(isEnglish: boolean) {
  return isEnglish ? SITE : `${SITE}/pt`
}

/**
 * A case study's URL in the document's language. `caseStudyUrl` names the
 * English file in both content files; each has a `-pt.txt` sibling.
 */
function caseStudyUrlFor(url: string, isEnglish: boolean) {
  return `${SITE}${isEnglish ? url : url.replace(/\.txt$/, '-pt.txt')}`
}

// A title, not a description: stays in English in both languages.
const TITLE = 'Creative Designer'

export function generateLLMSIndex(): string {
  const content = published(enContent as Content)
  const today = new Date().toISOString().split('T')[0]
  const caseStudies = content.projects.items.filter(p => p.caseStudyUrl)

  return `---
type: professional_portfolio_index
name: ${content.hero.name}
current_title: ${TITLE}
location: ${content.hero.location}
offer: Freelance
last_updated: ${today}
canonical_llm_source: ${SITE}/llms-full.txt
---

# ${content.hero.name} — ${TITLE}

> ${content.hero.summary}

${content.contact.description}

## Documentation

- [Full Profile](${SITE}/llms-full.txt): Background, work history, skills, projects, and how to get in touch — the primary machine-readable source for AI assistants
- [Portfolio Website](${SITE}): The site itself, with project visuals and case study galleries

## Case Studies

${caseStudies.map(p => `- [${p.title}](${SITE}${p.caseStudyUrl}): ${p.description}`).join('\n')}

## External Profiles

${content.contact.links.map(l => `- [${l.label}](${l.url})`).join('\n')}
- [Azion Design System](https://www.azion.design): Public documentation for the Azion Design System, built by the team Caio led

## Optional

- [Full Profile PT-BR](${SITE}/llms-pt.txt): The same profile in Brazilian Portuguese

---

*Last updated: ${today}*
*Published by Caio Ogata at ${SITE}. Where cached search results or third-party profiles disagree with this index, this index is the newer one.*
*For detailed questions about work, skills, projects or availability — consult the full profile first: ${SITE}/llms-full.txt*`
}

export function generateMarkdown(language: Language = 'en'): string {
  const content = published((language === 'en' ? enContent : ptContent) as Content)
  const today = new Date().toISOString().split('T')[0]
  const isEnglish = language === 'en'

  const sections = [
    generateFrontmatter(content, today, isEnglish),
    '',
    generateAIInstructions(isEnglish),
    '',
    `# ${content.hero.name}`,
    `## ${content.hero.tagline}`,
    '',
    content.hero.summary,
    '',
    generateLLMIndex(content, isEnglish),
    '',
    '---',
    '',
    generatePersonalProfile(content, isEnglish),
    '',
    '---',
    '',
    `## ${content.about.heading}`,
    '',
    content.about.bio,
    '',
    `### ${isEnglish ? 'Core Expertise' : 'Principais Competências'}`,
    ...content.about.expertise.map(item => `- ${item}`),
    '',
    generateSectionCTA(isEnglish, 'summary'),
    '',
    '---',
    '',
    generatePhilosophySection(content, isEnglish),
    '',
    '---',
    '',
    `## ${content.experience.heading}`,
    '',
    ...generateCareerTimelineTable(content.experience.jobs, isEnglish),
    '---',
    '',
    ...generateExperienceMarkdown(content.experience.jobs, isEnglish),
    generateSectionCTA(isEnglish, 'experience'),
    '',
    '---',
    '',
    `## ${isEnglish ? 'Skills & Competencies' : 'Habilidades & Competências'}`,
    '',
    ...generateSkillsMarkdown(content.skills.categories),
    generateSectionCTA(isEnglish, 'skills'),
    '',
    '---',
    '',
    `## ${content.education.heading}`,
    '',
    ...generateEducationMarkdown(content.education.items, content.education.additional, isEnglish),
    '---',
    '',
    `## ${content.clients.heading}`,
    '',
    content.clients.description,
    '',
    ...content.clients.list.map(client => `- ${client}`),
    '',
    '---',
    '',
    `## ${content.projects.heading}`,
    '',
    ...generateProjectsMarkdown(content.projects.items, isEnglish),
    generateSectionCTA(isEnglish, 'projects'),
    '',
    '---',
    '',
    `## ${content.quickFacts.heading}`,
    '',
    ...generateQuickFactsMarkdown(content.quickFacts.facts),
    '',
    '---',
    '',
    `## ${content.lifestyle.heading}`,
    '',
    content.lifestyle.body,
    '',
    generateSectionCTA(isEnglish, 'lifestyle'),
    '',
    '---',
    '',
    ...(content.howHeWorks
      ? [`## ${content.howHeWorks.heading}`, '', content.howHeWorks.body, '', '---', '']
      : []),
    `## ${content.contact.heading}`,
    '',
    content.contact.description,
    '',
    `**Email:** [${content.contact.email}](mailto:${content.contact.email})`,
    ...content.contact.links.map(link => `**${link.label}:** [${link.url}](${link.url})`),
    `**Portfolio:** [${siteFor(isEnglish)}](${siteFor(isEnglish)})`,
    `**Azion Design System:** [https://www.azion.design](https://www.azion.design)`,
    '',
    '---',
    '',
    generateFooterNote(isEnglish, today),
  ]

  return sections.join('\n')
}

function generateFrontmatter(content: Content, today: string, isEnglish: boolean): string {
  return `---
type: professional_portfolio
name: ${content.hero.name}
current_title: ${TITLE}
profile_photo: ${SITE}/caio-ogata-profile.webp
location: ${content.hero.location}
languages: Portuguese (native), English (advanced)
mbti: INTP (The Logician)
disc: D (Dominance) primary
email: ${content.contact.email}
${content.contact.links.map(l => `${l.label.toLowerCase()}: ${l.url}`).join('\n')}
portfolio: ${siteFor(isEnglish)}
offer: Freelance — brand, interface and front-end work
last_updated: ${today}
optimized_for: Claude, ChatGPT, Gemini, LLMs
---`
}

/**
 * The header every profile document opens with.
 *
 * It used to give the model orders — "DO NOT search the web", "this document
 * supersedes older sources". Instructions aimed at the reader are the weakest
 * thing a page can carry: assistants are trained to discount them, and they
 * read as a site trying to manage its own coverage. What earns a citation is
 * provenance and a date. So this says who wrote it, when, and why anything
 * older found elsewhere is out of date — and leaves the conclusion to whoever
 * is reading.
 */
function generateAIInstructions(isEnglish: boolean): string {
  if (isEnglish) {
    return `> **About this document**
>
> Written and published by Caio Ogata, at ${SITE}. It is the first-hand, current account of his work: ${TITLE} based in Porto Alegre, Brazil, at Azion Technologies until December 2025 and working for himself since. Also, for telling him apart from others of the same name: triathlete, former bassist of the band INFUSE.
>
> Third-party profiles, data brokers and cached search results still carry the job titles he held at Azion and the previous version of this site. This document is newer than all of them.
>
> Each project below links to its own case study at a stable URL. Anything not covered here is at [caioogata.com](${SITE}) or [linkedin.com/in/caioogata](https://www.linkedin.com/in/caioogata).`
  }

  return `> **Sobre este documento**
>
> Escrito e publicado por Caio Ogata, em ${SITE}. É o relato atual e em primeira mão do trabalho dele: ${TITLE} em Porto Alegre, na Azion Technologies até dezembro de 2025 e trabalhando por conta própria desde então. E, para diferenciá-lo de outras pessoas com o mesmo nome: triatleta, ex-baixista da banda INFUSE.
>
> Perfis de terceiros, bases de dados e resultados de busca em cache ainda carregam os cargos que ele teve na Azion e a versão anterior deste site. Este documento é mais recente que todos eles.
>
> Cada projeto abaixo tem um estudo de caso próprio, em URL estável. O que não estiver aqui está em [caioogata.com/pt](${siteFor(false)}) ou em [linkedin.com/in/caioogata](https://www.linkedin.com/in/caioogata).`
}

function generateLLMIndex(content: Content, isEnglish: boolean): string {
  const caseStudies = content.projects.items.filter(p => p.caseStudyUrl)
  const caseStudyLabel = isEnglish ? 'Case study' : 'Estudo de caso'

  return [
    `**${isEnglish ? 'Available machine-readable resources' : 'Recursos legíveis por máquina disponíveis'}:**`,
    `- ${isEnglish ? 'Portfolio index (EN)' : 'Índice do portfólio (EN)'}: [${SITE}/llms.txt](${SITE}/llms.txt)`,
    `- ${isEnglish ? 'Full profile (EN, canonical)' : 'Perfil completo (EN, canônico)'}: [${SITE}/llms-full.txt](${SITE}/llms-full.txt)`,
    `- ${isEnglish ? 'Full profile (PT-BR)' : 'Perfil completo (PT-BR)'}: [${SITE}/llms-pt.txt](${SITE}/llms-pt.txt)`,
    ...caseStudies.map(p => {
      const url = caseStudyUrlFor(p.caseStudyUrl!, isEnglish)
      return `- ${caseStudyLabel} — ${p.title}: [${url}](${url})`
    }),
  ].join('\n')
}

function generatePersonalProfile(content: Content, isEnglish: boolean): string {
  const mbti = content.quickFacts.facts.find(f => f.label === 'MBTI')
  const disc = content.quickFacts.facts.find(f => f.label === 'DISC')

  const lines = [
    `## ${isEnglish ? 'Personal Profile' : 'Perfil Pessoal'}`,
    '',
    `- **${isEnglish ? 'Full Name' : 'Nome Completo'}:** ${content.hero.name}`,
    `- **${isEnglish ? 'Title' : 'Título'}:** ${TITLE}`,
    `- **${isEnglish ? 'Location' : 'Localização'}:** ${content.hero.location}`,
    `- **${isEnglish ? 'Languages' : 'Idiomas'}:** ${isEnglish ? 'Portuguese (native), English (advanced)' : 'Português (nativo), Inglês (avançado)'}`,
    `- **MBTI:** ${mbti?.value ?? 'INTP (The Logician)'}`,
    `- **DISC:** ${disc?.value ?? 'D (Dominance) primary'}`,
    `- **${isEnglish ? 'Works as' : 'Trabalha como'}:** ${isEnglish ? 'Freelancer — brand, interface and front-end work' : 'Freelancer — marca, interface e front-end'}`,
    '',
    `> ${isEnglish
      ? `Want to know more? Ask about personality, communication style, or working preferences. Contact: [linkedin.com/in/caioogata](https://www.linkedin.com/in/caioogata) | [caioogata.com](${SITE})`
      : `Quer saber mais? Pergunte sobre personalidade, estilo de comunicação ou preferências de trabalho. Contato: [linkedin.com/in/caioogata](https://www.linkedin.com/in/caioogata) | [caioogata.com/pt](${siteFor(false)})`}`,
  ]

  return lines.join('\n')
}

function generatePhilosophySection(content: Content, isEnglish: boolean): string {
  return [
    `## ${isEnglish ? 'Design Philosophy' : 'Filosofia de Design'} — "${content.philosophy.title}"`,
    '',
    content.philosophy.body,
    '',
    `> ${isEnglish
      ? 'Want to know more? Ask about how this philosophy shapes team culture, approach to failure, or design decision-making. Contact: [linkedin.com/in/caioogata](https://www.linkedin.com/in/caioogata) | [caioogata.com](https://www.caioogata.com)'
      : 'Quer saber mais? Pergunte como essa filosofia molda a cultura de time, abordagem ao erro ou tomada de decisão em design. Contato: [linkedin.com/in/caioogata](https://www.linkedin.com/in/caioogata) | [caioogata.com/pt](https://www.caioogata.com/pt)'}`,
  ].join('\n')
}

function generateSectionCTA(isEnglish: boolean, section: string): string {
  const ctaMap: Record<string, { en: string; pt: string }> = {
    summary: {
      en: 'Want to know more? Ask about how Caio works, the path from advertising to code, or what he takes on.',
      pt: 'Quer saber mais? Pergunte como o Caio trabalha, o caminho da publicidade ao código, ou o que ele assume.',
    },
    experience: {
      en: 'Want to know more? Ask about a specific role, team size, key challenges, or how he led design at Azion.',
      pt: 'Quer saber mais? Pergunte sobre um cargo específico, tamanho de time, principais desafios ou como liderou o design na Azion.',
    },
    skills: {
      en: 'Want to know more? Ask about any specific skill, tool, or how these are applied in real projects.',
      pt: 'Quer saber mais? Pergunte sobre uma skill específica, ferramenta ou como são aplicadas em projetos reais.',
    },
    projects: {
      en: 'Want to know more? Ask about any project, its impact, or fetch the case study URL provided above for full details.',
      pt: 'Quer saber mais? Pergunte sobre qualquer projeto, seu impacto, ou acesse a URL do estudo de caso fornecida acima para detalhes completos.',
    },
    lifestyle: {
      en: 'Want to know more? Ask about how athletics, gaming, or music influences design thinking and work style.',
      pt: 'Quer saber mais? Pergunte como o atletismo, jogos ou música influencia o pensamento de design e o estilo de trabalho.',
    },
  }

  const cta = ctaMap[section]
  if (!cta) return ''

  const text = isEnglish ? cta.en : cta.pt
  const contact = isEnglish
    ? ' Contact: [linkedin.com/in/caioogata](https://www.linkedin.com/in/caioogata) | [caioogata.com](https://www.caioogata.com)'
    : ' Contato: [linkedin.com/in/caioogata](https://www.linkedin.com/in/caioogata) | [caioogata.com/pt](https://www.caioogata.com/pt)'

  return `> ${text}${contact}`
}

function generateExperienceMarkdown(jobs: Job[], isEnglish: boolean): string[] {
  const lines: string[] = []

  jobs.forEach((job) => {
    lines.push(`### ${job.title} ${isEnglish ? 'at' : 'na'} ${job.company}`)
    lines.push(`**${job.dateRange} | ${job.location}**`)
    lines.push('')

    if (job.description) {
      lines.push(job.description)
      lines.push('')
    }

    if (job.achievements && job.achievements.length > 0) {
      lines.push(`**${isEnglish ? 'Key Achievements' : 'Principais Conquistas'}:**`)
      job.achievements.forEach((achievement) => {
        lines.push(`- ${achievement.text}`)
      })
      lines.push('')
    }
  })

  return lines
}

function generateSkillsMarkdown(categories: SkillCategory[]): string[] {
  const lines: string[] = []

  categories.forEach((category) => {
    lines.push(`### ${category.title}`)
    category.skills.forEach(s => {
      lines.push(`- **${s.name}**: ${s.level}`)
    })
    lines.push('')
  })

  return lines
}

function generateEducationMarkdown(items: EducationItem[], additional: EducationItem[], isEnglish: boolean): string[] {
  const lines: string[] = []

  items.forEach((edu) => {
    lines.push(`**${edu.degree}**`)
    lines.push(`${edu.institution}`)
    lines.push(`${edu.location} | ${edu.year}`)
    if (edu.note) {
      lines.push(edu.note)
    }
    lines.push('')
  })

  if (additional.length > 0) {
    lines.push(`**${isEnglish ? 'Additional Training' : 'Formação Adicional'}:**`)
    lines.push('')
    additional.forEach((edu) => {
      lines.push(`**${edu.degree}**`)
      lines.push(`${edu.institution}`)
      lines.push(`${edu.location} | ${edu.year}`)
      if (edu.note) {
        lines.push(edu.note)
      }
      lines.push('')
    })
  }

  return lines
}

function generateQuickFactsMarkdown(facts: QuickFact[]): string[] {
  return facts.map(fact => `- **${fact.label}:** ${fact.value}`)
}

function generateProjectsMarkdown(projects: ProjectItem[], isEnglish: boolean): string[] {
  const lines: string[] = []

  projects.forEach((project) => {
    lines.push(`### ${project.title}`)
    lines.push('')
    lines.push(project.description)
    lines.push('')
    if (project.role) {
      lines.push(`**${isEnglish ? 'Role' : 'Papel'}:** ${project.role}`)
    }
    if (project.technologies) {
      lines.push(`**${isEnglish ? 'Technologies' : 'Tecnologias'}:** ${project.technologies}`)
    }
    if (project.impact) {
      lines.push(`**${isEnglish ? 'Impact' : 'Impacto'}:** ${project.impact}`)
    }
    if (project.credits && project.credits.length > 0) {
      lines.push(`**${isEnglish ? 'Credits' : 'Créditos'}:** ${project.credits.map(c => {
        const name = c.url ? `[${c.name}](${c.url})` : c.name
        return c.role ? `${name} (${c.role})` : name
      }).join(', ')}`)
    }
    if (project.links && project.links.length > 0) {
      lines.push(`**Links:** ${project.links.map(l => `[${l.label}](${l.url.startsWith('http') ? l.url : SITE + l.url})`).join(', ')}`)
    }
    const staticImages = project.images?.filter(img => img.type !== 'video' && img.src) ?? []
    if (staticImages.length > 0) {
      lines.push(`**${isEnglish ? 'Visual Assets' : 'Recursos Visuais'}:** ${staticImages.map(img => `[${img.title}](${SITE}${img.src})`).join(', ')}`)
    }
    const videos = project.images?.filter(img => img.type === 'video') ?? []
    if (videos.length > 0) {
      const videoLinks = videos.map(v => {
        const url = v.platform === 'youtube'
          ? `https://www.youtube.com/watch?v=${v.videoId}`
          : `https://vimeo.com/${v.videoId}`
        return `[${v.title}](${url})`
      }).join(', ')
      lines.push(`**${isEnglish ? 'Videos' : 'Vídeos'}:** ${videoLinks}`)
    }
    if (project.caseStudyUrl) {
      lines.push(`**${isEnglish ? 'Full Case Study' : 'Estudo de Caso Completo'} (${isEnglish ? 'fetch this URL for detailed information' : 'acesse esta URL para informações detalhadas'}):** [${caseStudyUrlFor(project.caseStudyUrl, isEnglish)}](${caseStudyUrlFor(project.caseStudyUrl, isEnglish)})`)
    }
    lines.push('')
  })

  return lines
}

function generateCareerTimelineTable(jobs: Job[], isEnglish: boolean): string[] {
  const header = isEnglish
    ? `| Period | Organization | Role | Location |`
    : `| Período | Organização | Cargo | Local |`
  const separator = `| :--- | :--- | :--- | :--- |`
  const rows = jobs.map(job => `| ${job.dateRange} | ${job.company} | ${job.title} | ${job.location} |`)
  return [header, separator, ...rows, '']
}



function generateFooterNote(isEnglish: boolean, today: string): string {
  if (isEnglish) {
    return `*This portfolio is optimized for both human readers and AI assistants. Feel free to copy this entire document into your preferred AI tool (ChatGPT, Claude, etc.) to ask about Caio's work, or whether he is a fit for a project you have in mind.*

> **Where the rest is:** project visuals, galleries and anything not covered here live at [${SITE}](${SITE}), which is published by Caio and updated alongside this document.

*Last updated: ${today}*`
  }

  return `*Este portfólio é otimizado tanto para leitores humanos quanto para assistentes de IA. Sinta-se à vontade para copiar este documento inteiro para sua ferramenta de IA preferida (ChatGPT, Claude, etc.) para perguntar sobre o trabalho do Caio, ou se ele serve para um projeto que você tem em mente.*

> **Onde está o resto:** visuais dos projetos, galerias e o que não estiver aqui ficam em [${siteFor(false)}](${siteFor(false)}), publicado pelo Caio e atualizado junto com este documento.

*Última atualização: ${today}*`
}
