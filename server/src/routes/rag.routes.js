import { Router } from 'express'
import { getRagStatus, indexRepository } from '../controllers/rag.controller.js'

const router = Router({ mergeParams: true })
router.get('/status', getRagStatus)
router.post('/index', indexRepository)

export default router
