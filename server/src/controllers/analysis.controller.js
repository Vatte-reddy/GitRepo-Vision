import mongoose from 'mongoose'
import Repository from '../models/Repository.js'
import { databaseAvailable } from '../config/db.js'
import { getWorkspaceId } from '../utils/workspace.js'
import { getAnalysesForRepository } from '../services/analysis.service.js'

export async function getRepositoryAnalyses(req, res) {
  if (!databaseAvailable()) return res.status(503).json({ error: 'MongoDB is not connected.' })
  if (!mongoose.isValidObjectId(req.params.repositoryId)) {
    return res.status(400).json({ error: 'Invalid repository id.' })
  }
  const repository = await Repository.findOne({ _id: req.params.repositoryId, workspaceId: getWorkspaceId(req) }).select('_id').lean()
  if (!repository) return res.status(404).json({ error: 'Repository not found.' })
  const analyses = await getAnalysesForRepository(req.params.repositoryId)
  return res.json({ analyses })
}
