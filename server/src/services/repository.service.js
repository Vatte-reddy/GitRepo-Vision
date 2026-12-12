import mongoose from 'mongoose'
import Analysis from '../models/Analysis.js'
import File from '../models/File.js'
import Repository from '../models/Repository.js'
import Risk from '../models/Risk.js'
import { toRepositoryRecord } from '../ingestion/extractMetadata.js'
import { fetchRepositoryTree } from '../ingestion/fetchFiles.js'
import { analyzeRepositoryStructure } from './risk.service.js'
import { parseRepositoryUrl } from '../config/github.js'

function requireDatabase() {
  if (mongoose.connection.readyState !== 1) {
    const error = new Error('MongoDB is not connected. Set MONGODB_URI to enable saved repository analysis.')
    error.status = 503
    throw error
  }
}

function parsePaginationValue(value, name, fallback, max) {
  if (value === undefined) return fallback
  const parsed = typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    const error = new Error(`${name} must be a positive whole number.`)
    error.status = 400
    throw error
  }
  return Math.min(parsed, max)
}

function parsePagination(query, { defaultLimit = 100, maxLimit = 200 } = {}) {
  const limit = parsePaginationValue(query.limit, 'limit', defaultLimit, maxLimit)
  const page = parsePaginationValue(query.page, 'page', 1, Math.floor(Number.MAX_SAFE_INTEGER / limit))
  return { page, limit, skip: (page - 1) * limit }
}

export async function analyzeAndSaveRepository(repositoryUrl, userId = null, token, workspaceId = 'guest') {
  requireDatabase()
  if (typeof repositoryUrl !== 'string' || repositoryUrl.length > 300) {
    const error = new Error('Enter a public GitHub repository URL.')
    error.status = 400
    throw error
  }

  const { owner, name } = parseRepositoryUrl(repositoryUrl.trim())
  const snapshot = await fetchRepositoryTree(owner, name, token)
  const risks = analyzeRepositoryStructure(snapshot.files, snapshot.allPaths)
  const fileRecords = snapshot.files.map((file) => ({
    ...file,
    commitSha: snapshot.repository.commitSha,
  }))
  let repository
  let analysis
  let savedRisks = []
  const session = await mongoose.startSession()
  try {
    await session.withTransaction(async () => {
      repository = await Repository.findOneAndUpdate(
        { fullName: snapshot.repository.fullName, workspaceId },
        { $set: { ...toRepositoryRecord(snapshot.repository, userId, workspaceId), lastAnalyzedAt: new Date() } },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true, session },
      )

      const [createdAnalysis] = await Analysis.create([{
        repository: repository._id,
        commitSha: snapshot.repository.commitSha,
        totalFiles: snapshot.summary.totalFiles,
        includedFiles: snapshot.summary.includedFiles,
        storedFiles: snapshot.summary.storedFiles,
        excludedFiles: snapshot.summary.excludedFiles,
        treeTruncated: snapshot.summary.treeTruncated,
        fileListTruncated: snapshot.summary.fileListTruncated,
      }], { session })
      analysis = createdAnalysis

      if (fileRecords.length) {
        await File.bulkWrite(fileRecords.map((file) => ({
          updateOne: {
            filter: { repository: repository._id, commitSha: file.commitSha, path: file.path },
            update: { $set: { ...file, repository: repository._id } },
            upsert: true,
          },
        })), { ordered: true, session })
      }

      savedRisks = risks.length
        ? await Risk.insertMany(risks.map((risk) => ({ ...risk, repository: repository._id, analysis: analysis._id })), { session })
        : []
      analysis.risks = savedRisks.map((risk) => risk._id)
      await analysis.save({ session })
      repository.latestAnalysis = analysis._id
      await repository.save({ session })
    })
  } catch (error) {
    if (error.code === 20 || error.codeName === 'IllegalOperation') {
      const transactionError = new Error('Repository analysis requires MongoDB transactions. Use MongoDB Atlas or a replica-set deployment.')
      transactionError.status = 503
      throw transactionError
    }
    throw error
  } finally {
    await session.endSession()
  }

  return {
    repository: { ...repository.toObject(), commitSha: snapshot.repository.commitSha },
    analysis: analysis.toObject(),
    summary: snapshot.summary,
    files: snapshot.files.slice(0, 500),
    risks: savedRisks.map((risk) => risk.toObject()),
  }
}

export async function listRepositories(workspaceId = 'guest', query = {}) {
  requireDatabase()
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 100, maxLimit: 200 })
  const filter = { workspaceId }
  const [repositories, total] = await Promise.all([
    Repository.find(filter).sort({ lastAnalyzedAt: -1, updatedAt: -1, _id: 1 }).skip(skip).limit(limit).lean(),
    Repository.countDocuments(filter),
  ])
  return { repositories, page, limit, total, hasMore: skip + repositories.length < total }
}

export async function getRepository(repositoryId, workspaceId = 'guest') {
  requireDatabase()
  if (!mongoose.isValidObjectId(repositoryId)) {
    const error = new Error('Invalid repository id.')
    error.status = 400
    throw error
  }
  const repository = await Repository.findOne({ _id: repositoryId, workspaceId }).populate('latestAnalysis').lean()
  if (!repository) {
    const error = new Error('Repository not found.')
    error.status = 404
    throw error
  }
  return repository
}

export async function getRepositoryFiles(repositoryId, { page = 1, limit = 100 } = {}, workspaceId = 'guest') {
  requireDatabase()
  if (!mongoose.isValidObjectId(repositoryId)) {
    const error = new Error('Invalid repository id.')
    error.status = 400
    throw error
  }
  const repository = await Repository.findOne({ _id: repositoryId, workspaceId }).select('currentCommitSha').lean()
  if (!repository) {
    const error = new Error('Repository not found.')
    error.status = 404
    throw error
  }
  const { page: safePage, limit: safeLimit, skip } = parsePagination({ page, limit })
  const filter = { repository: repositoryId, commitSha: repository.currentCommitSha }
  const [files, total] = await Promise.all([
    File.find(filter).sort({ path: 1 }).skip(skip).limit(safeLimit).lean(),
    File.countDocuments(filter),
  ])
  return { files, page: safePage, limit: safeLimit, total }
}

export async function getRepositoryRisks(repositoryId, workspaceId = 'guest') {
  requireDatabase()
  if (!mongoose.isValidObjectId(repositoryId)) {
    const error = new Error('Invalid repository id.')
    error.status = 400
    throw error
  }
  const repository = await Repository.findOne({ _id: repositoryId, workspaceId }).select('_id latestAnalysis').lean()
  if (!repository) {
    const error = new Error('Repository not found.')
    error.status = 404
    throw error
  }
  return Risk.find({ repository: repositoryId, analysis: repository.latestAnalysis }).sort({ createdAt: -1 }).limit(200).lean()
}
