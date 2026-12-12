import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  githubId: { type: String, unique: true, sparse: true, index: true },
  username: { type: String, trim: true },
  displayName: { type: String, trim: true },
  avatarUrl: String,
  profileUrl: String,
}, { timestamps: true })

export default mongoose.models.User || mongoose.model('User', userSchema)
