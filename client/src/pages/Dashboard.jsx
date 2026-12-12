import { useEffect, useMemo, useState } from 'react'
import '../App.css'
import '../dashboard-theme.css'
import { analyzeRepository } from '../services/repositoryService.js'
import RepositoryForm from '../components/repository/RepositoryForm.jsx'
import RepositoryFileList from '../components/repository/RepositoryFileList.jsx'
import StructureSignals from '../components/risk-analysis/StructureSignals.jsx'
import WorkflowStages from '../components/dashboard/WorkflowStages.jsx'
import { getCurrentUser, loginWithGitHub, logout } from '../services/authService.js'
import Repositories from './Repositories.jsx'
import CodeExplorer from './CodeExplorer.jsx'
import RiskAnalysis from './RiskAnalysis.jsx'
import RagAssistant from '../components/ai-assistant/RagAssistant.jsx'

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (name === 'github') return <svg {...common}><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.2-.4-3.7 1.4a13 13 0 0 0-6.8 0C5.7 1.1 4.5 1.5 4.5 1.5a4.8 4.8 0 0 0-.1 3.6A5.2 5.2 0 0 0 3 8.7c0 5.2 3.1 6.4 6.1 6.7a3.4 3.4 0 0 0-.9 2.7V22" /></svg>
  if (name === 'folder') return <svg {...common}><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H10l2 2h7.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" /><path d="M3 9h18" /></svg>
  if (name === 'shield') return <svg {...common}><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11" /><path d="m9 12 2 2 4-4" /></svg>
  if (name === 'search') return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
  if (name === 'arrow') return <svg {...common}><path d="M7 17 17 7M7 7h10v10" /></svg>
  return null
}

function formatNumber(value) {
  return new Intl.NumberFormat().format(value ?? 0)
}

