export function Accuracy({ view }) {
  const value = view.accuracy;
  return (
    <section className="card accuracy" aria-label="Live accuracy">
      <div className="accuracy-head">
        <h2>Live accuracy</h2>
        <span className="score">{value === null ? '--' : `${value}%`}</span>
      </div>
      <div className="bar"><div style={{ width: `${value ?? 0}%` }} /></div>
      <p aria-live="polite">{view.hint}</p>
    </section>
  );
}

export function HowTo({ exercise }) {
  return (
    <section className="card howto">
      <h2>{exercise.name}</h2>
      <p>{exercise.howTo}</p>
      <div className="steps">
        {exercise.steps.map((s) => (
          <figure key={s.label}>
            <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={s.line} />
              {s.solid && <path d={s.solid} fill="currentColor" stroke="none" />}
            </svg>
            <figcaption>{s.label}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
