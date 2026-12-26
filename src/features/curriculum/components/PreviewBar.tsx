interface PreviewBarProps {
  /** Whether there is a goal to show, and whether it is on show. */
  hasGoal: boolean
  showGoal: boolean
  onShowGoal: (show: boolean) => void
  wide: boolean
  onWide: (wide: boolean) => void
}

/** The buttons above a page: the learner's page or the goal, at a phone's width or a computer's. */
export function PreviewBar({ hasGoal, showGoal, onShowGoal, wide, onWide }: PreviewBarProps) {
  const choice = (label: string, active: boolean, choose: () => void) => (
    <button type="button" className={`cq-btn cq-btn--snippet${active ? ' cq-btn--snippet-active' : ''}`} aria-pressed={active} onClick={choose}>
      {label}
    </button>
  )

  return (
    <div className="cq-page-preview-bar">
      {hasGoal ? (
        <div className="cq-sandbox-snippets" role="group" aria-label="Which page to show">
          {choice('Your page', !showGoal, () => onShowGoal(false))}
          {choice('Goal', showGoal, () => onShowGoal(true))}
        </div>
      ) : (
        <span className="cq-label">Your page</span>
      )}
      <div className="cq-sandbox-snippets" role="group" aria-label="Screen width">
        {choice('Phone', !wide, () => onWide(false))}
        {choice('Computer', wide, () => onWide(true))}
      </div>
    </div>
  )
}
