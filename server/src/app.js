import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import session from 'express-session'
import MongoStore from 'connect-mongo'
import { databaseAvailable } from './config/db.js'
import analysisRoutes from './routes/analysis.routes.js'
import authRoutes from './routes/auth.routes.js'
import chatRoutes from './routes/chat.routes.js'
import dependencyRoutes from './routes/dependency.routes.js'
import investigationRoutes from './routes/investigation.routes.js'
import repositoryRoutes from './routes/repository.routes.js'
import ragRoutes from './routes/rag.routes.js'
import riskRoutes from './routes/risk.routes.js'
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js'

const app = express()
const configuredClientOrigin = process.env.CLIENT_URL || 'http://localhost:5173'
const allowedClientOrigins = new Set([configuredClientOrigin])
if (process.env.NODE_ENV !== 'production') {
  allowedClientOrigins.add('http://localhost:5173')
  allowedClientOrigins.add('http://127.0.0.1:5173')
}

app.disable('x-powered-by')
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedClientOrigins.has(origin)) return callback(null, true)
    return callback(new Error('Origin is not allowed by CORS.'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '32kb' }))
app.use('/api', rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: 'draft-8', legacyHeaders: false }))

const sessionSecret = process.env.SESSION_SECRET || 'local-development-session-secret-change-me'
if (!process.env.SESSION_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('SESSION_SECRET must be configured in production.')
}
if (!process.env.SESSION_SECRET) console.warn('Using a development-only session secret.')
app.use(session({
  name: 'gitrepovision.sid',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  ...(databaseAvailable() && process.env.MONGODB_URI ? { store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI, collectionName: 'sessions' }) } : {}),
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 },
}))

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: databaseAvailable() ? 'connected' : 'disconnected' }))
app.use('/api/auth', authRoutes)
app.use('/api/repositories/:repositoryId/rag', ragRoutes)
app.use('/api/repositories', repositoryRoutes)
app.use('/api/analysis', analysisRoutes)
app.use('/api/risks', riskRoutes)
app.use('/api/dependencies', dependencyRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/investigations', investigationRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

export default app
