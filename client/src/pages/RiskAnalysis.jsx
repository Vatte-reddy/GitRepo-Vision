import { useEffect, useState } from 'react'
import { getAllRepositories } from '../services/repositoryService.js'
import { getRepositoryRisks } from '../services/analysisService.js'

export default function RiskAnalysis({ repositoryId, onSelectRepository }) {
  const [repositories, setRepositories] = useState([])
  const [repositoryError, setRepositoryError] = useState('')
  const [result, setResult] = useState(null)
  const [requestError, setRequestError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    getAllRepositories({ signal: controller.signal })
      .then(({ repositories: items }) => setRepositories(items))
      .catch((error) => { if (!controller.signal.aborted) setRepositoryError(error.message) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!repositoryId) return undefined
    const controller = new AbortController()
    getRepositoryRisks(repositoryId, { signal: controller.signal })
      .then(({ risks }) => setResult({ repositoryId, risks }))
      .catch((error) => { if (!controller.signal.aborted) setRequestError({ repositoryId, message: error.message }) })
    return () => controller.abort()
  }, [repositoryId])

  const risks = result?.repositoryId === repositoryId ? result.risks : []
  const error = requestError?.repositoryId === repositoryId ? requestError.message : repositoryError

  return (
    <section className="route-page">
      <div className="eyebrow"><span className="eyebrow-line" /> INITIAL HEURISTICS</div>
      <h1 className="route-title">Risk analysis</h1>
      <p className="route-description">Early repository-structure checks. AST-based complexity and security checks come in a later stage.</p>
      <select className="repo-select" aria-label="Select repository" value={repositoryId || ''} onChange={(event) => onSelectRepository(event.target.value)}>
        <option value="">Select a saved repository</option>
        {repositories.map((repository) => <option key={repository._id} value={repository._id}>{repository.fullName}</option>)}
      </select>
      {error && <div className="error-message" role="alert">{error}</div>}
      {repositoryId && <div className="panel route-list">
        {result?.repositoryId === repositoryId
          ? risks.length
            ? risks.map((risk) => <article className="saved-risk" key={risk._id}><span className={`severity-dot ${risk.severity}`} /><div><strong>{risk.title}</strong><p>{risk.detail}</p>{risk.paths?.map((path) => <code key={path}>{path}</code>)}</div><span className="risk-level">{risk.severity}</span></article>)
            : <div className="route-empty">No structure signals are saved for this repository.</div>
          : !error && <div className="route-empty">Loading structure signals…</div>}
      </div>}
    </section>
  )
}
