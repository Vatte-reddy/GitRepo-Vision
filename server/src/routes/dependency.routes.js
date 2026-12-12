import { Router } from 'express'
import { getRepositoryDependencies } from '../controllers/dependency.controller.js'

const router = Router()
router.get('/repository/:repositoryId', getRepositoryDependencies)

export default router
