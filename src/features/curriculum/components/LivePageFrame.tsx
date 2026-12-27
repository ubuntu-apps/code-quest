import { useEffect, useRef, useState } from 'react'
import type { FriendlyCodeError } from '../../languages'
import type { Saved } from '../../languages/interactive/livePage'
import { explainPageError, FORM_SENT, LEFT, TOO_LONG } from '../../languages/interactive/pageErrors'
import { CodeErrorPanel } from './CodeErrorPanel'

interface LivePageFrameProps {
  code: string
  title: string
  width: number
  scale: number
  /** The room there is, to put a narrow page in the middle. */
  space: number
  /** What the page saved in the last run. */
  saved: Saved
  onSaved: (saved: Saved) => void
}

const MIN_HEIGHT = 120
const MAX_HEIGHT = 420
/** A page that hasn't opened by then is stuck. Slow phones need a while; endless loops are stopped long before (inside.js). */
const OPENING_MS = 20_000

/**
 * One run of an interactive page: the page in its sealed frame, what it logs, and what goes wrong.
 * Mounted anew (with another `key`) for every run, so each starts fresh.
 */
export function LivePageFrame({ code, title, width, scale, space, saved, onSaved }: LivePageFrameProps) {
  const holder = useRef<HTMLDivElement>(null)
  const before = useRef(saved)
  const tellSaved = useRef(onSaved)
  const size = useRef(width)
  const [height, setHeight] = useState(MIN_HEIGHT)
  const [lines, setLines] = useState<string[]>([])
  const [error, setError] = useState<FriendlyCodeError | null>(null)
  const [stopped, setStopped] = useState(false)
  const [sent, setSent] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    let end: (() => void) | null = null
    let gone = false
    const fail = (error: FriendlyCodeError) => {
      end?.()
      end = null
      setError(error)
      setStopped(true)
    }
    void import('../../languages/interactive/livePage')
      .then(({ findPageMistake, LIVE_RIGHTS, livePage }) => {
        if (gone || !holder.current) return
        const mistake = findPageMistake(code)
        if (mistake) return fail(mistake)
        const page = livePage(code, undefined, { saved: before.current })
        // Made here and not by React, so that nothing the page says is missed.
        const frame = document.createElement('iframe')
        frame.setAttribute('sandbox', LIVE_RIGHTS)
        frame.className = 'cq-page-frame'
        const late = setTimeout(() => fail(TOO_LONG), OPENING_MS)
        const stopListening = page.listenTo(frame, (message) => {
          if (message.type === 'open') clearTimeout(late)
          else if (message.type === 'height') setHeight((height) => Math.max(height, message.height))
          else if (message.type === 'log') setLines(message.lines)
          else if (message.type === 'error') setError(explainPageError(message))
          else if (message.type === 'saved') tellSaved.current(message.saved)
          else if (message.type === 'sent') setSent(true)
          else if (message.type === 'stopped') fail(TOO_LONG)
          else if (message.type === 'left') fail(LEFT)
        })
        end = () => {
          clearTimeout(late)
          stopListening()
          frame.remove()
        }
        // Its room first, and then the page: its scripts may measure things at once.
        holder.current.append(frame)
        frame.style.width = `${size.current}px`
        frame.getBoundingClientRect()
        frame.srcdoc = page.source
      })
      .catch(() => fail({ title: 'The page could not start', detail: 'What it needs could not be downloaded.', tip: 'Check your internet connection, and press Run again.' }))
    return () => {
      gone = true
      end?.()
    }
  }, [code])

  // The frame is not React's, so its size and its name are set by hand.
  const shown = Math.min(MAX_HEIGHT / scale, height)
  useEffect(() => {
    const frame = holder.current?.querySelector('iframe')
    if (!frame) return
    frame.title = title
    frame.style.width = `${width}px`
    frame.style.height = `${shown}px`
    frame.style.transform = `scale(${scale})`
    frame.style.left = `${Math.max(0, (space - width * scale) / 2)}px`
  })

  return (
    <>
      <div ref={holder} className="cq-page-box" style={{ height: shown * scale }} hidden={stopped} />
      {sent ? (
        <p className="cq-muted" role="status">
          {FORM_SENT}
        </p>
      ) : null}
      {error ? <CodeErrorPanel error={error} code={code} expanded={expanded} onToggleExpanded={() => setExpanded((v) => !v)} /> : null}
      {lines.length > 0 ? (
        <>
          <div className="cq-label">Console</div>
          <pre className="cq-sandbox-output" role="log">
            {lines.join('\n')}
          </pre>
        </>
      ) : null}
    </>
  )
}
