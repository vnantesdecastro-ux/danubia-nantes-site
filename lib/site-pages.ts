import { randomUUID } from 'crypto'
import { prisma } from './prisma'
import { isPostgresUrl } from './db-url'
import { renameStoreName } from './brand'
import {
  PAGE_DEFAULTS,
  type SitePageContent,
  type SitePageSlug,
} from './site-page-data'

export { isSitePageSlug, PAGE_DEFAULTS, PAGE_LABELS, SITE_PAGE_SLUGS } from './site-page-data'
export type { SitePageContent, SitePageSlug } from './site-page-data'

function settingKey(slug: SitePageSlug) {
  return `page:${slug}`
}

function mergeContent(slug: SitePageSlug, raw?: string | null): SitePageContent {
  const fallback = PAGE_DEFAULTS[slug]
  if (!raw) return { ...fallback }
  try {
    const parsed = JSON.parse(raw) as Partial<SitePageContent>
    return {
      title: renameStoreName(parsed.title?.trim() || fallback.title),
      subtitle: renameStoreName(parsed.subtitle ?? fallback.subtitle),
      body: renameStoreName(parsed.body ?? fallback.body),
      whatsapp: parsed.whatsapp ?? fallback.whatsapp,
    }
  } catch {
    return { ...fallback }
  }
}

export async function ensureSettingsTable() {
  if (isPostgresUrl()) {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS settings (
        id TEXT PRIMARY KEY,
        key TEXT UNIQUE NOT NULL,
        value TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `)
    return
  }

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      key TEXT UNIQUE NOT NULL,
      value TEXT NOT NULL,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)
}

export async function getSitePage(slug: SitePageSlug): Promise<SitePageContent> {
  try {
    await ensureSettingsTable()
    const row = await prisma.settings.findUnique({ where: { key: settingKey(slug) } })
    return mergeContent(slug, row?.value)
  } catch {
    return { ...PAGE_DEFAULTS[slug] }
  }
}

export async function saveSitePage(slug: SitePageSlug, content: SitePageContent) {
  await ensureSettingsTable()
  const value = JSON.stringify({
    title: content.title.trim(),
    subtitle: content.subtitle.trim(),
    body: content.body.trim(),
    whatsapp: content.whatsapp.trim(),
  })

  await prisma.settings.upsert({
    where: { key: settingKey(slug) },
    update: { value },
    create: {
      id: randomUUID(),
      key: settingKey(slug),
      value,
    },
  })

  return mergeContent(slug, value)
}
