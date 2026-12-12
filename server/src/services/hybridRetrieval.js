function tokenize(text) {
  return String(text || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .match(/[a-z0-9]+/g) || []
}

function pointKey(point) {
  const payload = point?.payload || {}
  return payload.chunkId || `${payload.filePath || ''}:${payload.startLine || 0}:${payload.endLine || 0}`
}

/** Rank Qdrant payloads with BM25 so exact names and identifiers complement vectors. */
export function rankChunksBm25(query, points, limit = 24) {
  const queryTerms = [...new Set(tokenize(query))]
  if (!queryTerms.length || !points.length) return []

  const documents = points.map((point) => {
    const tokens = tokenize(point?.payload?.content)
    const frequencies = new Map()
    for (const token of tokens) frequencies.set(token, (frequencies.get(token) || 0) + 1)
    return { point, tokens, frequencies }
  })
  const averageLength = documents.reduce((sum, document) => sum + document.tokens.length, 0) / documents.length
  if (!averageLength) return []

  const documentFrequencies = new Map(queryTerms.map((term) => [term, 0]))
  for (const document of documents) {
    for (const term of queryTerms) {
      if (document.frequencies.has(term)) documentFrequencies.set(term, documentFrequencies.get(term) + 1)
    }
  }

  const k1 = 1.2
  const b = 0.75
  const scored = documents.map(({ point, tokens, frequencies }) => {
    let score = 0
    const lengthNorm = 1 - b + b * (tokens.length / averageLength)
    for (const term of queryTerms) {
      const frequency = frequencies.get(term) || 0
      if (!frequency) continue
      const documentFrequency = documentFrequencies.get(term)
      const inverseFrequency = Math.log(1 + (documents.length - documentFrequency + 0.5) / (documentFrequency + 0.5))
      score += inverseFrequency * (frequency * (k1 + 1)) / (frequency + k1 * lengthNorm)
    }
    return { ...point, score }
  })

  return scored
    .filter((point) => point.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
}

/** Combine ranked dense and sparse results without comparing unlike score scales. */
export function reciprocalRankFusion(resultLists, limit = 6, rrfConstant = 60) {
  const fused = new Map()
  for (const results of resultLists) {
    results.forEach((point, index) => {
      const key = pointKey(point)
      if (!key || key === '::0:0') return
      if (!fused.has(key)) fused.set(key, { ...point, score: 0 })
      fused.get(key).score += 1 / (rrfConstant + index + 1)
    })
  }
  return [...fused.values()].sort((left, right) => right.score - left.score).slice(0, limit)
}

export { tokenize as tokenizeForSearch }
