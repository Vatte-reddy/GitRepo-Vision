export function analyzeRepositoryStructure(files, allPaths) {
  const risks = []
  const largeFiles = files.filter((file) => file.size > 500_000)
  if (largeFiles.length) {
    risks.push({
      key: 'large-source-files',
      severity: 'medium',
      title: `${largeFiles.length} unusually large source file${largeFiles.length === 1 ? '' : 's'}`,
      detail: 'Files above 500 KB may be harder to review and analyze.',
      paths: largeFiles.slice(0, 10).map((file) => file.path),
    })
  }

  if (!allPaths.some((path) => /(^|\/)readme(?:\.[^/]*)?$/i.test(path))) {
    risks.push({ key: 'missing-readme', severity: 'low', title: 'No README found', detail: 'A project overview was not detected in the repository.' })
  }

  if (!allPaths.some((path) => /(^|\/)(__tests__|tests?|spec)(\/|\.)/i.test(path))) {
    risks.push({ key: 'missing-tests', severity: 'low', title: 'No test files or test folders detected', detail: 'The file tree did not reveal a conventional test location.' })
  }
  return risks
}
