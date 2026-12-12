import mongoose from 'mongoose'

const riskSchema = new mongoose.Schema({
  repository: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', required: true, index: true },
  analysis: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis', required: true, index: true },
  key: { type: String, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  title: { type: String, required: true },
  detail: { type: String, default: '' },
  paths: { type: [String], default: [] },
}, { timestamps: true })

export default mongoose.models.Risk || mongoose.model('Risk', riskSchema)
