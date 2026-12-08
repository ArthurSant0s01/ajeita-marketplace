import { verifyToken } from '@clerk/backend'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getSql } from './db.js'

export type AuthUser = { id: string; email: string | null }

export async function requireUser(req: VercelRequest, res: VercelResponse): Promise<AuthUser | null> {
  const authorization = req.headers.authorization
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null
  const secretKey = process.env.CLERK_SECRET_KEY

  if (!token || !secretKey) {
    res.status(401).json({ error: 'Autenticação necessária.' })
    return null
  }

  try {
    const claims = await verifyToken(token, {
      secretKey,
      authorizedParties: process.env.CLERK_AUTHORIZED_PARTIES?.split(',').filter(Boolean),
    })
    const userId = claims.sub
    if (!userId) {
      res.status(401).json({ error: 'Sessão inválida.' })
      return null
    }

    await getSql()`
      insert into public.users (clerk_user_id)
      values (${userId})
      on conflict (clerk_user_id) do nothing
    `

    return { id: userId, email: null }
  } catch {
    res.status(401).json({ error: 'Sessão inválida, expirada ou serviço de autenticação indisponível.' })
    return null
  }
}

export async function requireAdmin(userId: string, res: VercelResponse): Promise<boolean> {
  try {
    const result = await getSql()`
      select 1
      from public.user_roles
      where clerk_user_id = ${userId} and role = 'admin'
      limit 1
    `
    const rows = Array.isArray(result) ? result : result.rows
    if (rows.length === 0) {
      res.status(403).json({ error: 'Acesso reservado à administração.' })
      return false
    }
    return true
  } catch {
    res.status(503).json({ error: 'Serviço temporariamente indisponível.' })
    return false
  }
}
