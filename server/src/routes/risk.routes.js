import { Router } from 'express'
import { listRepositoryRisks } from '../controllers/risk.controller.js'

const router = Router()
router.get('/:repositoryId', listRepositoryRisks)

export default router
