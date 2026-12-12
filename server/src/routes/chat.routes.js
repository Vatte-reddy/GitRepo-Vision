import { Router } from 'express'
import { createChatMessage, getChatMessages } from '../controllers/chat.controller.js'

const router = Router()
router.get('/repository/:repositoryId/messages', getChatMessages)
router.post('/repository/:repositoryId/messages', createChatMessage)

export default router
