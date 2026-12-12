export default function RepositoryForm({ value, onChange, onSubmit, loading, error }) {
  return (
    <section className="ingest-card" aria-labelledby="ingest-title">
      <div className="card-heading">
        <div className="card-icon" aria-hidden="true">⌘</div>
        <div><h2 id="ingest-title">Analyze a repository</h2><p>Connect a public GitHub repository to begin</p></div>
      </div>
      <form className="repo-form" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="repository-url">GitHub repository URL</label>
        <div className="input-wrap"><span aria-hidden="true">↗</span><input id="repository-url" type="url" placeholder="https://github.com/owner/repository" value={value} onChange={(event) => onChange(event.target.value)} required /></div>
        <button type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Analyzing</> : <>Analyze repository <span>→</span></>}</button>
      </form>
      <div className="form-note"><span className="lock-icon">⌑</span> Public repositories only <span className="note-separator">·</span> Source contents are not fetched yet</div>
      {error && <div className="error-message" role="alert">{error}</div>}
    </section>
  )
}
