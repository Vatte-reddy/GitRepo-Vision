export function getRepositoryDependencies(_req, res) {
  return res.status(501).json({
    error: 'Dependency extraction is available after AST parsing is implemented.',
    feature: 'dependency-graph',
  })
}
