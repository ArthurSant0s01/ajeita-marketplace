import { randomUUID } from 'node:crypto'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { z } from 'zod'
import { requireUser } from '../../server/auth.js'

const uploadSchema = z.object({
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  fileName: z.string().trim().min(1).max(180),
  size: z.number().int().positive().max(10 * 1024 * 1024),
}).strict()

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Método não permitido.' })
  }

  const user = await requireUser(req, res)
  if (!user) return

  const parsed = uploadSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Ficheiro inválido.', details: parsed.error.flatten() })

  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
    return res.status(503).json({ error: 'O armazenamento de ficheiros ainda não está configurado.' })
  }

  try {
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    })
    const extension = parsed.data.fileName.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin'
    const key = `private/${user.id}/${randomUUID()}.${extension}`
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: parsed.data.contentType,
      ContentLength: parsed.data.size,
    })
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 })
    return res.status(200).json({ uploadUrl, objectKey: key, expiresIn: 300 })
  } catch {
    return res.status(500).json({ error: 'Não foi possível preparar o envio do ficheiro.' })
  }
}
