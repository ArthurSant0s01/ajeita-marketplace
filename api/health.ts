import type { VercelRequest, VercelResponse } from '@vercel/node'
import { sql } from '../server/db'

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    await sql`select 1`
    return res.status(200).json({ ok: true, service: 'ajeita-api' })
  } catch {
    return res.status(503).json({ ok: false, error: 'Serviço temporariamente indisponível.' })
  }
}
