import { Router } from 'express'
import { githubCallback, githubLogin, logout, currentUser } from '../controllers/auth.controller.js'

const router = Router()
router.get('/github', githubLogin)
router.get('/github/callback', githubCallback)
router.get('/me', currentUser)
router.post('/logout', logout)

export default router
