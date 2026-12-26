import type { Saved } from '../../languages/interactive/livePage'

interface SavedByPageProps {
  saved: Saved
  onForget: () => void
}

const LONGEST = 200

/** What the learner's page keeps in `localStorage` and `sessionStorage`, as a browser's tools show it. */
export function SavedByPage({ saved, onForget }: SavedByPageProps) {
  const rows = [...Object.entries(saved.local).map((row) => ['localStorage', ...row]), ...Object.entries(saved.session).map((row) => ['sessionStorage', ...row])]
  if (rows.length === 0) return null
  return (
    <div className="cq-saved-by-page">
      <div className="cq-row">
        <span className="cq-label">Saved by your page</span>
        <button type="button" className="cq-btn cq-btn--sm" onClick={onForget}>
          Clear it
        </button>
      </div>
      <pre className="cq-sandbox-output">
        {rows.map(([place, key, value]) => `${place}  ${key}: ${value!.length > LONGEST ? `${value!.slice(0, LONGEST)}…` : value}`).join('\n')}
      </pre>
    </div>
  )
}
