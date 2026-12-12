import { randomUUID } from 'node:crypto'

export function getWorkspaceId(req) {
  if (req.session?.userId) return `user:${req.session.userId}`
  if (req.session && !req.session.workspaceId) req.session.workspaceId = randomUUID()
  return `guest:${req.session?.workspaceId || 'unavailable'}`
}
