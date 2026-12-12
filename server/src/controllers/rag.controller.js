import { getRepositoryRagStatus, indexRepositoryForRag } from '../services/rag.service.js'
import { getWorkspaceId } from '../utils/workspace.js'

export async function getRagStatus(req, res) {
  return res.json(await getRepositoryRagStatus(req.params.repositoryId, getWorkspaceId(req)))
}

export async function indexRepository(req, res) {
  const result = await indexRepositoryForRag({
    repositoryId: req.params.repositoryId,
    workspaceId: getWorkspaceId(req),
    githubToken: req.session?.githubAccessToken,
  })
  return res.status(201).json(result)
}
