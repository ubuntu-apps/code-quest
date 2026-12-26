import { useEffect, useRef, useState } from 'react'
import { FRAME_RIGHTS, jumpTo, pageSource, PHONE, tidyPage, WIDE } from '../../languages/html/pageFrame'

interface PagePreviewProps {
  code: string
  /** The solution's page, to show what the challenge asks for. */
  goal?: string
}

const TYPING_PAUSE_MS = 300
const MIN_HEIGHT = 120
const MAX_HEIGHT = 420

/**
 * The learner's page, shown while they type (HTML and CSS). It can show the goal of a challenge
 * instead, and both at a phone's width or a computer's, made smaller where there is no room.
 */
export function PagePreview({ code, goal }: PagePreviewProps) {
  const [showGoal, setShowGoal] = useState(false)
  const [wide, setWide] = useState(false)
  const [shown, setShown] = useState(code)
  const [space, setSpace] = useState(0)
  const [height, setHeight] = useState(MIN_HEIGHT)
  const box = useRef<HTMLDivElement>(null)

  // A pause in the typing, so the page doesn't flicker with every letter.
  useEffect(() => {
    const timer = setTimeout(() => setShown(code), TYPING_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [code])

  useEffect(() => {
    const element = box.current
    if (!element) return
    const observer = new ResizeObserver(() => setSpace(element.clientWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const width = wide ? WIDE : Math.min(PHONE, space || PHONE)
  const scale = space > 0 ? Math.min(1, space / width) : 1
  const source = showGoal && goal ? goal : shown

  const opened = (frame: HTMLIFrameElement) => {
    const page = frame.contentDocument
    if (!page) return
    tidyPage(page)
    // Measured in a low frame, because a page is never lower than its frame.
    const before = frame.style.height
    frame.style.height = `${MIN_HEIGHT / scale}px`
    const own = page.documentElement.scrollHeight
    frame.style.height = before
    setHeight(Math.min(MAX_HEIGHT / scale, own))
    // A link would show another site, or this app, in the frame.
    page.addEventListener('click', (event) => {
      const link = (event.target as Element | null)?.closest?.('a, area')
      if (!link) return
      event.preventDefault()
      jumpTo(page, link.getAttribute('href') ?? '')
      // The place may have been hidden until now, and need more room.
      setHeight((height) => Math.max(height, Math.min(MAX_HEIGHT / scale, page.documentElement.scrollHeight)))
    })
  }

  const choice = (label: string, active: boolean, choose: () => void) => (
    <button type="button" className={`cq-btn cq-btn--snippet${active ? ' cq-btn--snippet-active' : ''}`} aria-pressed={active} onClick={choose}>
      {label}
    </button>
  )

  return (
    <div className="cq-page-preview">
      <div className="cq-page-preview-bar">
        {goal ? (
          <div className="cq-sandbox-snippets" role="group" aria-label="Which page to show">
            {choice('Your page', !showGoal, () => setShowGoal(false))}
            {choice('Goal', showGoal, () => setShowGoal(true))}
          </div>
        ) : (
          <span className="cq-label">Your page</span>
        )}
        <div className="cq-sandbox-snippets" role="group" aria-label="Screen width">
          {choice('Phone', !wide, () => setWide(false))}
          {choice('Computer', wide, () => setWide(true))}
        </div>
      </div>
      <div ref={box} className="cq-page-box" style={{ height: height * scale }}>
        {space > 0 ? (
          <iframe
            // A new frame for each page: changing one frame's page would fill the Back button's history.
            key={`${width} ${source}`}
            title={showGoal ? 'The goal' : 'Your page'}
            className="cq-page-frame"
            style={{ width, height, transform: `scale(${scale})`, left: Math.max(0, (space - width * scale) / 2) }}
            sandbox={FRAME_RIGHTS}
            srcDoc={pageSource(source)}
            onLoad={(event) => opened(event.currentTarget)}
          />
        ) : null}
      </div>
    </div>
  )
}
