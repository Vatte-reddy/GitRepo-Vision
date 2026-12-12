import { useEffect, useMemo, useRef, useState } from 'react'
import { getAllRepositories } from '../../services/repositoryService.js'
import { getRagStatus, getRepositoryChat, indexRepositoryForRag, sendRepositoryQuestion } from '../../services/chatService.js'
import './RagAssistant.css'

function citationUrl(repository, citation) {
  if (citation.url) return citation.url
  const path = citation.path.split('/').map(encodeURIComponent).join('/')
  return `${repository.url}/blob/${repository.currentCommitSha}/${path}#L${citation.startLine}-L${citation.endLine}`
}

export default function RagAssistant({ repositoryId, onSelectRepository }) {
  const [repositories, setRepositories] = useState([])
  const [repositoryError, setRepositoryError] = useState('')
  const [localSelectedId, setLocalSelectedId] = useState(repositoryId || '')
  const selectedId = repositoryId || localSelectedId
  const selectedIdRef = useRef(selectedId)
  selectedIdRef.current = selectedId
  const [statusState, setStatusState] = useState(null)
  const [messageState, setMessageState] = useState(null)
  const [question, setQuestion] = useState('')
  const [loadingId, setLoadingId] = useState('')
  const [indexingId, setIndexingId] = useState('')
  const [requestError, setRequestError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    getAllRepositories({ signal: controller.signal })
      .then(({ repositories: items }) => setRepositories(items))
      .catch((error) => { if (!controller.signal.aborted) setRepositoryError(error.message) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!selectedId) return undefined
    const controller = new AbortController()
    Promise.all([
      getRagStatus(selectedId, { signal: controller.signal }),
      getRepositoryChat(selectedId, { signal: controller.signal }),
    ]).then(([status, chat]) => {
      if (controller.signal.aborted) return
      setStatusState({ repositoryId: selectedId, value: status })
      setMessageState({ repositoryId: selectedId, value: chat.messages || [] })
      setRequestError((current) => current?.repositoryId === selectedId ? null : current)
    }).catch((error) => {
      if (!controller.signal.aborted) setRequestError({ repositoryId: selectedId, message: error.message })
    })
    return () => controller.abort()
  }, [selectedId])

  const repository = useMemo(() => repositories.find((item) => item._id === selectedId), [repositories, selectedId])
  const status = statusState?.repositoryId === selectedId ? statusState.value : null
  const messages = messageState?.repositoryId === selectedId ? messageState.value : []
  const error = requestError?.repositoryId === selectedId ? requestError.message : ''
  const indexed = status?.status === 'completed' && status.commitSha === repository?.currentCommitSha
  const loading = loadingId === selectedId
  const indexing = indexingId === selectedId

  async function handleIndex() {
    const targetId = selectedId
    if (!targetId) return
    setIndexingId(targetId)
    setRequestError(null)
    try {
      const result = await indexRepositoryForRag(targetId)
      if (selectedIdRef.current === targetId) setStatusState({ repositoryId: targetId, value: result })
    } catch (error) {
      if (selectedIdRef.current === targetId) {
        setRequestError({ repositoryId: targetId, message: error.message })
        setStatusState((current) => current?.repositoryId === targetId
          ? { ...current, value: { ...current.value, status: 'failed', errorMessage: error.message } }
          : current)
      }
    } finally {
      setIndexingId((current) => current === targetId ? '' : current)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const cleanQuestion = question.trim()
    const targetId = selectedId
    if (!cleanQuestion || !targetId || !indexed || loading) return
    setQuestion('')
    setMessageState((current) => ({
      repositoryId: targetId,
      value: [...(current?.repositoryId === targetId ? current.value : []), { role: 'user', content: cleanQuestion }],
    }))
    setLoadingId(targetId)
    setRequestError(null)
    try {
      const response = await sendRepositoryQuestion(targetId, cleanQuestion)
      if (selectedIdRef.current === targetId) {
        setMessageState((current) => ({
          repositoryId: targetId,
          value: [...(current?.repositoryId === targetId ? current.value : []), { role: 'assistant', content: response.answer, citations: response.citations }],
        }))
      }
    } catch (error) {
      if (selectedIdRef.current === targetId) setRequestError({ repositoryId: targetId, message: error.message })
    } finally {
      setLoadingId((current) => current === targetId ? '' : current)
    }
  }

  function selectRepository(value) {
    setLocalSelectedId(value)
    setRequestError(null)
    onSelectRepository(value)
  }

  return (
    <section className="rag-page">
      <div className="rag-heading">
        <div><div className="eyebrow"><span className="eyebrow-line" /> RETRIEVAL AUGMENTED GENERATION</div><h1>Repository assistant</h1><p>Ask questions about code and project documentation with commit-pinned source citations.</p></div>
        <select aria-label="Select repository for RAG" value={selectedId} onChange={(event) => selectRepository(event.target.value)}><option value="">Select repository</option>{repositories.map((item) => <option key={item._id} value={item._id}>{item.fullName}</option>)}</select>
      </div>

      {repositoryError && <p className="rag-error" role="alert">{repositoryError}</p>}
      {!selectedId ? <div className="panel rag-empty">Analyze a repository first. Its files will appear here for indexing.</div> : <>
        <div className="panel rag-index-card">
          <div><strong>{repository?.fullName || status?.repositoryName}</strong><p>{indexed ? `${status.chunkCount} indexed chunks from ${status.fileCount} source and documentation files` : 'Index this repository at its current commit before asking questions.'}</p></div>
          <button className="rag-index-button" onClick={handleIndex} disabled={indexing || !repository}>{indexing ? 'Indexing files…' : indexed ? 'Rebuild index' : 'Index repository'}</button>
        </div>
        {status?.status === 'indexing' && <p className="rag-note">Preparing source files and generating embeddings. This can take a few minutes.</p>}
        {status?.status === 'failed' && status.errorMessage && <p className="rag-error" role="alert">{status.errorMessage}</p>}
        {error && <p className="rag-error" role="alert">{error}</p>}

        <div className="panel rag-chat">
          <div className="rag-chat-title"><div><strong>Grounded repository Q&amp;A</strong><p>Answers use retrieved chunks from the selected commit.</p></div><span className={indexed ? 'rag-status ready' : 'rag-status'}>{indexed ? 'INDEX READY' : 'NOT INDEXED'}</span></div>
          <div className="rag-messages" aria-live="polite">
            {!messages.length && <div className="rag-welcome"><strong>What would you like to understand?</strong><p>Try asking how a request moves through the app, where a feature is implemented, or what a project document says.</p></div>}
            {messages.map((message, index) => <article className={`rag-message ${message.role}`} key={`${index}-${message.createdAt || ''}`}><span className="rag-role">{message.role === 'assistant' ? 'GITREPOVISION' : 'YOU'}</span><p>{message.content}</p>{message.citations?.length > 0 && <div className="rag-citations"><span>Sources</span>{message.citations.map((citation) => <a key={`${citation.path}-${citation.startLine}`} href={repository ? citationUrl(repository, citation) : '#'} target="_blank" rel="noreferrer">{citation.path}:{citation.startLine}-{citation.endLine}</a>)}</div>}</article>)}
            {loading && <div className="rag-thinking">Searching this repository and writing an evidence-based answer…</div>}
          </div>
          <form className="rag-composer" onSubmit={handleSubmit}><textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={indexed ? 'Ask about this repository or its documentation…' : 'Index the repository to enable questions.'} disabled={!indexed || loading} maxLength={3000} /><button type="submit" disabled={!indexed || loading || !question.trim()}>{loading ? 'Thinking…' : 'Ask'}</button></form>
          <div className="rag-disclaimer">Answers are generated from retrieved repository evidence. Review cited files before relying on a conclusion.</div>
        </div>
      </>}
    </section>
  )
}
