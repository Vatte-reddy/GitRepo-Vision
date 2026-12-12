import { apiRequest } from './api.js'

export const getRepositoryAnalyses = (repositoryId) =>
  apiRequest(`/analysis/repository/${encodeURIComponent(repositoryId)}`)

export const getRepositoryRisks = (repositoryId, { signal } = {}) =>
  apiRequest(`/risks/${encodeURIComponent(repositoryId)}`, { signal })
