import { randomBytes, timingSafeEqual } from 'node:crypto'
import User from '../models/User.js'
import { databaseAvailable } from '../config/db.js'

const clientUrl = () => process.env.CLIENT_URL || 'http://localhost:5173'

function requireOAuthConfiguration(res) {
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) return true
  res.status(503).json({ error: 'GitHub OAuth is not configured on the server.' })
  return false
}

export function githubLogin(req, res) {
  if (!databaseAvailable()) return res.status(503).json({ error: 'MongoDB must be connected before GitHub sign-in is available.' })
  if (!requireOAuthConfiguration(res)) return
  const state = randomBytes(24).toString('hex')
  req.session.oauthState = state
  const callbackUrl = process.env.GITHUB_CALLBACK_URL || 'http://localhost:3001/api/auth/github/callback'
  const authorizeUrl = new URL('https://github.com/login/oauth/authorize')
  authorizeUrl.searchParams.set('client_id', process.env.GITHUB_CLIENT_ID)
  authorizeUrl.searchParams.set('redirect_uri', callbackUrl)
  authorizeUrl.searchParams.set('scope', 'read:user')
  authorizeUrl.searchParams.set('state', state)
  res.redirect(authorizeUrl.toString())
}

export async function githubCallback(req, res) {
  if (!databaseAvailable()) return res.redirect(`${clientUrl()}/?auth=failed`)
  if (!requireOAuthConfiguration(res)) return
  const { code, state, error } = req.query
  if (error || typeof code !== 'string' || typeof state !== 'string' || typeof req.session.oauthState !== 'string') {
    return res.redirect(`${clientUrl()}/?auth=failed`)
  }

  const expected = Buffer.from(req.session.oauthState)
  const received = Buffer.from(state)
  delete req.session.oauthState
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return res.redirect(`${clientUrl()}/?auth=failed`)
  }

  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3001/api/auth/github/callback',
      }),
    })
    const tokenData = await tokenResponse.json()
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error('GitHub token exchange failed.')

    const profileResponse = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    })
    if (!profileResponse.ok) throw new Error('Could not read the GitHub profile.')
    const profile = await profileResponse.json()
    const user = await User.findOneAndUpdate(
      { githubId: String(profile.id) },
      { $set: { username: profile.login, displayName: profile.name || profile.login, avatarUrl: profile.avatar_url, profileUrl: profile.html_url } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    )

    await new Promise((resolve, reject) => req.session.regenerate((sessionError) => sessionError ? reject(sessionError) : resolve()))
    req.session.userId = String(user._id)
    req.session.githubAccessToken = tokenData.access_token
    await new Promise((resolve, reject) => req.session.save((sessionError) => sessionError ? reject(sessionError) : resolve()))
    return res.redirect(clientUrl())
  } catch (callbackError) {
    console.error('GitHub OAuth callback failed:', callbackError.message)
    return res.redirect(`${clientUrl()}/?auth=failed`)
  }
}

export async function currentUser(req, res) {
  if (!req.session?.userId) return res.json({ user: null })
  const user = await User.findById(req.session.userId).select('username displayName avatarUrl profileUrl').lean()
  return res.json({ user })
}

export function logout(req, res, next) {
  if (!req.session) return res.status(204).end()
  req.session.destroy((error) => {
    if (error) return next(error)
    res.clearCookie('gitrepovision.sid', { sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
    return res.status(204).end()
  })
}
