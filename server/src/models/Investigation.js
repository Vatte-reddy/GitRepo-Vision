import mongoose from 'mongoose'

const investigationSchema = new mongoose.Schema({
  repository: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  question: { type: String, required: true, maxlength: 2000 },
  status: { type: String, enum: ['queued', 'running', 'completed', 'failed'], default: 'queued' },
  report: { type: String, default: '' },
  citations: [{ path: String, startLine: Number, endLine: Number }],
}, { timestamps: true })

export default mongoose.models.Investigation || mongoose.model('Investigation', investigationSchema)
