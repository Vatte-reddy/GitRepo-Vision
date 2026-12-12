import {
  analyzeAndSaveRepository,
  getRepository,
  getRepositoryFiles,
  listRepositories,
} from '../services/repository.service.js'
import { previewGitHubRepository } from '../services/github.service.js'
import { getWorkspaceId } from '../utils/workspace.js'

export async function previewRepository(req, res) {
  res.json(await previewGitHubRepository(req.body?.repositoryUrl, req.session?.githubAccessToken))
}

export async function analyzeRepository(req, res) {
  const result = await analyzeAndSaveRepository(req.body?.repositoryUrl, req.session?.userId || null, req.session?.githubAccessToken, getWorkspaceId(req))
  res.status(201).json(result)
}

export async function getRepositories(req, res) {
  res.json(await listRepositories(getWorkspaceId(req), req.query))
}

export async function getRepositoryById(req, res) {
  res.json({ repository: await getRepository(req.params.repositoryId, getWorkspaceId(req)) })
}

export async function getFiles(req, res) {
  res.json(await getRepositoryFiles(req.params.repositoryId, req.query, getWorkspaceId(req)))
}
