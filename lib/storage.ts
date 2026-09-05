import 'server-only'

import { randomUUID } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { put } from '@vercel/blob'

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
const MAX_SIZE = 5 * 1024 * 1024

export function validateImageFile(file: File) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Tipo de arquivo não permitido. Use JPG, PNG, WEBP ou GIF'
  }
  if (file.size > MAX_SIZE) {
    return 'Arquivo muito grande. Tamanho máximo: 5MB'
  }
  return null
}

function uniqueFileName(originalName: string) {
  const extension = path.extname(originalName || '').toLowerCase() || '.jpg'
  return `${Date.now()}-${randomUUID().slice(0, 8)}${extension}`
}

export async function saveUploadedImage(file: File): Promise<string> {
  const fileName = uniqueFileName(file.name)

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`produtos/${fileName}`, file, {
      access: 'public',
      token: process.env.BLOB_READ_WRITE_TOKEN,
    })
    return blob.url
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Upload local não funciona na Vercel. Configure BLOB_READ_WRITE_TOKEN (Vercel Blob).'
    )
  }

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  if (!existsSync(uploadsDir)) {
    await mkdir(uploadsDir, { recursive: true })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(path.join(uploadsDir, fileName), buffer)
  return `/uploads/${fileName}`
}
