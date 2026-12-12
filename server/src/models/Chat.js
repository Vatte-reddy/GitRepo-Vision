import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  citations: [{ path: String, startLine: Number, endLine: Number }],
}, { timestamps: true })

const chatSchema = new mongoose.Schema({
  repository: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', required: true, index: true },
  commitSha: { type: String, required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  workspaceId: { type: String, required: true, index: true },
  messages: { type: [messageSchema], default: [] },
}, { timestamps: true })

chatSchema.index({ repository: 1, commitSha: 1, workspaceId: 1, updatedAt: -1 })

export default mongoose.models.Chat || mongoose.model('Chat', chatSchema)
