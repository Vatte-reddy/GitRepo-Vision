import { answerRepositoryQuestion, getRepositoryChatHistory } from '../services/rag.service.js'
import { getWorkspaceId } from '../utils/workspace.js'

export async function createChatMessage(req, res) {
  const result = await answerRepositoryQuestion({
    repositoryId: req.params.repositoryId,
    workspaceId: getWorkspaceId(req),
    question: req.body?.message,
    userId: req.session?.userId || null,
  })
  return res.status(201).json(result)
}

export async function getChatMessages(req, res) {
  return res.json(await getRepositoryChatHistory(req.params.repositoryId, getWorkspaceId(req)))
}
