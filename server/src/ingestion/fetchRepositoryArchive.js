import { gunzipSync } from 'node:zlib'

const MAX_COMPRESSED_BYTES = 64 * 1024 * 1024
const MAX_EXPANDED_BYTES = 256 * 1024 * 1024
const MAX_REPOSITORY_KB = 80 * 1024

async function readBoundedResponse(response) {
  const reader = response.body?.getReader()
  if (!reader) return Buffer.alloc(0)
  const chunks = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > MAX_COMPRESSED_BYTES) {
      await reader.cancel()
      const error = new Error('Repository archive exceeds the 64 MB download limit.')
      error.status = 413
      throw error
    }
    chunks.push(Buffer.from(value))
  }
  return Buffer.concat(chunks, total)
}

function decodeTarString(buffer) {
  const end = buffer.indexOf(0)
  return buffer.subarray(0, end < 0 ? buffer.length : end).toString('utf8').trim()
}

function parseOctal(buffer) {
  const value = decodeTarString(buffer).replace(/\0/g, '').trim()
  return value ? Number.parseInt(value, 8) : 0
}

export function extractTextFilesFromTar(tarBuffer, allowedFiles) {
  const output = new Map()
  let offset = 0

  while (offset + 512 <= tarBuffer.length) {
    const header = tarBuffer.subarray(offset, offset + 512)
    if (header.every((byte) => byte === 0)) break

    const name = decodeTarString(header.subarray(0, 100))
    const prefix = decodeTarString(header.subarray(345, 500))
    const archivePath = prefix ? `${prefix}/${name}` : name
    const size = parseOctal(header.subarray(124, 136))
    const type = header[156] === 0 ? '0' : String.fromCharCode(header[156])
    const dataStart = offset + 512
    const dataEnd = dataStart + size
    if (size < 0 || dataEnd > tarBuffer.length) throw new Error('GitHub returned an invalid repository archive.')

    // GitHub archives contain one root folder. Never write archive paths to disk.
    const relativePath = archivePath.split('/').slice(1).join('/')
    if ((type === '0' || type === '\0') && allowedFiles.has(relativePath)) {
      const contentBuffer = tarBuffer.subarray(dataStart, dataEnd)
      if (!contentBuffer.includes(0)) output.set(relativePath, contentBuffer.toString('utf8').replace(/^\uFEFF/, ''))
    }
    offset = dataStart + Math.ceil(size / 512) * 512
  }

  return output
}

export async function fetchRepositorySourceFiles({ owner, name, commitSha, repositorySizeKb = 0, token }) {
  if (repositorySizeKb > MAX_REPOSITORY_KB) {
    const error = new Error(`Repository is larger than the ${Math.round(MAX_REPOSITORY_KB / 1024)} MB source-ingestion limit.`)
    error.status = 413
    throw error
  }

  const credentials = token ? { Authorization: `Bearer ${token}` } : {}
  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/tarball/${encodeURIComponent(commitSha)}`,
    {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'GitRepoVision/0.1', ...credentials },
      signal: AbortSignal.timeout(90_000),
    },
  )
  if (!response.ok) {
    const error = new Error(response.status === 404 ? 'Repository archive not found at the analyzed commit.' : 'Could not download the repository archive from GitHub.')
    error.status = response.status
    throw error
  }

  const compressed = await readBoundedResponse(response)

  let tarBuffer
  try {
    tarBuffer = gunzipSync(compressed, { maxOutputLength: MAX_EXPANDED_BYTES })
  } catch {
    const error = new Error('Repository archive is invalid or exceeds the 256 MB expanded-size limit.')
    error.status = 413
    throw error
  }

  return tarBuffer
}
