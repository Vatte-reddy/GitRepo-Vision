import { Router } from 'express'
import {
  analyzeRepository,
  getFiles,
  getRepositories,
  getRepositoryById,
  previewRepository,
} from '../controllers/repository.controller.js'

const router = Router()

router.post('/preview', previewRepository)
router.post('/analyze', analyzeRepository)
router.get('/', getRepositories)
router.get('/:repositoryId/files', getFiles)
router.get('/:repositoryId', getRepositoryById)

export default router
