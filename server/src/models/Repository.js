import mongoose from 'mongoose'

const repositorySchema = new mongoose.Schema({
  owner: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true },
  fullName: { type: String, required: true },
  description: { type: String, default: '' },
  url: { type: String, required: true },
  defaultBranch: { type: String, required: true },
  currentCommitSha: { type: String, required: true },
  stars: { type: Number, default: 0 },
  forks: { type: Number, default: 0 },
  sizeKb: { type: Number, default: 0 },
  languages: { type: [String], default: [] },
  lastAnalyzedAt: Date,
  latestAnalysis: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  workspaceId: { type: String, required: true, index: true },
}, { timestamps: true })

repositorySchema.index({ workspaceId: 1, fullName: 1 }, { unique: true })

export default mongoose.models.Repository || mongoose.model('Repository', repositorySchema)
