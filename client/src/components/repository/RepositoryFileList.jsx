function formatNumber(value) {
  return new Intl.NumberFormat().format(value ?? 0)
}

export default function RepositoryFileList({ files, total }) {
  return (
    <div className="panel file-panel">
      <div className="panel-heading"><div><h3>Source file sample</h3><p>Showing up to 8 eligible files</p></div><span className="count-tag">{formatNumber(total)} files</span></div>
      {files.length ? (
        <ul className="file-list">{files.map((file) => <li key={file.path}><span className="file-icon">{file.path.split('.').pop()?.slice(0, 2).toUpperCase()}</span><span className="file-path">{file.path}</span><span className="file-size">{file.size ? `${(file.size / 1024).toFixed(1)} KB` : '—'}</span></li>)}</ul>
      ) : <p className="empty-state">No supported source files were found in this repository.</p>}
    </div>
  )
}
