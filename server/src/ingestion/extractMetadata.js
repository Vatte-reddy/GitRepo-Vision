export function toRepositoryRecord(metadata, user = null, workspaceId = 'guest') {
  return {
    owner: metadata.owner,
    name: metadata.name,
    fullName: metadata.fullName,
    description: metadata.description,
    url: metadata.url,
    defaultBranch: metadata.defaultBranch,
    currentCommitSha: metadata.commitSha,
    stars: metadata.stars,
    forks: metadata.forks,
    sizeKb: metadata.sizeKb,
    languages: metadata.languages,
    user,
    workspaceId,
  }
}
