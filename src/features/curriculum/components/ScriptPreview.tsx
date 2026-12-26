import { useState } from 'react'
import type { Saved } from '../../languages/interactive/livePage'
import { usePageSize } from '../hooks/usePageSize'
import { LivePageFrame } from './LivePageFrame'
import { PreviewBar } from './PreviewBar'
import { SavedByPage } from './SavedByPage'

interface ScriptPreviewProps {
  code: string
  /** The solution's page, to try out what the challenge asks for. */
  goal?: string
  /**
   * The code comes from the lesson, so it runs by itself. The learner's own code waits for Run: while
   * they type it is half finished, and a page that got stuck must not start again with the lesson.
   */
  fromLesson: boolean
}

const NOTHING: Saved = { local: {}, session: {} }

/** The learner's page with its JavaScript running, to click and type on. */
export function ScriptPreview({ code, goal, fromLesson }: ScriptPreviewProps) {
  const [showGoal, setShowGoal] = useState(false)
  const [shown, setShown] = useState<string | null>(fromLesson ? code : null)
  const [turn, setTurn] = useState(0)
  // What each of the two pages has saved stays here between runs, as in a browser.
  const [ownSaved, setOwnSaved] = useState(NOTHING)
  const [goalSaved, setGoalSaved] = useState(NOTHING)
  const { box, wide, setWide, space, width, scale } = usePageSize()

  if (fromLesson && shown !== code) setShown(code)

  const goalShown = showGoal && goal !== undefined
  const page = goalShown ? goal : shown
  const changed = shown !== code
  const saved = goalShown ? goalSaved : ownSaved
  const setSaved = goalShown ? setGoalSaved : setOwnSaved

  const forget = () => {
    setSaved(NOTHING)
    setTurn((n) => n + 1)
  }
  const run = () => {
    setShown(code)
    setShowGoal(false)
    setTurn((n) => n + 1)
  }

  return (
    <div className="cq-page-preview" ref={box}>
      <PreviewBar hasGoal={goal !== undefined} showGoal={goalShown} onShowGoal={setShowGoal} wide={wide} onWide={setWide} />
      {space > 0 && page !== null ? (
        <LivePageFrame key={`${goalShown} ${turn} ${page}`} code={page} title={goalShown ? 'The goal' : 'Your page'} width={width} scale={scale} space={space} saved={saved} onSaved={setSaved} />
      ) : null}
      <SavedByPage saved={saved} onForget={forget} />
      <div className="cq-row">
        <button type="button" className={`cq-btn${changed ? ' cq-btn--primary' : ''}`} onClick={run}>
          {changed ? 'Run' : 'Start again'}
        </button>
        <span className="cq-muted">{changed ? (shown === null ? 'Press Run to see your page.' : 'You changed the code. Press Run to see your new page.') : ''}</span>
      </div>
    </div>
  )
}
