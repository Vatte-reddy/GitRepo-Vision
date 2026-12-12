import assert from 'node:assert/strict'
import test from 'node:test'
import { buildQdrantFilter, chunkSourceFile } from './rag.service.js'

test('Qdrant filters are scoped to workspace, repository, commit, and active generation', () => {
  assert.deepEqual(buildQdrantFilter({
    workspaceId: 'user:123',
    repositoryId: 'repo-456',
    commitSha: 'commit-789',
    generationId: 'generation-abc',
  }), {
    must: [
      { key: 'workspaceId', match: { value: 'user:123' } },
      { key: 'repositoryId', match: { value: 'repo-456' } },
      { key: 'commitSha', match: { value: 'commit-789' } },
      { key: 'generationId', match: { value: 'generation-abc' } },
    ],
  })
})

test('repository chunks redact GitHub fine-grained personal access tokens', () => {
  const token = `github_pat_${'A'.repeat(40)}`
  const [chunk] = chunkSourceFile('config.js', `const token = "${token}"`)

  assert.ok(chunk.content.includes('[REDACTED TOKEN]'))
  assert.ok(!chunk.content.includes(token))
})
