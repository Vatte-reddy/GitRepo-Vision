import mongoose from 'mongoose'

const fileSchema = new mongoose.Schema({
  repository: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', required: true, index: true },
  commitSha: { type: String, required: true, index: true },
  path: { type: String, required: true },
  extension: { type: String, default: '' },
  size: { type: Number, default: 0 },
  blobSha: String,
}, { timestamps: true })

fileSchema.index({ repository: 1, commitSha: 1, path: 1 }, { unique: true })

export default mongoose.models.File || mongoose.model('File', fileSchema)
