import { Octokit } from '@octokit/rest'

export function getGitHubClient(token = process.env.GITHUB_TOKEN) {
  return new Octokit({ auth: token || undefined, userAgent: 'GitRepoVision/0.1' })
}

export const github = getGitHubClient()

export function parseRepositoryUrl(value) {
  let url
  try {
    url = new URL(value)
  } catch {
    const error = new Error('Enter a URL in the format https://github.com/owner/repository.')
    error.status = 400
    throw error
  }

  const parts = url.pathname.split('/').filter(Boolean)
  if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== 'github.com' || url.port || url.username || url.password || url.search || url.hash || parts.length !== 2) {
    const error = new Error('Only public GitHub repository URLs are supported.')
    error.status = 400
    throw error
  }

  const [owner, rawName] = parts
  const name = rawName.replace(/\.git$/i, '')
  if (!/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(name)) {
    const error = new Error('Enter a valid GitHub owner and repository name.')
    error.status = 400
    throw error
  }
  return { owner, name }
}
