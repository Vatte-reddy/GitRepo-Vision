import { Router } from 'express'
import { createInvestigation } from '../controllers/investigation.controller.js'

const router = Router()
router.post('/repository/:repositoryId', createInvestigation)

export default router
