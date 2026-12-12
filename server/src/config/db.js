import mongoose from 'mongoose'

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.warn('MONGODB_URI is not set. API is running in preview-only mode; database-backed endpoints will be unavailable.')
    return false
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 })
    console.log('Connected to MongoDB')
    return true
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    console.warn(`MongoDB is unavailable; starting preview-only mode. ${error.message}`)
    return false
  }
}

export function databaseAvailable() {
  return mongoose.connection.readyState === 1
}
