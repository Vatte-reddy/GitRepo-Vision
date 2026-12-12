import mongoose from 'mongoose'

const ragIndexSchema = new mongoose.Schema({
  repository: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', required: true, index: true },
  commitSha: { type: String, required: true },
  status: { type: String, enum: ['indexing', 'completed', 'failed'], default: 'indexing' },
  fileCount: { type: Number, default: 0 },
  chunkCount: { type: Number, default: 0 },
  embeddingModel: String,
  generationId: String,
  completedAt: Date,
  errorMessage: String,
}, { timestamps: true })

ragIndexSchema.index({ repository: 1, commitSha: 1 }, { unique: true })

export default mongoose.models.RagIndex || mongoose.model('RagIndex', ragIndexSchema)
