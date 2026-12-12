const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export async function apiRequest(path, options = {}) {
  let response
  try {
    response = await fetch(`${apiUrl}/api${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Could not connect to the GitRepoVision API.')
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.')
  return data
}

export function jsonBody(value) {
  return { method: 'POST', body: JSON.stringify(value) }
}
