import { Router } from 'express'
import { getRepositoryAnalyses } from '../controllers/analysis.controller.js'

const router = Router()
router.get('/repository/:repositoryId', getRepositoryAnalyses)

export default router
