export function notFoundHandler(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.status = 404
  next(error)
}

export function errorHandler(error, _req, res, _next) {
  const status = Number.isInteger(error.status) ? error.status : 500
  if (status >= 500) console.error(error.name, error.message, error.status)
  const message = error.status === 404 && error.request
    ? 'Repository not found or not publicly accessible.'
    : error.status === 403
      ? 'GitHub API rate limit reached or access was denied.'
      : error.message
  res.status(status).json({
    error: status >= 500 ? 'An unexpected server error occurred.' : message,
  })
}
