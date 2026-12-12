import OpenAI from 'openai'

let client

export function isRagConfigured() {
  return Boolean(process.env.RAG_BASE_URL
    ? process.env.RAG_API_KEY?.trim()
    : process.env.OPENAI_API_KEY?.trim())
}

export function getRagApiKey() {
  const apiKey = process.env.RAG_BASE_URL
    ? process.env.RAG_API_KEY?.trim()
    : process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) {
    const variable = process.env.RAG_BASE_URL ? 'RAG_API_KEY' : 'OPENAI_API_KEY'
    const error = new Error(`${variable} is not configured on the server.`)
    error.status = 503
    throw error
  }
  return apiKey
}

export function getRagClient() {
  if (client) return client
  const apiKey = getRagApiKey()
  const baseURL = process.env.RAG_BASE_URL?.trim()
  client = new OpenAI({ apiKey, ...(baseURL ? { baseURL } : {}) })
  return client
}

export function getEmbeddingModel() {
  return process.env.RAG_EMBEDDING_MODEL || 'text-embedding-3-small'
}

export function getChatModel() {
  return process.env.RAG_CHAT_MODEL || process.env.OPENAI_MODEL || 'gpt-4o-mini'
}
