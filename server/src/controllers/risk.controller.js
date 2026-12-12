import { getRepositoryRisks } from '../services/repository.service.js'
import { getWorkspaceId } from '../utils/workspace.js'

export async function listRepositoryRisks(req, res) {
  const risks = await getRepositoryRisks(req.params.repositoryId, getWorkspaceId(req))
  return res.json({ risks })
}
