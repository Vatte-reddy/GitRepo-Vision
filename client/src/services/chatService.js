import { apiRequest, jsonBody } from './api.js'

export const getRagStatus = (repositoryId, { signal } = {}) =>
  apiRequest(`/repositories/${encodeURIComponent(repositoryId)}/rag/status`, { signal })

export const indexRepositoryForRag = (repositoryId) =>
  apiRequest(`/repositories/${encodeURIComponent(repositoryId)}/rag/index`, jsonBody({}))

export const getRepositoryChat = (repositoryId, { signal } = {}) =>
  apiRequest(`/chat/repository/${encodeURIComponent(repositoryId)}/messages`, { signal })

export const sendRepositoryQuestion = (repositoryId, message) =>
  apiRequest(`/chat/repository/${encodeURIComponent(repositoryId)}/messages`, jsonBody({ message }))