function App() {
  const [repositoryUrl, setRepositoryUrl] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)
  const [activePage, setActivePage] = useState('overview')
  const [activeRepositoryId, setActiveRepositoryId] = useState('')

  useEffect(() => {
    getCurrentUser().then(({ user: currentUser }) => setUser(currentUser)).catch(() => {})
  }, [])

  const topFiles = useMemo(() => result?.files?.slice(0, 8) ?? [], [result])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const analysis = await analyzeRepository(repositoryUrl)
      setResult(analysis)
      setActiveRepositoryId(analysis.repository._id)
    } catch (requestError) {
      setError(requestError.message || 'Could not connect to the GitRepoVision API.')
    } finally {
      setLoading(false)
    }
  }

  const repo = result?.repository

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="GitRepoVision home">
          <span className="brand-mark"><Icon name="github" size={21} /></span>
          <span>GitRepo<span className="brand-light">Vision</span></span>
          <span className="version-pill">BETA</span>
        </a>
        <div className="side-label">WORKSPACE</div>
        <a className={`side-link ${activePage === 'overview' ? 'active' : ''}`} href="#overview" onClick={(event) => { event.preventDefault(); setActivePage('overview') }}>{activePage === 'overview' && <span className="nav-dot" />} Overview</a>
        <a className={`side-link ${activePage === 'repositories' ? 'active' : ''}`} href="#repositories" onClick={(event) => { event.preventDefault(); setActivePage('repositories') }}><Icon name="folder" size={17} /> Repositories</a>
        <a className={`side-link ${activePage === 'explorer' ? 'active' : ''}`} href="#explorer" onClick={(event) => { event.preventDefault(); setActivePage('explorer') }}><Icon name="folder" size={17} /> Code explorer</a>
        <a className={`side-link ${activePage === 'risks' ? 'active' : ''}`} href="#risks" onClick={(event) => { event.preventDefault(); setActivePage('risks') }}><Icon name="shield" size={17} /> Risk analysis</a>
        <a className={`side-link ${activePage === 'assistant' ? 'active' : ''}`} href="#assistant" onClick={(event) => { event.preventDefault(); setActivePage('assistant') }}><Icon name="search" size={17} /> AI assistant</a>
        <div className="sidebar-foot">
          <div className="connection-dot" /> Public repository mode
          <p>Step 1 of 5 · Ingestion and risk analysis</p>
        </div>
      </aside>

      <main className="main-content" id="home">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activePage === 'overview' ? 'Overview' : activePage === 'repositories' ? 'Repositories' : activePage === 'explorer' ? 'Code explorer' : activePage === 'assistant' ? 'AI assistant' : 'Risk analysis'}</strong></div>
          <div className="profile-badge">{user ? <><span className="profile-dot">{user.username?.slice(0, 1).toUpperCase()}</span><span>{user.displayName || user.username}</span><button className="auth-button secondary" onClick={async () => { await logout(); setUser(null) }}>Sign out</button></> : <button className="auth-button" onClick={loginWithGitHub}>Sign in with GitHub</button>}</div>
        </header>

        <div className="page-content" id="overview">
          {activePage === 'overview' ? <>
          <section className="intro-block">
            <div className="eyebrow"><span className="eyebrow-line" /> REPOSITORY INTELLIGENCE</div>
            <h1>Understand any codebase.<br /><span>Start with the source.</span></h1>
            <p className="intro-copy">Map the structure, surface early risks, and find your way around an unfamiliar repository.</p>
          </section>

          <RepositoryForm value={repositoryUrl} onChange={setRepositoryUrl} onSubmit={handleSubmit} loading={loading} error={error} />

          {result ? (
            <section className="results-section" aria-live="polite">
              <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ANALYSIS SNAPSHOT</div><h2>Repository overview</h2></div><a className="external-link" href={repo.url} target="_blank" rel="noreferrer">View on GitHub <Icon name="arrow" size={15} /></a></div>
              <div className="repo-summary panel">
                <div className="repo-title-row"><div className="repo-avatar"><Icon name="github" size={22} /></div><div className="repo-title"><h3>{repo.owner}<span>/</span>{repo.name}</h3><p>{repo.description || 'No repository description provided.'}</p></div><span className="branch-label">{repo.defaultBranch}</span></div>
                <div className="repo-meta"><span><b>★</b> {formatNumber(repo.stars)} stars</span><span><b>⑂</b> {formatNumber(repo.forks)} forks</span><span><b>◉</b> {repo.commitSha.slice(0, 7)}</span>{repo.languages.length > 0 && <span>{repo.languages.slice(0, 3).join(' · ')}</span>}</div>
              </div>
              <div className="metrics-grid">
                <div className="metric-card"><span className="metric-label">REPOSITORY FILES</span><strong>{formatNumber(result.summary.totalFiles)}</strong><small>tracked in the current tree</small></div>
                <div className="metric-card"><span className="metric-label">SOURCE CANDIDATES</span><strong>{formatNumber(result.summary.includedFiles)}</strong><small>eligible for the next analysis step</small></div>
                <div className="metric-card risk-metric"><span className="metric-label">STRUCTURE SIGNALS</span><strong>{result.risks.length.toString().padStart(2, '0')}</strong><small>initial heuristic findings</small></div>
              </div>
              <div className="results-grid">
                <RepositoryFileList files={topFiles} total={result.summary.includedFiles} />
                <StructureSignals risks={result.risks} />
              </div>
              {(result.summary.treeTruncated || result.summary.fileListTruncated) && <p className="truncation-note">{result.summary.treeTruncated ? 'GitHub marked this tree as truncated; file counts and signals may be incomplete. ' : ''}{result.summary.fileListTruncated ? 'The saved file index was capped at 10,000 paths.' : ''}</p>}
            </section>
          ) : (
            <WorkflowStages />
          )}
          </> : activePage === 'assistant'
            ? <RagAssistant repositoryId={activeRepositoryId} onSelectRepository={setActiveRepositoryId} />
            : activePage === 'repositories'
            ? <Repositories onSelect={(repositoryId) => { setActiveRepositoryId(repositoryId); setActivePage('explorer') }} />
            : activePage === 'explorer'
              ? <CodeExplorer repositoryId={activeRepositoryId} onSelectRepository={setActiveRepositoryId} />
              : <RiskAnalysis repositoryId={activeRepositoryId} onSelectRepository={setActiveRepositoryId} />}
          <footer className="page-footer"><span>GITREPOVISION <b>·</b> REPOSITORY INTELLIGENCE</span><span>Built for developers who inherit codebases.</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App
