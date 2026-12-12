const ignoredPath = /(^|\/)(node_modules|\.git|dist|build|coverage|\.next|vendor|\.turbo)(\/|$)/i
const ignoredFile = /(^|\/)(\.env(?:\..*)?|[^/]*\.lock|package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$/i

export const supportedExtensions = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.py', '.java', '.go', '.rs',
  '.php', '.rb', '.cs', '.cpp', '.c', '.h', '.html', '.css', '.scss', '.vue',
  '.svelte', '.json', '.md', '.mdx', '.rst', '.txt', '.adoc', '.yaml', '.yml', '.toml', '.sql',
])

export function getExtension(path) {
  const filename = path.split('/').at(-1) ?? ''
  const dot = filename.lastIndexOf('.')
  return dot > 0 ? filename.slice(dot).toLowerCase() : ''
}

export function isEligibleFile(path) {
  return !ignoredPath.test(path) && !ignoredFile.test(path) && supportedExtensions.has(getExtension(path))
}
