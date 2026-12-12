import { getGitHubClient } from '../config/github.js'
import { isEligibleFile } from './fileFilter.js'

const MAX_INDEXED_FILES = 10_000

export async function fetchRepositoryTree(owner, name, token) {
  const github = getGitHubClient(token)
  const { data: repository } = await github.rest.repos.get({ owner, repo: name })
  const [{ data: branch }, { data: languageData }] = await Promise.all([
    github.rest.repos.getBranch({ owner, repo: name, branch: repository.default_branch }),
    github.rest.repos.listLanguages({ owner, repo: name }),
  ])
  const { data: commit } = await github.rest.git.getCommit({ owner, repo: name, commit_sha: branch.commit.sha })
  const { data: tree } = await github.rest.git.getTree({
    owner,
    repo: name,
    tree_sha: commit.tree.sha,
    recursive: 'true',
  })

  const allFiles = tree.tree.filter((entry) => entry.type === 'blob')
  const eligibleFiles = allFiles.filter((entry) => isEligibleFile(entry.path))
  const files = eligibleFiles.slice(0, MAX_INDEXED_FILES)
  const languages = Object.entries(languageData).sort((left, right) => right[1] - left[1])

  return {
    repository: {
      name: repository.name,
      owner: repository.owner.login,
      fullName: repository.full_name,
      description: repository.description ?? '',
      url: repository.html_url,
      defaultBranch: repository.default_branch,
      commitSha: branch.commit.sha,
      stars: repository.stargazers_count,
      forks: repository.forks_count,
      sizeKb: repository.size,
      updatedAt: repository.updated_at,
      languages: languages.map(([language]) => language),
    },
    files: files.map((entry) => ({
      path: entry.path,
      extension: entry.path.includes('.') ? `.${entry.path.split('.').at(-1).toLowerCase()}` : '',
      size: entry.size ?? 0,
      blobSha: entry.sha,
    })),
    summary: {
      totalFiles: allFiles.length,
      includedFiles: eligibleFiles.length,
      storedFiles: files.length,
      excludedFiles: allFiles.length - eligibleFiles.length,
      fileListTruncated: eligibleFiles.length > MAX_INDEXED_FILES,
      treeTruncated: tree.truncated,
    },
    allPaths: allFiles.map((entry) => entry.path),
  }
}
