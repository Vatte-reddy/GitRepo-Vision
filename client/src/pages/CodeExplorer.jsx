import { useEffect, useState } from 'react'
import { getAllRepositories, getRepositoryFiles } from '../services/repositoryService.js'

const PAGE_SIZE = 200

export default function CodeExplorer({ repositoryId, onSelectRepository }) {
  const [repositories, setRepositories] = useState([])
  const [repositoryError, setRepositoryError] = useState('')
  const [page, setPage] = useState(1)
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
    getRepositoryFiles(repositoryId, { page, limit: PAGE_SIZE, signal: controller.signal })
      .then((data) => setResult({ repositoryId, page, ...data }))
      .catch((error) => { if (!controller.signal.aborted) setRequestError({ repositoryId, page, message: error.message }) })
    return () => controller.abort()
  }, [repositoryId, page])

  const currentResult = result?.repositoryId === repositoryId && result.page === page ? result : null
  const error = !currentResult && requestError?.repositoryId === repositoryId && requestError.page === page ? requestError.message : repositoryError

  function handleRepositoryChange(value) {
    setPage(1)
    setRequestError(null)
    onSelectRepository(value)
  }

  return (
    <section className="route-page">
      <div className="eyebrow"><span className="eyebrow-line" /> REPOSITORY</div>
      <h1 className="route-title">Code explorer</h1>
      <p className="route-description">Browse indexed paths for the selected commit. Source contents are not fetched in this stage.</p>
      <select className="repo-select" aria-label="Select repository" value={repositoryId || ''} onChange={(event) => handleRepositoryChange(event.target.value)}>
        <option value="">Select a saved repository</option>
        {repositories.map((repository) => <option key={repository._id} value={repository._id}>{repository.fullName}</option>)}
      </select>
      {error && <div className="error-message" role="alert">{error}</div>}
      {repositoryId && <>
        <div className="panel route-list">
          {currentResult?.files.map((file) => <div className="path-row" key={file.path}><span className="file-icon">{file.extension?.replace('.', '').slice(0, 2).toUpperCase() || '•'}</span><code>{file.path}</code><span>{file.size ? `${(file.size / 1024).toFixed(1)} KB` : '—'}</span></div>)}
          {currentResult && !currentResult.files.length && <div className="route-empty">No files were saved for this commit.</div>}
          {!currentResult && !error && <div className="route-empty">Loading file paths…</div>}
        </div>
        {currentResult && <nav className="route-pagination" aria-label="File pages">
          <span>{currentResult.total ? `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, currentResult.total)} of ${currentResult.total}` : '0 files'}</span>
          <button className="text-button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>
          <span>Page {page}</span>
          <button className="text-button" onClick={() => setPage((current) => current + 1)} disabled={page * PAGE_SIZE >= currentResult.total}>Next</button>
        </nav>}
      </>}
    </section>
  )
}
