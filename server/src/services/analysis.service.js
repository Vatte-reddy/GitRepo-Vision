import mongoose from 'mongoose'
import Analysis from '../models/Analysis.js'

export async function getAnalysesForRepository(repositoryId) {
  if (mongoose.connection.readyState !== 1) {
    const error = new Error('MongoDB is not connected.')
    error.status = 503
    throw error
  }
  return Analysis.find({ repository: repositoryId })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('risks')
    .lean()
}
