export default function StructureSignals({ risks }) {
  return (
    <div className="panel risk-panel">
      <div className="panel-heading"><div className="risk-heading-icon" aria-hidden="true">✓</div><div><h3>Structure signals</h3><p>Early checks from repository layout</p></div></div>
      {risks.length ? (
        <ul className="risk-list">{risks.map((risk) => <li key={risk.id ?? risk.key}><span className={`severity-dot ${risk.severity}`} /><div><strong>{risk.title}</strong><p>{risk.detail}</p>{risk.paths?.map((path) => <code key={path}>{path}</code>)}</div></li>)}</ul>
      ) : <div className="clear-state"><span>✓</span><p>No initial structure signals detected.</p></div>}
    </div>
  )
}
