import mongoose from 'mongoose'

const analysisSchema = new mongoose.Schema({
  repository: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', required: true, index: true },
  commitSha: { type: String, required: true, index: true },
  status: { type: String, enum: ['completed', 'failed'], default: 'completed' },
  totalFiles: { type: Number, default: 0 },
  includedFiles: { type: Number, default: 0 },
  storedFiles: { type: Number, default: 0 },
  excludedFiles: { type: Number, default: 0 },
  treeTruncated: { type: Boolean, default: false },
  fileListTruncated: { type: Boolean, default: false },
  risks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Risk' }],
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true })

export default mongoose.models.Analysis || mongoose.model('Analysis', analysisSchema)
