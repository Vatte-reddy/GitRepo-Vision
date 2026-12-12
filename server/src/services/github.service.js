import { parseRepositoryUrl } from '../config/github.js'
import { fetchRepositoryTree } from '../ingestion/fetchFiles.js'
import { analyzeRepositoryStructure } from './risk.service.js'

export async function previewGitHubRepository(repositoryUrl, token) {
  if (typeof repositoryUrl !== 'string' || repositoryUrl.length > 300) {
    const error = new Error('Enter a public GitHub repository URL.')
    error.status = 400
    throw error
  }

  const { owner, name } = parseRepositoryUrl(repositoryUrl.trim())
  const snapshot = await fetchRepositoryTree(owner, name, token)
  const risks = analyzeRepositoryStructure(snapshot.files, snapshot.allPaths)
  const { allPaths, ...result } = snapshot
  return { ...result, files: result.files.slice(0, 500), risks }
}
