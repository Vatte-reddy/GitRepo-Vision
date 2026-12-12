import 'dotenv/config'
import { connectDatabase } from './config/db.js'

const port = Number(process.env.PORT) || 3001

try {
  await connectDatabase()
  const { default: app } = await import('./app.js')
  app.listen(port, () => console.log(`GitRepoVision API listening on port ${port}`))
} catch (error) {
  console.error('Could not start GitRepoVision API:', error.message)
  process.exitCode = 1
}
