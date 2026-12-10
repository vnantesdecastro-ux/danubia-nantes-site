import 'server-only'

import { randomUUID } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { put } from '@vercel/blob'

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
const MAX_SIZE = 5 * 1024 * 1024

function imageKind(bytes: Uint8Array) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg'
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png'
  if (bytes.length >= 3 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'gif'
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'webp'
  }
  return null
}

function expectedKind(mime: string) {
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  if (mime === 'image/gif') return 'gif'
  if (mime === 'image/jpeg' || mime === 'image/jpg') return 'jpeg'
  return null
}

export async function validateImageFile(file: File) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Tipo de arquivo não permitido. Use JPG, PNG, WEBP ou GIF'
  }
  if (file.size <= 0 || file.size > MAX_SIZE) {
    return 'Arquivo muito grande. Tamanho máximo: 5MB'
  }
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  if (imageKind(bytes) !== expectedKind(file.type)) {
    return 'O arquivo não parece uma imagem válida'
  }
  return null
}

function uniqueFileName(mime: string) {
  const extension = mime === 'image/png' ? '.png' : mime === 'image/webp' ? '.webp' : mime === 'image/gif' ? '.gif' : '.jpg'
  return `${Date.now()}-${randomUUID().slice(0, 8)}${extension}`
}

export async function saveUploadedImage(file: File): Promise<string> {
  const fileName = uniqueFileName(file.type)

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
