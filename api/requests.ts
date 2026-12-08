import type { VercelRequest, VercelResponse } from '@vercel/node'
import { z } from 'zod'
import { requireAdmin, requireUser } from '../server/auth.js'
import { getSql } from '../server/db.js'

const requestSchema = z.object({
  category: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  location: z.string().trim().min(2).max(120),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(6).max(40),
}).strict()

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'POST') {
    const user = await requireUser(req, res)
    if (!user) return
    const parsed = requestSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos.', details: parsed.error.flatten() })

    try {
      const result = await getSql()`
        insert into public.service_requests
          (customer_id, category, title, description, location, customer_name, customer_phone)
        values
          (${user.id}, ${parsed.data.category}, ${parsed.data.title}, ${parsed.data.description},
           ${parsed.data.location}, ${parsed.data.customerName}, ${parsed.data.customerPhone})
        returning id, category, title, location, status, created_at
      `
      const created = Array.isArray(result) ? result[0] : result.rows[0]
      return res.status(201).json({ request: created })
    } catch {
      return res.status(500).json({ error: 'Não foi possível registar o pedido.' })
    }
  }

  if (req.method === 'GET') {
    const user = await requireUser(req, res)
    if (!user) return
    if (!(await requireAdmin(user.id, res))) return
    try {
      const rows = await getSql()`
        select id, category, title, description, location, customer_name, customer_phone, status, created_at
        from public.service_requests
        order by created_at desc
        limit 100
      `
      return res.status(200).json({ requests: Array.isArray(rows) ? rows : rows.rows })
    } catch {
      return res.status(500).json({ error: 'Não foi possível carregar os pedidos.' })
    }
  }

  res.setHeader('Allow', 'GET, POST')
  return res.status(405).json({ error: 'Método não permitido.' })
}
