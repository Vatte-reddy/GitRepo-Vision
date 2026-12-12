import { QdrantClient } from '@qdrant/js-client-rest'

let client

function configurationError(message) {
  const error = new Error(message)
  error.status = 503
  return error
}

export function getQdrantCollectionName() {
  return process.env.QDRANT_COLLECTION?.trim() || 'repository_chunks'
}

export function getQdrantClient() {
  if (client) return client

  const url = process.env.QDRANT_URL?.trim()
  const apiKey = process.env.QDRANT_API_KEY?.trim()
  if (!url) throw configurationError('QDRANT_URL is not configured on the server.')
  if (!apiKey) throw configurationError('QDRANT_API_KEY is not configured on the server.')

  let endpoint
  try {
    endpoint = new URL(url)
  } catch {
    throw configurationError('QDRANT_URL must be a valid absolute URL.')
  }
  if (endpoint.protocol !== 'https:' && endpoint.protocol !== 'http:') {
    throw configurationError('QDRANT_URL must use HTTP or HTTPS.')
  }

  client = new QdrantClient({ url, apiKey })
  return client
}
