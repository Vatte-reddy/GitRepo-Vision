export function requireAuthentication(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: 'Sign in with GitHub to access this resource.' })
  }
  req.userId = req.session.userId
  return next()
}
