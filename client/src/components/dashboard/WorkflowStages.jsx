const stages = [
  ['Ingest & assess', 'Read repository metadata and map source files.'],
  ['Parse the code', 'Extract symbols and relationships with ASTs.'],
  ['Explain the project', 'Generate clear, source-linked code explanations.'],
  ['Ask with evidence', 'Search code semantically and answer with citations.'],
  ['Investigate deeply', 'Trace questions across files with a guided agent.'],
]

export default function WorkflowStages() {
  return (
    <section className="getting-started">
      <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE WORKFLOW</div><h2>From repository to understanding</h2></div><span className="stage-count">01 <i>/ 05</i></span></div>
      <div className="steps-grid">{stages.map(([title, description], index) => <article className={`step-card ${index === 0 ? 'current' : ''}`} key={title}><div className="step-number">{String(index + 1).padStart(2, '0')}</div><div className="step-icon" aria-hidden="true">{index === 0 ? '▱' : index === 3 ? '⌕' : '⌘'}</div><h3>{title}</h3><p>{description}</p>{index === 0 && <span className="step-status">YOU ARE HERE</span>}</article>)}</div>
    </section>
  )
}
