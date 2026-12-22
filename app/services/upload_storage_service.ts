import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'

const MAX_IMAGE_DIMENSION = 2400
const WEBP_QUALITY = 86

type SharpFn = (typeof import('sharp'))['default']
let cachedSharp: SharpFn | null | undefined

function getSharp(): SharpFn | null {
  if (cachedSharp !== undefined) return cachedSharp
  try {
    const require = createRequire(import.meta.url)
    const mod = require('sharp')
    cachedSharp = (typeof mod === 'function' ? mod : mod?.default || null) as SharpFn | null
  } catch {
    cachedSharp = null
  }
  return cachedSharp
}

export async function ensureUploadsDir(): Promise<string> {
  const uploadsDir = app.publicPath('uploads')
  await fs.mkdir(uploadsDir, { recursive: true })
  return uploadsDir
}

/**
 * Otimiza imagens raster (PNG/JPG/WebP) para WebP preservando transparência (alpha),
 * limitando dimensões excessivas e reduzindo drasticamente o peso em disco e rede.
 */
export async function saveOptimizedImageBuffer(
  inputBuffer: Buffer,
  fallbackExt = 'png'
): Promise<{ url: string; fileName: string; sizeBytes: number }> {
  const uploadsDir = await ensureUploadsDir()
  const sharpLib = getSharp()

  if (sharpLib) {
    try {
      const optimizedBuffer = await sharpLib(inputBuffer, { failOn: 'none' })
        .rotate() // respeita orientação EXIF
        .resize({
          width: MAX_IMAGE_DIMENSION,
          height: MAX_IMAGE_DIMENSION,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({
          quality: WEBP_QUALITY,
          alphaQuality: 95,
          effort: 4,
        })
        .toBuffer()

      const fileName = `${crypto.randomUUID()}.webp`
      const filePath = path.join(uploadsDir, fileName)
      await fs.writeFile(filePath, optimizedBuffer)

      return {
        url: `/uploads/${fileName}`,
        fileName,
        sizeBytes: optimizedBuffer.length,
      }
    } catch {
      // Cai no fallback seguro abaixo
    }
  }

  // Fallback seguro caso o sharp não carregue ou o formato não seja suportado
  const safeExt = ['png', 'jpg', 'jpeg', 'webp'].includes(fallbackExt.toLowerCase())
    ? fallbackExt.toLowerCase() === 'jpeg'
      ? 'jpg'
      : fallbackExt.toLowerCase()
    : 'png'
  const fileName = `${crypto.randomUUID()}.${safeExt}`
  const filePath = path.join(uploadsDir, fileName)
  await fs.writeFile(filePath, inputBuffer)

  return {
    url: `/uploads/${fileName}`,
    fileName,
    sizeBytes: inputBuffer.length,
  }
}

/**
 * Converte data:image/... base64 para arquivo otimizado em /uploads,
 * evitando que imagens gigantes sejam salvas dentro do banco SQLite.
 */
export async function persistDataUrlIfNeeded(value?: string | null): Promise<string | null | undefined> {
  if (!value || typeof value !== 'string') return value
  const matches = value.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i)
  if (!matches) return value

  const ext = matches[1].toLowerCase()
  const buffer = Buffer.from(matches[2], 'base64')
  const MAX_BYTES = 10 * 1024 * 1024
  if (buffer.length > MAX_BYTES) {
    throw new Error('Imagem excede o limite máximo de 10MB')
  }

  const saved = await saveOptimizedImageBuffer(buffer, ext)
  return saved.url
}

/**
 * Extrai o nome do arquivo local de uma URL apontando para /uploads/<arquivo>.
 */
export function extractUploadFileName(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null
  const match = url.match(/\/uploads\/([a-zA-Z0-9._-]+)(?:\?.*)?$/)
  if (!match) return null
  const fileName = path.basename(match[1])
  if (!fileName || fileName.includes('..') || fileName.includes('/') || fileName.includes('\\')) {
    return null
  }
  return fileName
}

/**
 * Remove arquivo em /uploads somente se NENHUM produto, tema ou encarte ainda referenciar esse arquivo.
 */
export async function deleteOrphanUploadIfUnused(url?: string | null): Promise<boolean> {
  const fileName = extractUploadFileName(url)
  if (!fileName) return false

  try {
    const pattern = `%/uploads/${fileName}%`

    const [prodRef, themeRef, flyerRef] = await Promise.all([
      db.from('products').where('image_url', 'like', pattern).first(),
      db
        .from('themes')
        .where('background_image', 'like', pattern)
        .orWhere('header_image', 'like', pattern)
        .first(),
      db
        .from('flyers')
        .where('custom_background', 'like', pattern)
        .orWhere('custom_header_image', 'like', pattern)
        .orWhere('items', 'like', pattern)
        .orWhere('service_badge', 'like', pattern)
        .first(),
    ])

    if (prodRef || themeRef || flyerRef) {
      return false
    }

    const filePath = path.join(app.publicPath('uploads'), fileName)
    await fs.unlink(filePath)
    return true
  } catch {
    return false
  }
}
