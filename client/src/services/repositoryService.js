import { apiRequest, jsonBody } from './api.js'

export const previewRepository = (repositoryUrl) =>
  apiRequest('/repositories/preview', jsonBody({ repositoryUrl }))

export const analyzeRepository = (repositoryUrl) =>
  apiRequest('/repositories/analyze', jsonBody({ repositoryUrl }))

export const getRepositories = ({ page = 1, limit = 100, signal } = {}) =>
  apiRequest(`/repositories?page=${page}&limit=${limit}`, { signal })

export async function getAllRepositories({ signal } = {}) {
  const repositories = []
  let page = 1
  let hasMore = true
  while (hasMore) {
    const result = await getRepositories({ page, limit: 200, signal })
    repositories.push(...result.repositories)
    hasMore = result.hasMore
    page += 1
  }
  return { repositories }
}

export const getRepository = (repositoryId) =>
  apiRequest(`/repositories/${encodeURIComponent(repositoryId)}`)

export const getRepositoryFiles = (repositoryId, { page = 1, limit = 100, signal } = {}) =>
  apiRequest(`/repositories/${encodeURIComponent(repositoryId)}/files?page=${page}&limit=${limit}`, { signal })
