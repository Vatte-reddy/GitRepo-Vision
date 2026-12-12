import { useEffect, useState } from 'react'
import { getRepositories } from '../services/repositoryService.js'

const PAGE_SIZE = 50

export default function Repositories({ onSelect }) {
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [requestError, setRequestError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    getRepositories({ page, limit: PAGE_SIZE, signal: controller.signal })
      .then((data) => setResult({ page, ...data }))
      .catch((error) => { if (!controller.signal.aborted) setRequestError({ page, message: error.message }) })
    return () => controller.abort()
  }, [page])

  const currentResult = result?.page === page ? result : null
  const error = requestError?.page === page ? requestError.message : ''
  const repositories = currentResult?.repositories || []

  return (
    <section className="route-page">
      <div className="eyebrow"><span className="eyebrow-line" /> WORKSPACE</div>
      <h1 className="route-title">Repositories</h1>
      <p className="route-description">Saved repository snapshots from the current session.</p>
      {error && <div className="error-message" role="alert">{error}</div>}
      {currentResult && !repositories.length && !error
        ? <div className="panel route-empty">No saved repositories yet. Analyze a public GitHub repository from Overview.</div>
        : <div className="panel route-list">
          {repositories.map((repository) => <div className="route-list-row" key={repository._id}><div><strong>{repository.fullName}</strong><p>{repository.description || 'No description'}</p></div><span className="branch-label">{repository.defaultBranch}</span><button className="text-button" onClick={() => onSelect(repository._id)}>Open files →</button></div>)}
          {!currentResult && !error && <div className="route-empty">Loading repositories…</div>}
        </div>}
      {currentResult && currentResult.total > PAGE_SIZE && <nav className="route-pagination" aria-label="Repository pages">
        <span>{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, currentResult.total)} of {currentResult.total}</span>
        <button className="text-button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>
        <span>Page {page}</span>
        <button className="text-button" onClick={() => setPage((current) => current + 1)} disabled={!currentResult.hasMore}>Next</button>
      </nav>}
    </section>
  )
}
