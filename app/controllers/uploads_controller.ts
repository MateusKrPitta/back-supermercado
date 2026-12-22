import type { HttpContext } from '@adonisjs/core/http'
import fs from 'node:fs/promises'
import { saveOptimizedImageBuffer } from '#services/upload_storage_service'

const MAX_BASE64_BYTES = 10 * 1024 * 1024

export default class UploadsController {
  async store({ request, response }: HttpContext) {
    const file = request.file('image', {
      size: '10mb',
      extnames: ['jpg', 'png', 'jpeg', 'webp'],
    })

    if (file) {
      if (!file.isValid || !file.tmpPath) {
        return response.badRequest({ errors: file.errors })
      }

      const rawBuffer = await fs.readFile(file.tmpPath)
      const saved = await saveOptimizedImageBuffer(rawBuffer, file.extname || 'png')

      return response.ok({
        url: saved.url,
        name: file.clientName,
        size: saved.sizeBytes,
      })
    }

    // Suporte a upload via base64 JSON com validação estrita de tipo e tamanho
    const base64Data = request.input('base64')
    if (base64Data && typeof base64Data === 'string') {
      const matches = base64Data.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i)
      if (!matches) {
        return response.badRequest({
          message: 'Formato de imagem inválido. Aceito apenas PNG, JPG ou WebP.',
        })
      }

      const ext = matches[1].toLowerCase()
      const buffer = Buffer.from(matches[2], 'base64')

      if (buffer.length > MAX_BASE64_BYTES) {
        return response.requestEntityTooLarge({
          message: 'Imagem excede o limite máximo de 10MB.',
        })
      }

      const saved = await saveOptimizedImageBuffer(buffer, ext)
      return response.ok({
        url: saved.url,
        size: saved.sizeBytes,
      })
    }

    return response.badRequest({ message: 'Nenhuma imagem válida fornecida' })
  }
}
